const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Settings = require('../models/Settings');
const Cart = require('../models/Cart');
const User = require('../models/User');
const Notification = require('../models/Notification');
const {
    sendEmail,
    getAdminNotificationEmail,
    getOrderConfirmationEmail,
    getAdminOrderNotificationEmail,
    getOrderStatusUpdateEmail,
    getPaymentConfirmedEmail,
} = require('../utils/sendEmail');
const { validateOrder, sanitizeInput } = require('../utils/validators');

const createAdminOrderNotifications = async ({ order, customerName, lowStockProducts = [] }) => {
    try {
        const admins = await User.find({ role: 'admin' }).select('_id').lean();
        if (!admins.length) return;

        const notifications = [];
        for (const adminUser of admins) {
            notifications.push({
                recipient: adminUser._id,
                type: 'order',
                title: `New Order ${order.orderId}`,
                message: `${customerName} placed a ${order.paymentMethod === 'upi_manual' ? 'UPI' : 'COD'} order for ₹${order.totalAmount}.`,
                link: `/admin/orders/${order._id}`,
                priority: 'high',
            });

            for (const p of lowStockProducts) {
                notifications.push({
                    recipient: adminUser._id,
                    type: 'stock',
                    title: `Low Stock: ${p.name}`,
                    message: `Only ${p.stock} left in stock.`,
                    link: `/admin/products`,
                    priority: 'medium',
                });
            }
        }

        if (notifications.length) {
            await Notification.insertMany(notifications);
        }
    } catch (err) {
        console.error('Failed to create admin notifications:', err.message);
    }
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Private (Logged-in customers only)
exports.createOrder = async (req, res, next) => {
    const reservedItems = [];
    let incrementedCouponId = null;

    const rollbackInventory = async () => {
        for (const reserved of reservedItems) {
            await Product.findByIdAndUpdate(reserved.product, {
                $inc: { stock: reserved.quantity },
            }).catch(() => {});
        }
        if (incrementedCouponId) {
            await Coupon.findByIdAndUpdate(incrementedCouponId, {
                $inc: { usedCount: -1 },
            }).catch(() => {});
        }
    };

    try {
        const {
            items,
            shippingAddress,
            paymentMethod,
            couponCode,
            orderNotes,
            transactionId,
        } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Your cart is empty',
            });
        }

        // Validate shipping details and payment format
        const { valid, errors } = validateOrder(req.body);
        if (!valid) {
            return res.status(400).json({
                success: false,
                message: errors.join(', '),
            });
        }

        // Fetch store settings
        let settings = await Settings.findOne();
        if (!settings) {
            settings = await Settings.create({});
        }

        const upiEnabled = settings.upiPayment?.enabled ?? true;
        const codEnabled = settings.codPayment?.enabled ?? true;

        if (paymentMethod === 'upi_manual' && !upiEnabled) {
            return res.status(400).json({
                success: false,
                message: 'UPI payment is currently unavailable',
            });
        }

        if (paymentMethod === 'cod' && !codEnabled) {
            return res.status(400).json({
                success: false,
                message: 'Cash on Delivery is currently unavailable',
            });
        }

        // Atomically reserve stock and compute subtotal
        let subtotal = 0;
        const orderItems = [];
        const lowStockProducts = [];
        const lowStockThreshold = settings.notifications?.lowStockThreshold ?? 5;

        for (const item of items) {
            const qty = Number(item.quantity);
            const product = await Product.findOneAndUpdate(
                { _id: item.product, isActive: true, stock: { $gte: qty } },
                { $inc: { stock: -qty } },
                { new: true }
            );

            if (!product) {
                await rollbackInventory();
                const exists = await Product.findById(item.product).select('name stock isActive').lean();
                if (!exists || !exists.isActive) {
                    return res.status(404).json({
                        success: false,
                        message: 'One or more products in your cart are no longer available',
                    });
                }
                return res.status(400).json({
                    success: false,
                    message: `Only ${exists.stock} unit(s) left for ${exists.name}`,
                });
            }

            reservedItems.push({ product: product._id, quantity: qty });
            if (product.stock <= lowStockThreshold) {
                lowStockProducts.push({ name: product.name, stock: product.stock });
            }

            const price = product.salePrice && product.salePrice < product.price
                ? product.salePrice
                : product.price;
            subtotal += price * qty;

            orderItems.push({
                product: product._id,
                name: product.name,
                image: product.images?.[0] || '/images/logo.png',
                price,
                quantity: qty,
            });
        }

        const minOrderAmount = settings.cart?.minOrderAmount || 0;
        if (subtotal < minOrderAmount) {
            await rollbackInventory();
            return res.status(400).json({
                success: false,
                message: `Minimum order amount is ₹${minOrderAmount}`,
            });
        }

        // Check COD limits if configured
        if (paymentMethod === 'cod') {
            const codMin = settings.codPayment?.minOrder ?? 0;
            const codMax = settings.codPayment?.maxOrder ?? 50000;
            if (subtotal < codMin) {
                await rollbackInventory();
                return res.status(400).json({
                    success: false,
                    message: `Cash on Delivery requires a minimum order of ₹${codMin}`,
                });
            }
            if (codMax > 0 && subtotal > codMax) {
                await rollbackInventory();
                return res.status(400).json({
                    success: false,
                    message: `Cash on Delivery is available up to ₹${codMax}. Please use UPI for this order.`,
                });
            }
        }

        // Calculate shipping
        const freeThreshold = settings.freeShippingThreshold ?? 499;
        const shippingCharge = subtotal >= freeThreshold ? 0 : (settings.shippingCharge ?? 49);

        // Validate and apply coupon strictly
        let discount = 0;
        let normalizedCouponCode;
        if (couponCode && String(couponCode).trim()) {
            const cleanCode = String(couponCode).trim().toUpperCase();
            const coupon = await Coupon.findOne({ code: cleanCode });
            if (!coupon || !coupon.isValid(subtotal)) {
                await rollbackInventory();
                return res.status(400).json({
                    success: false,
                    message: 'Coupon code is invalid, expired, or does not meet the minimum order value',
                });
            }
            const updatedCoupon = await Coupon.findOneAndUpdate(
                {
                    _id: coupon._id,
                    isActive: true,
                    $or: [
                        { maxUses: null },
                        { maxUses: { $exists: false } },
                        { $expr: { $lt: ['$usedCount', '$maxUses'] } },
                    ],
                },
                { $inc: { usedCount: 1 } },
                { new: true }
            );
            if (!updatedCoupon) {
                await rollbackInventory();
                return res.status(400).json({
                    success: false,
                    message: 'Coupon usage limit has been reached',
                });
            }
            incrementedCouponId = updatedCoupon._id;
            discount = Math.min(subtotal, updatedCoupon.calculateDiscount(subtotal));
            normalizedCouponCode = updatedCoupon.code;
        }

        // Calculate COD charge
        const codCharge = paymentMethod === 'cod'
            ? (settings.codPayment?.charge ?? 30)
            : 0;

        // Calculate final total
        const totalAmount = Math.max(0, subtotal + shippingCharge + codCharge - discount);

        const cleanShippingAddress = {
            fullName: sanitizeInput(shippingAddress.fullName),
            phone: String(shippingAddress.phone).replace(/[^\d]/g, '').slice(-10),
            addressLine1: sanitizeInput(shippingAddress.addressLine1),
            addressLine2: sanitizeInput(shippingAddress.addressLine2 || ''),
            city: sanitizeInput(shippingAddress.city),
            state: sanitizeInput(shippingAddress.state),
            pincode: String(shippingAddress.pincode).trim(),
            landmark: sanitizeInput(shippingAddress.landmark || ''),
        };

        const order = await Order.create({
            user: req.user._id,
            items: orderItems,
            shippingAddress: cleanShippingAddress,
            paymentMethod,
            paymentStatus: 'pending',
            subtotal,
            shippingCharge,
            discount,
            couponCode: normalizedCouponCode,
            codCharge,
            totalAmount,
            orderNotes: sanitizeInput(orderNotes || ''),
            manualPaymentTransactionId:
                paymentMethod === 'upi_manual' ? sanitizeInput(transactionId) : undefined,
        });

        // Clear customer's server cart immediately so it never stays stale
        await Cart.findOneAndUpdate(
            { user: req.user._id },
            { $set: { items: [] } }
        ).catch(() => {});

        // Create in-app admin notification + send reliable emails
        const customerInfo = {
            name: req.user.name || cleanShippingAddress.fullName,
            email: req.user.email,
        };
        const adminEmail = getAdminNotificationEmail(settings);
        const shouldNotifyAdmin = settings.notifications?.emailOnNewOrder !== false;

        const dispatchEmails = async () => {
            const errorsList = [];
            let customerEmailSent = false;
            let adminEmailSent = false;

            const emailJobs = [
                sendEmail({
                    email: customerInfo.email,
                    subject: `Order Confirmed — ${order.orderId} | TerraKnots`,
                    html: getOrderConfirmationEmail(order, customerInfo),
                })
                    .then(() => {
                        customerEmailSent = true;
                    })
                    .catch((err) => {
                        errorsList.push(`Customer email: ${err.message}`);
                    }),
            ];

            if (shouldNotifyAdmin && adminEmail) {
                emailJobs.push(
                    sendEmail({
                        email: adminEmail,
                        replyTo: customerInfo.email,
                        subject: `New Order ${order.orderId} (₹${order.totalAmount}) — ${customerInfo.name}`,
                        html: getAdminOrderNotificationEmail(order, customerInfo),
                    })
                        .then(() => {
                            adminEmailSent = true;
                        })
                        .catch((err) => {
                            errorsList.push(`Admin email: ${err.message}`);
                        })
                );
            }

            await Promise.allSettled(emailJobs);

            await Order.findByIdAndUpdate(order._id, {
                customerEmailSent,
                adminEmailSent,
                emailLastError: errorsList.join(' | '),
            }).catch(() => {});

            if (errorsList.length) {
                console.error(`Order ${order.orderId} email warning:`, errorsList.join(' | '));
            }
        };

        // Wait up to 8s so HTTPS/SMTP emails normally complete before response while never timing out checkout
        await Promise.allSettled([
            createAdminOrderNotifications({
                order,
                customerName: customerInfo.name,
                lowStockProducts,
            }),
            Promise.race([
                dispatchEmails(),
                new Promise((resolve) => setTimeout(resolve, 8000)),
            ]),
        ]);

        const freshOrder = await Order.findById(order._id)
            .populate('user', 'name email phone')
            .lean();

        res.status(201).json({
            success: true,
            message: 'Order placed successfully',
            order: freshOrder || order,
        });
    } catch (error) {
        await rollbackInventory();
        next(error);
    }
};

// @desc    Get user orders
// @route   GET /api/orders/my-orders
// @access  Private
exports.getMyOrders = async (req, res, next) => {
    try {
        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: orders.length,
            orders,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('items.product')
            .populate('user', 'name email phone');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found',
            });
        }

        const isAdmin = req.user && req.user.role === 'admin';
        const isOwner = req.user && order.user && order.user._id.toString() === req.user._id.toString();

        if (!isAdmin && !isOwner) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this order',
            });
        }

        res.status(200).json({
            success: true,
            order,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Track order
// @route   POST /api/orders/track
// @access  Public
exports.trackOrder = async (req, res, next) => {
    try {
        const rawOrderId = String(req.body.orderId || '').trim().replace(/^#/, '').toUpperCase();
        const rawEmail = String(req.body.email || '').trim().toLowerCase();

        if (!rawOrderId || !rawEmail) {
            return res.status(400).json({
                success: false,
                message: 'Please provide both Order ID and email address',
            });
        }

        const order = await Order.findOne({ orderId: rawOrderId }).populate('user', 'email name');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found',
            });
        }

        const orderEmail = order.user?.email || order.guestInfo?.email || '';
        if (!orderEmail || orderEmail.toLowerCase() !== rawEmail) {
            return res.status(403).json({
                success: false,
                message: 'Email does not match order',
            });
        }

        res.status(200).json({
            success: true,
            order,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders
// @access  Private/Admin
exports.getAllOrders = async (req, res, next) => {
    try {
        const { status, paymentStatus, paymentMethod, search, page = 1, limit = 20 } = req.query;

        const query = {};

        if (status && status !== 'all') {
            query.orderStatus = status;
        }

        if (paymentStatus) {
            query.paymentStatus = paymentStatus;
        }

        if (paymentMethod) {
            query.paymentMethod = paymentMethod;
        }

        if (search && search.trim()) {
            const term = search.trim();
            const matchingUsers = await User.find({
                $or: [
                    { email: { $regex: term, $options: 'i' } },
                    { name: { $regex: term, $options: 'i' } },
                ],
            })
                .select('_id')
                .lean();
            const userIds = matchingUsers.map((u) => u._id);

            query.$or = [
                { orderId: { $regex: term, $options: 'i' } },
                { 'shippingAddress.fullName': { $regex: term, $options: 'i' } },
                { 'shippingAddress.phone': { $regex: term, $options: 'i' } },
                { manualPaymentTransactionId: { $regex: term, $options: 'i' } },
                ...(userIds.length ? [{ user: { $in: userIds } }] : []),
            ];
        }

        const skip = (Number(page) - 1) * Number(limit);

        const orders = await Order.find(query)
            .populate('user', 'name email phone')
            .sort({ createdAt: -1 })
            .limit(Number(limit))
            .skip(skip);

        const total = await Order.countDocuments(query);

        res.status(200).json({
            success: true,
            count: orders.length,
            total,
            page: Number(page),
            pages: Math.ceil(total / Number(limit)),
            orders,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update order status (Admin)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
exports.updateOrderStatus = async (req, res, next) => {
    try {
        const { orderStatus, trackingId, courierName, note } = req.body;

        const order = await Order.findById(req.params.id).populate('user', 'name email');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found',
            });
        }

        const previousStatus = order.orderStatus;
        if (orderStatus) order.orderStatus = orderStatus;
        if (trackingId !== undefined) order.trackingId = trackingId;
        if (courierName !== undefined) order.courierName = courierName;

        if (note) {
            order.statusHistory.push({
                status: orderStatus || order.orderStatus,
                note,
            });
        }

        await order.save();

        // Notify customer on key status transitions
        const customerEmail = order.user?.email || order.guestInfo?.email;
        if (
            customerEmail &&
            orderStatus &&
            orderStatus !== previousStatus &&
            ['confirmed', 'packed', 'shipped', 'delivered', 'cancelled'].includes(orderStatus)
        ) {
            sendEmail({
                email: customerEmail,
                subject: `Order ${order.orderId} Update — ${orderStatus.toUpperCase()} | TerraKnots`,
                html: getOrderStatusUpdateEmail(order, {
                    name: order.user?.name || order.shippingAddress?.fullName,
                }),
            }).catch((err) => console.error('Status email failed:', err.message));
        }

        res.status(200).json({
            success: true,
            message: 'Order status updated successfully',
            order,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update tracking details (Admin)
// @route   PUT /api/orders/:id/tracking
// @access  Private/Admin
exports.updateTracking = async (req, res, next) => {
    try {
        const { trackingId, courierName } = req.body;
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found',
            });
        }

        order.trackingId = trackingId || '';
        order.courierName = courierName || '';
        await order.save();

        res.status(200).json({
            success: true,
            message: 'Tracking info updated successfully',
            order,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update payment status (Admin)
// @route   PUT /api/orders/:id/payment
// @access  Private/Admin
exports.updatePaymentStatus = async (req, res, next) => {
    try {
        const { paymentStatus, transactionId } = req.body;

        const order = await Order.findById(req.params.id).populate('user', 'name email');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found',
            });
        }

        const previousPaymentStatus = order.paymentStatus;
        order.paymentStatus = paymentStatus;
        if (transactionId) {
            if (order.paymentMethod === 'upi_manual') {
                order.manualPaymentTransactionId = transactionId;
            } else if (order.paymentMethod === 'razorpay') {
                order.razorpayPaymentId = transactionId;
            }
        }

        // Auto-confirm placed orders when payment is verified
        if (paymentStatus === 'paid' && order.orderStatus === 'placed') {
            order.orderStatus = 'confirmed';
        }

        await order.save();

        const customerEmail = order.user?.email || order.guestInfo?.email;
        if (customerEmail && paymentStatus === 'paid' && previousPaymentStatus !== 'paid') {
            sendEmail({
                email: customerEmail,
                subject: `Payment Verified & Order Confirmed — ${order.orderId} | TerraKnots`,
                html: getPaymentConfirmedEmail(order, {
                    name: order.user?.name || order.shippingAddress?.fullName,
                }),
            }).catch((err) => console.error('Payment confirmed email failed:', err.message));
        }

        res.status(200).json({
            success: true,
            message: 'Payment status updated successfully',
            order,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Resend order confirmation/admin emails (Admin)
// @route   POST /api/orders/:id/resend-email
// @access  Private/Admin
exports.resendOrderEmail = async (req, res, next) => {
    try {
        const target = req.body?.target || 'both'; // 'customer' | 'admin' | 'both'
        const order = await Order.findById(req.params.id).populate('user', 'name email phone');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found',
            });
        }

        const settings = await Settings.findOne().lean().catch(() => null);
        const customerInfo = {
            name: order.user?.name || order.guestInfo?.name || order.shippingAddress?.fullName || 'Customer',
            email: order.user?.email || order.guestInfo?.email || '',
        };
        const adminEmail = getAdminNotificationEmail(settings);

        const errorsList = [];
        let customerSent = order.customerEmailSent;
        let adminSent = order.adminEmailSent;

        if ((target === 'customer' || target === 'both') && customerInfo.email) {
            try {
                await sendEmail({
                    email: customerInfo.email,
                    subject: `Order Confirmed — ${order.orderId} | TerraKnots`,
                    html: getOrderConfirmationEmail(order, customerInfo),
                });
                customerSent = true;
            } catch (err) {
                errorsList.push(`Customer email: ${err.message}`);
            }
        }

        if ((target === 'admin' || target === 'both') && adminEmail) {
            try {
                await sendEmail({
                    email: adminEmail,
                    replyTo: customerInfo.email || undefined,
                    subject: `Order ${order.orderId} (₹${order.totalAmount}) — ${customerInfo.name}`,
                    html: getAdminOrderNotificationEmail(order, customerInfo),
                });
                adminSent = true;
            } catch (err) {
                errorsList.push(`Admin email: ${err.message}`);
            }
        }

        order.customerEmailSent = customerSent;
        order.adminEmailSent = adminSent;
        order.emailLastError = errorsList.join(' | ');
        await order.save();

        if (errorsList.length > 0) {
            return res.status(500).json({
                success: false,
                message: errorsList.join(' | '),
                order,
            });
        }

        res.status(200).json({
            success: true,
            message:
                target === 'customer'
                    ? `Order confirmation sent to ${customerInfo.email}`
                    : target === 'admin'
                    ? `Order alert sent to ${adminEmail}`
                    : `Emails sent to ${customerInfo.email} and ${adminEmail}`,
            order,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
exports.cancelOrder = async (req, res, next) => {
    try {
        const { reason } = req.body;

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found',
            });
        }

        const isAdmin = req.user.role === 'admin';
        const isOwner = order.user && order.user.toString() === req.user._id.toString();
        if (!isAdmin && !isOwner) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to cancel this order',
            });
        }

        if (order.orderStatus === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Order is already cancelled',
            });
        }

        if (['shipped', 'delivered'].includes(order.orderStatus)) {
            return res.status(400).json({
                success: false,
                message: 'Cannot cancel order that has been shipped or delivered',
            });
        }

        order.orderStatus = 'cancelled';
        order.cancelReason = reason;
        await order.save();

        // Restore product stock
        for (const item of order.items) {
            await Product.findByIdAndUpdate(item.product, {
                $inc: { stock: item.quantity },
            });
        }

        res.status(200).json({
            success: true,
            message: 'Order cancelled successfully',
            order,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get order statistics (Admin)
// @route   GET /api/orders/stats/summary
// @access  Private/Admin
exports.getOrderStats = async (req, res, next) => {
    try {
        const totalOrders = await Order.countDocuments();
        const pendingOrders = await Order.countDocuments({ orderStatus: 'placed' });
        const deliveredOrders = await Order.countDocuments({ orderStatus: 'delivered' });

        const revenueStats = await Order.aggregate([
            { $match: { paymentStatus: 'paid' } },
            { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
        ]);

        const totalRevenue = revenueStats.length > 0 ? revenueStats[0].totalRevenue : 0;

        const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        const monthRevenue = await Order.aggregate([
            {
                $match: {
                    paymentStatus: 'paid',
                    createdAt: { $gte: startOfMonth },
                },
            },
            { $group: { _id: null, total: { $sum: '$totalAmount' } } },
        ]);

        const thisMonthRevenue = monthRevenue.length > 0 ? monthRevenue[0].total : 0;

        const recentOrders = await Order.find()
            .sort({ createdAt: -1 })
            .limit(10)
            .populate('user', 'name email');

        res.status(200).json({
            success: true,
            stats: {
                totalOrders,
                pendingOrders,
                deliveredOrders,
                totalRevenue,
                thisMonthRevenue,
                recentOrders,
            },
        });
    } catch (error) {
        next(error);
    }
};

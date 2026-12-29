const CustomOrder = require('../models/CustomOrder');
const Settings = require('../models/Settings');
const { sendEmail, getAdminNotificationEmail } = require('../utils/sendEmail');
const cloudinary = require('../config/cloudinary');

exports.createCustomOrder = async (req, res, next) => {
    try {
        const { name, email, phone, productType, description, budget, budgetRange, deadline, images } = req.body;

        const uploadedImages = [];
        if (images && images.length > 0) {
            for (const img of images) {
                const result = await cloudinary.uploader.upload(img, { folder: 'terraknots/custom_orders' });
                uploadedImages.push(result.secure_url);
            }
        }

        const resolvedBudget = budget || budgetRange || '';
        const newOrder = await CustomOrder.create({
            customer: { name, email, phone: phone || '' },
            productType: productType || 'Custom',
            description,
            budget: resolvedBudget,
            deadline: deadline || '',
            referenceImages: uploadedImages,
        });

        const settings = await Settings.findOne().lean().catch(() => null);
        const adminEmail = getAdminNotificationEmail(settings);

        await sendEmail({
            email: adminEmail,
            replyTo: email,
            subject: `New Custom Order Request — ${productType || 'Custom'}`,
            html: `
              <div style="font-family:-apple-system,BlinkMacSystemFont,'SF Pro Text',sans-serif;color:#1D1D1F;max-width:560px;margin:0 auto;">
                <h2 style="margin-bottom:12px;">New Custom Order Request</h2>
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Phone:</strong> ${phone || 'Not provided'}</p>
                <p><strong>Product Type:</strong> ${productType || 'Custom'}</p>
                <p><strong>Budget Range:</strong> ${resolvedBudget || 'Not specified'}</p>
                <p><strong>Target Deadline:</strong> ${deadline || 'Not specified'}</p>
                <p><strong>Description:</strong></p>
                <p style="background:#FAF9F6;padding:12px;border-radius:8px;">${description}</p>
              </div>
            `,
        }).catch((emailError) => {
            console.error('Error sending custom order admin notification:', emailError.message);
        });

        res.status(201).json({
            success: true,
            message: 'Custom order request submitted! We will reply to your email shortly.',
            data: newOrder,
        });
    } catch (error) {
        next(error);
    }
};

exports.getAllCustomOrders = async (req, res, next) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;
        const query = status && status !== 'all' ? { status } : {};

        const skip = (Number(page) - 1) * Number(limit);
        const customOrders = await CustomOrder.find(query)
            .sort({ createdAt: -1 })
            .limit(Number(limit))
            .skip(skip);

        const total = await CustomOrder.countDocuments(query);

        res.status(200).json({
            success: true,
            count: customOrders.length,
            total,
            page: Number(page),
            pages: Math.ceil(total / Number(limit)),
            customOrders,
        });
    } catch (error) {
        next(error);
    }
};

exports.updateCustomOrderStatus = async (req, res, next) => {
    try {
        const customOrder = await CustomOrder.findByIdAndUpdate(
            req.params.id,
            { status: req.body.status },
            { new: true, runValidators: true }
        );

        if (!customOrder) {
            return res.status(404).json({ success: false, message: 'Custom order not found' });
        }

        res.status(200).json({
            success: true,
            message: 'Status updated successfully',
            customOrder,
        });
    } catch (error) {
        next(error);
    }
};

exports.deleteCustomOrder = async (req, res, next) => {
    try {
        const customOrder = await CustomOrder.findById(req.params.id);
        if (!customOrder) {
            return res.status(404).json({ success: false, message: 'Custom order not found' });
        }

        await customOrder.deleteOne();
        res.status(200).json({ success: true, message: 'Custom order deleted successfully' });
    } catch (error) {
        next(error);
    }
};

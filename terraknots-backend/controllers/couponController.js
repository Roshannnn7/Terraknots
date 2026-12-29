const Coupon = require('../models/Coupon');

const sanitizeCouponBody = (body = {}) => {
    const cleaned = {
        ...(body.code !== undefined ? { code: String(body.code).trim().toUpperCase() } : {}),
        ...(body.discountType !== undefined ? { discountType: body.discountType } : {}),
        ...(body.discountValue !== undefined ? { discountValue: Number(body.discountValue) } : {}),
        ...(body.minOrderAmount !== undefined
            ? { minOrderAmount: body.minOrderAmount === '' ? 0 : Number(body.minOrderAmount) }
            : {}),
        ...(body.maxUses !== undefined
            ? {
                  maxUses:
                      body.maxUses === '' || body.maxUses === null || Number(body.maxUses) <= 0
                          ? null
                          : Number(body.maxUses),
              }
            : {}),
        ...(body.expiryDate !== undefined ? { expiryDate: body.expiryDate } : {}),
        ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
    };
    return cleaned;
};

exports.createCoupon = async (req, res, next) => {
    try {
        const payload = sanitizeCouponBody(req.body);
        const coupon = await Coupon.create(payload);
        res.status(201).json({
            success: true,
            message: 'Coupon created successfully',
            coupon,
        });
    } catch (error) {
        next(error);
    }
};

exports.getAllCoupons = async (req, res, next) => {
    try {
        const { active, search, page = 1, limit = 100 } = req.query;
        const query = {};
        if (active !== undefined && active !== '') {
            query.isActive = active === 'true';
        }
        if (search && search.trim()) {
            query.code = { $regex: search.trim(), $options: 'i' };
        }

        const skip = (Number(page) - 1) * Number(limit);
        const coupons = await Coupon.find(query)
            .sort({ createdAt: -1 })
            .limit(Number(limit))
            .skip(skip);

        const total = await Coupon.countDocuments(query);

        res.status(200).json({
            success: true,
            count: coupons.length,
            total,
            page: Number(page),
            pages: Math.ceil(total / Number(limit)),
            coupons,
        });
    } catch (error) {
        next(error);
    }
};

exports.validateCoupon = async (req, res, next) => {
    try {
        const { code, orderAmount, cartTotal } = req.body;
        const amount = Number(orderAmount ?? cartTotal ?? 0);

        if (!code || !String(code).trim()) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a coupon code',
            });
        }

        const coupon = await Coupon.findOne({ code: String(code).trim().toUpperCase() });

        if (!coupon) {
            return res.status(404).json({
                success: false,
                message: 'Invalid coupon code',
            });
        }

        if (!coupon.isValid(amount)) {
            let message = 'Coupon is not valid';
            if (!coupon.isActive) message = 'Coupon is inactive';
            else if (coupon.expiryDate < new Date()) message = 'Coupon has expired';
            else if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) message = 'Coupon usage limit reached';
            else if (amount < coupon.minOrderAmount) message = `Minimum order amount of ₹${coupon.minOrderAmount} required`;

            return res.status(400).json({
                success: false,
                message,
            });
        }

        const discount = coupon.calculateDiscount(amount);

        res.status(200).json({
            success: true,
            message: 'Coupon is valid',
            discount,
            coupon: {
                code: coupon.code,
                discountType: coupon.discountType,
                discountValue: coupon.discountValue,
                minOrderAmount: coupon.minOrderAmount,
            },
        });
    } catch (error) {
        next(error);
    }
};

exports.updateCoupon = async (req, res, next) => {
    try {
        const payload = sanitizeCouponBody(req.body);
        const coupon = await Coupon.findByIdAndUpdate(
            req.params.id,
            payload,
            { new: true, runValidators: true }
        );

        if (!coupon) {
            return res.status(404).json({ success: false, message: 'Coupon not found' });
        }

        res.status(200).json({
            success: true,
            message: 'Coupon updated successfully',
            coupon,
        });
    } catch (error) {
        next(error);
    }
};

exports.deleteCoupon = async (req, res, next) => {
    try {
        const coupon = await Coupon.findById(req.params.id);
        if (!coupon) {
            return res.status(404).json({ success: false, message: 'Coupon not found' });
        }

        await coupon.deleteOne();
        res.status(200).json({ success: true, message: 'Coupon deleted successfully' });
    } catch (error) {
        next(error);
    }
};

const Settings = require('../models/Settings');
const { sendEmail, getAdminNotificationEmail } = require('../utils/sendEmail');

const normalizeFlatSettingsPayload = (body = {}) => {
    const update = { ...body };

    if (body.upiEnabled !== undefined || body.upiId !== undefined || body.upiQrCode !== undefined) {
        update.upiPayment = {
            ...(body.upiPayment || {}),
            ...(body.upiEnabled !== undefined ? { enabled: Boolean(body.upiEnabled) } : {}),
            ...(body.upiId !== undefined ? { upiId: String(body.upiId).trim() } : {}),
            ...(body.upiQrCode !== undefined ? { qrCode: String(body.upiQrCode).trim() } : {}),
        };
    }

    if (body.codEnabled !== undefined || body.codCharge !== undefined) {
        update.codPayment = {
            ...(body.codPayment || {}),
            ...(body.codEnabled !== undefined ? { enabled: Boolean(body.codEnabled) } : {}),
            ...(body.codCharge !== undefined ? { charge: Number(body.codCharge) } : {}),
        };
    }

    if (body.announcementActive !== undefined || body.announcementText !== undefined) {
        update.announcementBar = {
            ...(body.announcementBar || {}),
            ...(body.announcementActive !== undefined ? { active: Boolean(body.announcementActive) } : {}),
            ...(body.announcementText !== undefined ? { text: String(body.announcementText) } : {}),
        };
    }

    if (body.heroHeading !== undefined || body.heroSubtext !== undefined || body.heroImage !== undefined) {
        update.heroSection = {
            ...(body.heroSection || {}),
            ...(body.heroHeading !== undefined ? { heading: String(body.heroHeading) } : {}),
            ...(body.heroSubtext !== undefined ? { subtext: String(body.heroSubtext) } : {}),
            ...(body.heroImage !== undefined ? { image: String(body.heroImage) } : {}),
        };
    }

    if (
        body.emailOnNewOrder !== undefined ||
        body.emailOnLowStock !== undefined ||
        body.lowStockThreshold !== undefined ||
        body.emailOnNewCustomer !== undefined
    ) {
        update.notifications = {
            ...(body.notifications || {}),
            ...(body.emailOnNewOrder !== undefined ? { emailOnNewOrder: Boolean(body.emailOnNewOrder) } : {}),
            ...(body.emailOnLowStock !== undefined ? { emailOnLowStock: Boolean(body.emailOnLowStock) } : {}),
            ...(body.lowStockThreshold !== undefined ? { lowStockThreshold: Number(body.lowStockThreshold) } : {}),
            ...(body.emailOnNewCustomer !== undefined ? { emailOnNewSignup: Boolean(body.emailOnNewCustomer) } : {}),
        };
    }

    if (body.deliveryTime !== undefined) {
        update.standardDelivery = String(body.deliveryTime);
    }

    return update;
};

// @desc    Get all settings
// @route   GET /api/settings
// @access  Public (sanitized) / Admin
exports.getSettings = async (req, res, next) => {
    try {
        let settings = await Settings.findOne();

        if (!settings) {
            settings = await Settings.create({});
        }

        const safeSettings = settings.toObject();
        if (safeSettings.passwordProtectSite) {
            delete safeSettings.passwordProtectSite.password;
        }

        // Auto-replace dummy 'yourname@upi' placeholder with STORE_UPI_ID or verified 9035999354@axl
        const fallbackUpi = (process.env.STORE_UPI_ID || '9035999354@axl').trim();
        if (safeSettings.upiPayment) {
            const currentUpi = String(safeSettings.upiPayment.upiId || '').trim();
            if (!currentUpi || currentUpi.toLowerCase() === 'yourname@upi') {
                safeSettings.upiPayment.upiId = fallbackUpi;
                await Settings.updateOne(
                    { _id: settings._id },
                    { $set: { 'upiPayment.upiId': fallbackUpi } }
                ).catch(() => {});
            }
            if (
                safeSettings.upiPayment.instructions &&
                safeSettings.upiPayment.instructions.includes('upload the screenshot')
            ) {
                safeSettings.upiPayment.instructions =
                    'Scan the QR code or pay to the UPI ID below and enter your 12-digit UTR / Transaction ID.';
            }
        }

        res.status(200).json({
            success: true,
            settings: safeSettings,
            data: safeSettings,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update settings
// @route   PUT /api/settings
// @access  Private/Admin
exports.updateSettings = async (req, res, next) => {
    try {
        let settings = await Settings.findOne();
        const normalized = normalizeFlatSettingsPayload(req.body);

        if (!settings) {
            settings = await Settings.create(normalized);
        } else {
            settings = await Settings.findByIdAndUpdate(
                settings._id,
                normalized,
                { new: true, runValidators: true }
            );
        }

        res.status(200).json({
            success: true,
            message: 'Settings updated successfully',
            settings,
            data: settings,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Reset settings to default
// @route   POST /api/settings/reset
// @access  Private/Admin
exports.resetSettings = async (req, res, next) => {
    try {
        await Settings.deleteMany({});
        const settings = await Settings.create({});

        res.status(200).json({
            success: true,
            message: 'Settings reset to defaults',
            settings,
            data: settings,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Send a test email to admin email
// @route   POST /api/settings/test-email
// @access  Private/Admin
exports.sendTestEmail = async (req, res, next) => {
    try {
        const settings = await Settings.findOne().lean();
        const recipient = req.body.email || getAdminNotificationEmail(settings);

        await sendEmail({
            email: recipient,
            subject: 'TerraKnots Test Notification — Email Working',
            html: `<p>Your TerraKnots notification system is working reliably. Orders will be sent to <strong>${recipient}</strong>.</p>`,
        });

        res.status(200).json({
            success: true,
            message: `Test email sent to ${recipient}`,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: `Email delivery failed: ${error.message}`,
        });
    }
};

const User = require('../models/User');
const Settings = require('../models/Settings');
const generateToken = require('../utils/generateToken');
const {
    sendEmail,
    getWelcomeEmail,
    getPasswordResetEmail,
    getAdminNotificationEmail,
} = require('../utils/sendEmail');
const crypto = require('crypto');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
    try {
        const { name, email, phone, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide name, email, and password',
            });
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        const userExists = await User.findOne({ email: normalizedEmail });

        if (userExists) {
            return res.status(400).json({
                success: false,
                message: 'User already exists with this email',
            });
        }

        const ownerAdminEmail = (
            process.env.ADMIN_LOGIN_EMAIL ||
            process.env.ADMIN_EMAIL ||
            'terraknotshere@gmail.com'
        )
            .trim()
            .toLowerCase();
        const existingAdmins = await User.countDocuments({ role: 'admin' });
        const role = existingAdmins === 0 && normalizedEmail === ownerAdminEmail ? 'admin' : 'user';

        const user = await User.create({
            name: String(name).trim(),
            email: normalizedEmail,
            phone,
            password,
            role,
        });

        const token = generateToken(user._id);

        // Send welcome email (asynchronous - don't await)
        sendEmail({
            email: user.email,
            subject: 'Welcome to TerraKnots',
            html: getWelcomeEmail(user.name),
        }).catch(emailError => {
            console.error('Error sending welcome email:', emailError.message);
        });

        // Notify admin on new customer signup if enabled
        Settings.findOne().lean().then((settings) => {
            if (settings?.notifications?.emailOnNewSignup) {
                const adminEmail = getAdminNotificationEmail(settings);
                sendEmail({
                    email: adminEmail,
                    subject: `New Customer Registered — ${user.name}`,
                    html: `<p><strong>Name:</strong> ${user.name}</p><p><strong>Email:</strong> ${user.email}</p>`,
                }).catch(() => {});
            }
        }).catch(() => {});

        res.status(201).json({
            success: true,
            message: 'Registration successful',
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
            },
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password',
            });
        }

        const normalizedEmail = String(email || '').trim().toLowerCase();
        const user = await User.findOne({ email: normalizedEmail }).select('+password');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials',
            });
        }

        const isPasswordMatch = await user.comparePassword(password);

        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials',
            });
        }

        const token = generateToken(user._id);

        res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                address: user.address,
                role: user.role,
            },
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);

        res.status(200).json({
            success: true,
            user,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
    try {
        const { name, phone, address } = req.body;

        const fieldsToUpdate = {};
        if (name !== undefined) fieldsToUpdate.name = String(name).trim();
        if (phone !== undefined) fieldsToUpdate.phone = String(phone).replace(/[^\d]/g, '').slice(0, 10);
        if (address && typeof address === 'object') {
            fieldsToUpdate.address = {
                street: String(address.street || '').trim(),
                city: String(address.city || '').trim(),
                state: String(address.state || '').trim(),
                pincode: String(address.pincode || '').replace(/[^\d]/g, '').slice(0, 6),
            };
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            fieldsToUpdate,
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            user,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
exports.changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Please provide current and new password',
            });
        }

        const user = await User.findById(req.user._id).select('+password');

        const isPasswordMatch = await user.comparePassword(currentPassword);

        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect',
            });
        }

        user.password = newPassword;
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Password changed successfully',
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update admin login email and/or password
// @route   PUT /api/auth/admin-credentials
// @access  Private/Admin
exports.updateAdminCredentials = async (req, res, next) => {
    try {
        const currentPassword = String(req.body.currentPassword || '');
        const newEmailRaw = req.body.newEmail !== undefined ? String(req.body.newEmail).trim().toLowerCase() : '';
        const newPassword = req.body.newPassword !== undefined ? String(req.body.newPassword) : '';

        if (!currentPassword) {
            return res.status(400).json({
                success: false,
                message: 'Current password is required to update admin credentials',
            });
        }

        if (!newEmailRaw && !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Provide a new email or a new password',
            });
        }

        const user = await User.findById(req.user._id).select('+password');
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found',
            });
        }

        const isPasswordMatch = await user.comparePassword(currentPassword);
        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect',
            });
        }

        if (newEmailRaw && newEmailRaw !== user.email) {
            const emailTaken = await User.findOne({
                email: newEmailRaw,
                _id: { $ne: user._id },
            });
            if (emailTaken) {
                return res.status(400).json({
                    success: false,
                    message: 'That email address is already used by another account',
                });
            }
            user.email = newEmailRaw;
        }

        if (newPassword) {
            if (newPassword.length < 6) {
                return res.status(400).json({
                    success: false,
                    message: 'New password must be at least 6 characters long',
                });
            }
            user.password = newPassword;
        }

        await user.save();

        const token = generateToken(user._id);
        res.status(200).json({
            success: true,
            message: 'Admin login credentials updated successfully',
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                address: user.address,
                role: user.role,
            },
        });
    } catch (error) {
        next(error);
    }
};

const getAllowedResetBaseUrl = (req) => {
    const origin = (req.headers.origin || '').trim().replace(/\/+$/, '');
    const configured = (process.env.FRONTEND_URL || 'http://localhost:3000')
        .split(',')
        .map((u) => u.trim().replace(/\/+$/, ''))
        .filter(Boolean);

    if (
        origin &&
        (configured.includes(origin) ||
            origin === 'http://localhost:3000' ||
            /^https:\/\/[a-z0-9-]+(-[a-z0-9-]+)*\.vercel\.app$/i.test(origin))
    ) {
        return origin;
    }
    return configured[0] || 'http://localhost:3000';
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res, next) => {
    try {
        const email = String(req.body.email || '').trim().toLowerCase();

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Please provide your email address',
            });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'No account found with this email',
            });
        }

        const resetToken = user.getResetPasswordToken();
        await user.save({ validateBeforeSave: false });

        const baseUrl = getAllowedResetBaseUrl(req);
        const resetUrl = `${baseUrl}/reset-password/${resetToken}`;

        try {
            await sendEmail({
                email: user.email,
                subject: 'Password Reset Request — TerraKnots',
                html: getPasswordResetEmail(resetUrl, user.name),
            });

            res.status(200).json({
                success: true,
                message: 'Password reset link sent to your email',
            });
        } catch (emailError) {
            console.error('Forgot password email failed:', emailError.message);
            user.resetPasswordToken = undefined;
            user.resetPasswordExpiry = undefined;
            await user.save({ validateBeforeSave: false });

            return res.status(500).json({
                success: false,
                message: 'Unable to send reset email right now. Please try again shortly.',
            });
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Reset password
// @route   POST /api/auth/reset-password/:resetToken
// @access  Public
exports.resetPassword = async (req, res, next) => {
    try {
        const newPassword = String(req.body.password || '');
        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters long',
            });
        }

        const resetPasswordToken = crypto
            .createHash('sha256')
            .update(req.params.resetToken)
            .digest('hex');

        const user = await User.findOne({
            resetPasswordToken,
            resetPasswordExpiry: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired reset link. Please request a new one.',
            });
        }

        user.password = newPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpiry = undefined;
        await user.save();

        const token = generateToken(user._id);

        res.status(200).json({
            success: true,
            message: 'Password reset successful',
            token,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Add address
// @route   POST /api/auth/addresses
// @access  Private
exports.addAddress = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);

        // If this is the first address or isDefault is true, set it as default
        if (user.addresses.length === 0 || req.body.isDefault) {
            user.addresses.forEach(addr => addr.isDefault = false);
            req.body.isDefault = true;
        }

        user.addresses.push(req.body);
        await user.save();

        res.status(201).json({
            success: true,
            message: 'Address added successfully',
            addresses: user.addresses,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update address
// @route   PUT /api/auth/addresses/:addressId
// @access  Private
exports.updateAddress = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);
        const address = user.addresses.id(req.params.addressId);

        if (!address) {
            return res.status(404).json({
                success: false,
                message: 'Address not found',
            });
        }

        // If setting as default, unset all others
        if (req.body.isDefault) {
            user.addresses.forEach(addr => addr.isDefault = false);
        }

        Object.assign(address, req.body);
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Address updated successfully',
            addresses: user.addresses,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete address
// @route   DELETE /api/auth/addresses/:addressId
// @access  Private
exports.deleteAddress = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);
        user.addresses.pull(req.params.addressId);
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Address deleted successfully',
            addresses: user.addresses,
        });
    } catch (error) {
        next(error);
    }
};

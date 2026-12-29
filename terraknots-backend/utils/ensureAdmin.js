const User = require('../models/User');

/**
 * Ensures an admin account exists or resets its credentials when configured
 * via environment variables (Render env or local .env). Never deletes store data.
 */
const ensureAdmin = async () => {
    try {
        const email = (
            process.env.ADMIN_LOGIN_EMAIL ||
            process.env.ADMIN_EMAIL ||
            'terraknotshere@gmail.com'
        )
            .trim()
            .toLowerCase();

        const password = String(process.env.ADMIN_LOGIN_PASSWORD || '').trim();
        const resetOnBoot = ['true', '1', 'yes'].includes(
            String(process.env.ADMIN_RESET_ON_BOOT || '').trim().toLowerCase()
        );

        if (!email) return;

        const existingUser = await User.findOne({ email }).select('+password');

        if (password) {
            if (password.length < 6) {
                console.warn('⚠️  ADMIN_LOGIN_PASSWORD ignored: must be at least 6 characters.');
                return;
            }

            if (!existingUser) {
                await User.create({
                    name: 'TerraKnots Admin',
                    email,
                    password,
                    role: 'admin',
                    phone: '9035999354',
                });
                console.log(`✅ Admin user created from env: ${email}`);
                return;
            }

            let updated = false;
            if (existingUser.role !== 'admin') {
                existingUser.role = 'admin';
                updated = true;
            }
            if (resetOnBoot) {
                existingUser.password = password;
                existingUser.markModified('password');
                updated = true;
            }
            if (updated) {
                await existingUser.save();
                console.log(`✅ Admin credentials updated from env: ${email}`);
            }
            return;
        }

        // If no admin exists at all and the owner email already registered, promote it safely
        const adminCount = await User.countDocuments({ role: 'admin' });
        if (adminCount === 0 && existingUser) {
            existingUser.role = 'admin';
            await existingUser.save();
            console.log(`✅ Promoted ${email} to admin (no prior admin existed)`);
        }
    } catch (error) {
        console.error('⚠️  ensureAdmin warning:', error.message);
    }
};

module.exports = ensureAdmin;

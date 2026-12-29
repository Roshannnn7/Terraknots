const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');

dotenv.config();

const run = async () => {
    const emailArg =
        process.argv[2] ||
        process.env.ADMIN_LOGIN_EMAIL ||
        process.env.ADMIN_EMAIL ||
        'terraknotshere@gmail.com';
    const passwordArg = process.argv[3] || process.env.ADMIN_LOGIN_PASSWORD || '';

    const email = String(emailArg).trim().toLowerCase();
    const password = String(passwordArg).trim();

    if (!email || !email.includes('@')) {
        console.error('❌ Usage: node seed/setAdmin.js <email> <password>');
        process.exit(1);
    }

    if (password.length < 6) {
        console.error('❌ Password must be at least 6 characters long.');
        console.error('   Usage: node seed/setAdmin.js <email> <password>');
        process.exit(1);
    }

    try {
        await mongoose.connect(process.env.MONGO_URI);

        let user = await User.findOne({ email }).select('+password');
        if (!user) {
            user = new User({
                name: 'TerraKnots Admin',
                email,
                password,
                role: 'admin',
                phone: '9035999354',
            });
            await user.save();
            console.log(`✅ Created new admin account: ${email}`);
        } else {
            user.role = 'admin';
            user.password = password;
            await user.save();
            console.log(`✅ Updated admin password & role for: ${email}`);
        }

        await mongoose.disconnect();
        process.exit(0);
    } catch (error) {
        console.error('❌ Failed to set admin credentials:', error.message);
        process.exit(1);
    }
};

run();

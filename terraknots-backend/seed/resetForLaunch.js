const mongoose = require('mongoose');
const dotenv = require('dotenv');

const User = require('../models/User');
const Order = require('../models/Order');
const Counter = require('../models/Counter');
const Review = require('../models/Review');
const Testimonial = require('../models/Testimonial');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const CustomOrder = require('../models/CustomOrder');
const Contact = require('../models/Contact');
const Newsletter = require('../models/Newsletter');
const Coupon = require('../models/Coupon');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');
const ensureAdmin = require('../utils/ensureAdmin');

dotenv.config();

const resetForLaunch = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log(`✅ Connected to MongoDB: ${mongoose.connection.host}`);

        // Ensure configured env admin exists before cleaning non-admin users
        await ensureAdmin();

        const admins = await User.find({ role: 'admin' }).select('name email').lean();
        if (admins.length === 0) {
            console.warn(
                '⚠️  No admin user found! Set ADMIN_LOGIN_EMAIL and ADMIN_LOGIN_PASSWORD in .env or run node seed/setAdmin.js first.'
            );
        }

        const [
            deletedUsers,
            deletedOrders,
            deletedReviews,
            deletedTestimonials,
            deletedCarts,
            deletedWishlists,
            deletedCustomOrders,
            deletedContacts,
            deletedNewsletters,
            deletedNotifications,
            deletedLogs,
        ] = await Promise.all([
            User.deleteMany({ role: { $ne: 'admin' } }),
            Order.deleteMany({}),
            Review.deleteMany({}),
            Testimonial.deleteMany({}),
            Cart.deleteMany({}),
            Wishlist.deleteMany({}),
            CustomOrder.deleteMany({}),
            Contact.deleteMany({}),
            Newsletter.deleteMany({}),
            Notification.deleteMany({}),
            ActivityLog.deleteMany({}),
        ]);

        // Reset product review counters & coupon usage counts without removing catalog or settings
        await Promise.all([
            Product.updateMany({}, { $set: { averageRating: 0, reviewCount: 0 } }),
            Coupon.updateMany({}, { $set: { usedCount: 0 } }),
            Counter.findByIdAndUpdate('orderId', { $set: { seq: 10000 } }, { upsert: true }),
        ]);

        const [keptProducts, keptCategories] = await Promise.all([
            Product.countDocuments(),
            Category.countDocuments(),
        ]);

        console.log('\n🧹 Fresh Launch Cleanup Complete:');
        console.log(`   • Non-admin users removed: ${deletedUsers.deletedCount}`);
        console.log(`   • Orders removed:          ${deletedOrders.deletedCount} (next order starts at TK-10001)`);
        console.log(`   • Fake reviews removed:    ${deletedReviews.deletedCount}`);
        console.log(`   • Testimonials removed:    ${deletedTestimonials.deletedCount}`);
        console.log(`   • Carts / Wishlists / Notifications / Logs / Messages cleared`);
        console.log(`     - Carts: ${deletedCarts.deletedCount}, Wishlists: ${deletedWishlists.deletedCount}`);
        console.log(`     - Custom Orders: ${deletedCustomOrders.deletedCount}, Contact Messages: ${deletedContacts.deletedCount}`);
        console.log(`     - Newsletter: ${deletedNewsletters.deletedCount}, Notifications: ${deletedNotifications.deletedCount}, Logs: ${deletedLogs.deletedCount}`);
        console.log(`   • Preserved Products:      ${keptProducts}`);
        console.log(`   • Preserved Categories:    ${keptCategories}`);
        console.log(`   • Preserved Admin(s) (${admins.length}): ${admins.map((a) => a.email).join(', ') || 'None'}`);

        await mongoose.disconnect();
        process.exit(0);
    } catch (error) {
        console.error('❌ Fresh launch reset failed:', error.message);
        process.exit(1);
    }
};

resetForLaunch();

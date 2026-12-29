const express = require('express');
const dotenv = require('dotenv');
const morgan = require('morgan');
const cors = require('cors');
const helmet = require('helmet');
const mongoSanitize = require('mongo-sanitize');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Body parser
app.use(express.json());

// Dev logging middleware
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// Sanitize data
app.use((req, res, next) => {
    req.body = mongoSanitize(req.body);
    req.query = mongoSanitize(req.query);
    req.params = mongoSanitize(req.params);
    next();
});

// Set security headers
app.use(helmet({
    crossOriginResourcePolicy: false,
}));

// Enable CORS (supports comma-separated FRONTEND_URL plus Vercel preview URLs and localhost)
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        const normalized = origin.replace(/\/+$/, '');
        if (
            allowedOrigins.includes(normalized) ||
            normalized === 'http://localhost:3000' ||
            normalized === 'http://127.0.0.1:3000' ||
            /^https:\/\/[a-z0-9-]+(-[a-z0-9-]+)*\.vercel\.app$/i.test(normalized)
        ) {
            return callback(null, true);
        }
        return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: 10 * 60 * 1000, // 10 mins
    max: 100, // limit each IP to 100 requests per windowMs
});
app.use('/api/auth', limiter);

// HEALTH CHECK ENDPOINTS — KEEP THESE FIRST
app.get('/api/health', (req, res) => {
  const emailConfigured = Boolean(
    process.env.RESEND_API_KEY ||
      ((process.env.SMTP_USER || process.env.SMTP_EMAIL) &&
        (process.env.SMTP_PASS || process.env.SMTP_PASSWORD))
  );
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    emailConfigured,
    adminBootstrapEnabled: true,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/ping', (req, res) => {
  res.send('pong');
});

// Route files
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const cartRoutes = require('./routes/cartRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const contactRoutes = require('./routes/contactRoutes');
const customOrderRoutes = require('./routes/customOrderRoutes');
const newsletterRoutes = require('./routes/newsletterRoutes');
const couponRoutes = require('./routes/couponRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const adminRoutes = require('./routes/adminRoutes');
const financeRoutes = require('./routes/financeRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const activityLogRoutes = require('./routes/activityLogRoutes');
const savedResponseRoutes = require('./routes/savedResponseRoutes');
const testimonialRoutes = require('./routes/testimonialRoutes');


// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/custom-orders', customOrderRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/activity-logs', activityLogRoutes);
app.use('/api/saved-responses', savedResponseRoutes);
app.use('/api/testimonials', testimonialRoutes);




// Root route
app.get('/', (req, res) => {
  res.json({ message: 'TerraKnots API is running', status: 'ok' });
});

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    console.log(
        `🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`
    );
});

// SELF-PING TO PREVENT RENDER SLEEP (production only)
if (process.env.NODE_ENV === 'production') {
  const SELF_URL = process.env.RENDER_EXTERNAL_URL || 'https://terraknots-backend.onrender.com';
  setInterval(() => {
    fetch(`${SELF_URL}/api/health`)
      .then(() => console.log('Self-ping OK'))
      .catch(err => console.log('Self-ping failed:', err.message));
  }, 14 * 60 * 1000);
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
    console.log(`Error: ${err.message}`);
    // Close server & exit process
    // server.close(() => process.exit(1));
});

const mongoose = require('mongoose');
const ensureAdmin = require('../utils/ensureAdmin');

const connectDB = async () => {
  try {
    // Pool tuned for a single Render web service connecting to MongoDB Atlas
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      maxPoolSize: 10,
      minPoolSize: 1,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 30000,
      maxIdleTimeMS: 300000,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    await ensureAdmin();
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;

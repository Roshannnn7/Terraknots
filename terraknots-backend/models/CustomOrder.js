const mongoose = require('mongoose');

const CustomOrderSchema = new mongoose.Schema({
  customer: {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, trim: true, default: '' },
  },
  productType: { type: String, required: true, trim: true, default: 'Custom' },
  description: { type: String, required: true, trim: true },
  budget: { type: String, trim: true, default: '' },
  deadline: { type: String, trim: true, default: '' },
  referenceImages: [String], // Cloudinary URLs
  status: { type: String, default: 'New', enum: ['New', 'In Discussion', 'Accepted', 'Completed'] },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('CustomOrder', CustomOrderSchema);

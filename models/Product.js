const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  brand: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: String, required: true },
  priceNumeric: { type: Number, required: true },
  category: {
    type: String,
    enum: ['Parfums Femme', 'Parfums Homme', 'Parfums Unisexe'],
    required: true
  },
  images: [String],
  stock: { type: Number, default: 0 },
  rating: { type: Number, default: 4.5 },
  isNew: { type: Boolean, default: false },
  featured: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', productSchema);
const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  products: [{
    productId: mongoose.Schema.Types.ObjectId,
    name: String,
    price: String,
    quantity: Number
  }],
  totalPrice: Number,
  shippingAddress: {
    name: String,
    address: String,
    city: String,
    postalCode: String,
    country: String
  },
  status: {
    type: String,
    enum: ['En attente', 'Confirmée', 'Expédiée', 'Livrée'],
    default: 'En attente'
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);
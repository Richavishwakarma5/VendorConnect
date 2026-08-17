const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true },
  description: { type: String, default: '' },
  isVegetarian: { type: Boolean, default: true },
  isAvailable: { type: Boolean, default: true },
  inStock: { type: Boolean, default: true },
  image: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Item', itemSchema);


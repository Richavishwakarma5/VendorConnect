const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  shopName: { type: String, required: true },
  category: { type: String, required: true },
  status: { type: String, enum: ['Active', 'Pending', 'Suspended'], default: 'Pending' },
  licenseStatus: { type: String, enum: ['Approved', 'Pending', 'None'], default: 'None' },
  isOpen: { type: Boolean, default: false },
  location: {
    lat: Number,
    lng: Number,
    address: String
  },
  rating: { type: Number, default: 0 },
  reviewsCount: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Vendor', vendorSchema);

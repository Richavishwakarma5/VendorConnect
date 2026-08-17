const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  userName: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  date: { type: String, default: () => new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) },
  createdAt: { type: Date, default: Date.now }
});

const vendorSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  shopName: { type: String, required: true },
  category: { type: String, required: true },
  status: { type: String, enum: ['Active', 'Pending', 'Suspended'], default: 'Pending' },
  licenseStatus: { type: String, enum: ['Approved', 'Pending', 'Rejected', 'None'], default: 'Pending' },
  isOpen: { type: Boolean, default: false },
  mobileNumber: { type: String, required: true },
  address: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  pinCode: { type: String, required: true },
  logo: { type: String, default: '' },
  description: { type: String, default: '' },
  location: {
    lat: { type: Number, default: 28.625 },
    lng: { type: Number, default: 77.215 },
    address: { type: String, default: '' }
  },
  rating: { type: Number, default: 4.8 },
  reviewsCount: { type: Number, default: 0 },
  reviews: [reviewSchema],
  features: { type: [String], default: ['Digital Payments (UPI)', 'Verified Vendor', 'Fresh Daily Prep'] },
  images: { type: [String], default: [] }
}, { timestamps: true });

module.exports = mongoose.model('Vendor', vendorSchema);


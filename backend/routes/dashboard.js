const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Vendor = require('../models/Vendor');
const Item = require('../models/Item');
const Order = require('../models/Order');
const { protect } = require('../middleware/auth');

// ----- ADMIN DASHBOARD -----
router.get('/admin', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    
    const users = await User.find({ role: 'user' }).select('-password');
    const vendors = await Vendor.find().populate('user', 'name email');
    const licenseRequests = vendors.filter(v => v.licenseStatus === 'Pending');
    
    res.json({ users, vendors, licenseRequests });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/admin/approve-license', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    const { vendorId, action } = req.body;
    
    const vendor = await Vendor.findById(vendorId);
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
    
    vendor.licenseStatus = action === 'approve' ? 'Approved' : 'None';
    if (action === 'approve') vendor.status = 'Active';
    await vendor.save();
    
    // Broadcast to the specific vendor that their license was updated
    req.io.to(vendor.user.toString()).emit('licenseUpdated', { 
      status: vendor.licenseStatus, 
      action 
    });
    
    res.json({ success: true, vendor });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ----- VENDOR DASHBOARD -----
router.get('/vendor', protect, async (req, res) => {
  try {
    if (req.user.role !== 'vendor') return res.status(403).json({ message: 'Forbidden' });
    
    const vendor = await Vendor.findOne({ user: req.user._id });
    if (!vendor) return res.status(404).json({ message: 'Vendor profile not found' });
    
    const inventory = await Item.find({ vendor: vendor._id });
    const orders = await Order.find({ vendor: vendor._id }).populate('user', 'name');
    
    res.json({ vendor, inventory, orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/vendor/inventory', protect, async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ user: req.user._id });
    const { name, price, category } = req.body;
    
    const item = await Item.create({ vendor: vendor._id, name, price, category });
    
    // Broadcast to anyone looking at this vendor
    req.io.emit('inventoryUpdated', { vendorId: vendor._id, item, action: 'added' });
    
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/vendor/inventory/:id', protect, async (req, res) => {
  try {
    const item = await Item.findByIdAndDelete(req.params.id);
    
    if (item) {
      req.io.emit('inventoryUpdated', { vendorId: item.vendor, itemId: req.params.id, action: 'deleted' });
    }
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/vendor/orders/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true }).populate('user', 'name');
    
    // Broadcast to the user that their order status changed
    if (order) {
      req.io.to(order.user._id.toString()).emit('orderStatusUpdated', order);
    }
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ----- USER DASHBOARD -----
router.get('/user', protect, async (req, res) => {
  try {
    if (req.user.role !== 'user') return res.status(403).json({ message: 'Forbidden' });
    
    const orders = await Order.find({ user: req.user._id }).populate('vendor', 'shopName');
    
    // Mocking favorite vendors for now
    const favoriteVendors = await Vendor.find({ status: 'Active' }).limit(3);
    
    res.json({ orders, favoriteVendors });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Vendor = require('../models/Vendor');
const Item = require('../models/Item');
const Order = require('../models/Order');
const { protect } = require('../middleware/auth');

// ==========================================
// 1. ADMIN DASHBOARD ENDPOINTS
// ==========================================

// GET /api/dashboard/admin - Comprehensive Admin data overview
router.get('/admin', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: Admin access required.' });
    }
    
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    const vendors = await Vendor.find().populate('user', 'name email').sort({ createdAt: -1 });
    
    const pendingVendors = vendors.filter(v => v.status === 'Pending' || v.licenseStatus === 'Pending');
    const activeVendors = vendors.filter(v => v.status === 'Active');

    res.json({
      totalUsers: users.length,
      totalVendors: vendors.length,
      activeVendorsCount: activeVendors.length,
      pendingCount: pendingVendors.length,
      users,
      vendors,
      pendingVendors,
      licenseRequests: pendingVendors
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error fetching admin metrics' });
  }
});

// POST /api/dashboard/admin/verify-vendor - Approve or Reject vendor application
router.post('/admin/verify-vendor', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: Admin access required.' });
    }

    const { vendorId, action } = req.body;
    const vendor = await Vendor.findById(vendorId).populate('user', 'name email');
    
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor application not found.' });
    }

    if (action === 'approve') {
      vendor.status = 'Active';
      vendor.licenseStatus = 'Approved';
      vendor.isOpen = true; // Set open by default on approval
    } else {
      vendor.status = 'Suspended';
      vendor.licenseStatus = 'Rejected';
      vendor.isOpen = false;
    }

    await vendor.save();

    // Broadcast real-time event to socket clients
    if (req.io) {
      req.io.emit('vendorStatusChanged', {
        vendorId: vendor._id,
        status: vendor.status,
        licenseStatus: vendor.licenseStatus,
        shopName: vendor.shopName,
        action
      });
      // Direct notification to vendor room
      if (vendor.user?._id) {
        req.io.to(vendor.user._id.toString()).emit('licenseUpdated', {
          status: vendor.licenseStatus,
          vendorStatus: vendor.status,
          action
        });
      }
    }

    res.json({
      success: true,
      message: `Vendor ${vendor.shopName} has been ${action === 'approve' ? 'Approved & Activated' : 'Rejected'}.`,
      vendor
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error verifying vendor' });
  }
});

// Legacy support for approve-license
router.post('/admin/approve-license', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    const { vendorId, action } = req.body;
    
    const vendor = await Vendor.findById(vendorId);
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
    
    vendor.licenseStatus = action === 'approve' ? 'Approved' : 'Rejected';
    if (action === 'approve') vendor.status = 'Active';
    else vendor.status = 'Suspended';
    
    await vendor.save();
    
    if (req.io) {
      req.io.emit('vendorStatusChanged', { vendorId: vendor._id, status: vendor.status, action });
    }
    
    res.json({ success: true, vendor });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/dashboard/admin/vendor/:id - Remove vendor profile
router.delete('/admin/vendor/:id', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });

    await Item.deleteMany({ vendor: vendor._id });
    await Vendor.findByIdAndDelete(vendor._id);

    if (req.io) {
      req.io.emit('vendorDeleted', { vendorId: req.params.id });
    }

    res.json({ success: true, message: 'Vendor removed successfully.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ==========================================
// 2. VENDOR DASHBOARD ENDPOINTS
// ==========================================

// GET /api/dashboard/vendor - Authenticated Vendor's storefront & data
router.get('/vendor', protect, async (req, res) => {
  try {
    if (req.user.role !== 'vendor') {
      return res.status(403).json({ message: 'Forbidden: Vendor access required.' });
    }
    
    const vendor = await Vendor.findOne({ user: req.user._id });
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor profile not found for this account.' });
    }
    
    const inventory = await Item.find({ vendor: vendor._id }).sort({ createdAt: -1 });
    const rawOrders = await Order.find({ vendor: vendor._id }).populate('user', 'name email').sort({ createdAt: -1 });
    
    // Format orders for frontend
    const orders = rawOrders.map(o => ({
      id: o._id,
      _id: o._id,
      orderNumber: o._id.toString().slice(-6).toUpperCase(),
      items: o.items.map(i => ({
        name: i.name,
        quantity: i.quantity || 1,
        price: i.price
      })),
      totalAmount: o.totalAmount,
      total: `₹${o.totalAmount}`,
      customerName: o.user ? o.user.name : 'Customer',
      customer: o.user ? o.user.name : 'Customer',
      orderStatus: o.status,
      status: o.status,
      paymentStatus: 'Paid',
      createdAt: o.createdAt,
      date: new Date(o.createdAt).toLocaleDateString()
    }));

    const formattedInventory = inventory.map(item => ({
      id: item._id,
      _id: item._id,
      name: item.name,
      price: item.price,
      rawPrice: item.price,
      category: item.category,
      description: item.description || '',
      isVegetarian: item.isVegetarian !== undefined ? item.isVegetarian : true,
      isAvailable: item.isAvailable !== undefined ? item.isAvailable : item.inStock,
      stock: item.inStock ? 'In Stock' : 'Out of Stock',
      inStock: item.inStock,
      image: item.image || ''
    }));

    const totalEarnings = rawOrders
      .filter(o => o.status === 'Completed')
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    const activeOrdersCount = rawOrders
      .filter(o => o.status !== 'Completed' && o.status !== 'Cancelled' && o.status !== 'Declined')
      .length;

    const stats = {
      totalEarnings,
      activeOrdersCount,
      totalItemsCount: inventory.length,
      rating: vendor.rating || 4.8
    };

    res.json({
      vendor: {
        _id: vendor._id,
        id: vendor._id,
        shopName: vendor.shopName,
        category: vendor.category,
        status: vendor.status,
        licenseStatus: vendor.licenseStatus,
        isOpen: vendor.isOpen,
        mobileNumber: vendor.mobileNumber,
        address: vendor.address,
        city: vendor.city,
        state: vendor.state,
        pinCode: vendor.pinCode,
        description: vendor.description,
        location: vendor.location,
        rating: vendor.rating,
        reviewsCount: vendor.reviewsCount,
        images: vendor.images,
        features: vendor.features
      },
      inventory: formattedInventory,
      items: formattedInventory,
      orders,
      stats
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error fetching vendor dashboard' });
  }
});

// Toggle Shop Status Handler (Supports POST and PUT)
const handleToggleShopStatus = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ user: req.user._id });
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });

    vendor.isOpen = !vendor.isOpen;
    await vendor.save();

    if (req.io) {
      req.io.emit('vendorStatusChanged', {
        vendorId: vendor._id,
        isOpen: vendor.isOpen,
        shopName: vendor.shopName
      });
    }

    res.json({ success: true, isOpen: vendor.isOpen });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

router.post('/vendor/toggle-status', protect, handleToggleShopStatus);
router.put('/vendor/toggle-status', protect, handleToggleShopStatus);

// PUT /api/dashboard/vendor/profile - Update Shop Profile Details
router.put('/vendor/profile', protect, async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ user: req.user._id });
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });

    const { shopName, category, mobileNumber, description, address, city, state, pinCode, lat, lng } = req.body;

    if (shopName) vendor.shopName = shopName;
    if (category) vendor.category = category;
    if (mobileNumber) vendor.mobileNumber = mobileNumber;
    if (description !== undefined) vendor.description = description;
    if (address) vendor.address = address;
    if (city) vendor.city = city;
    if (state) vendor.state = state;
    if (pinCode) vendor.pinCode = pinCode;
    
    if (lat && lng) {
      vendor.location.lat = Number(lat);
      vendor.location.lng = Number(lng);
    }
    vendor.location.address = `${vendor.address}, ${vendor.city}, ${vendor.state} - ${vendor.pinCode}`;

    await vendor.save();

    res.json({ success: true, vendor });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add Item Handler (Supports /inventory and /items)
const handleAddInventory = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ user: req.user._id });
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });

    const { name, price, category, description, isVegetarian, isAvailable, inStock, image } = req.body;
    if (!name || price === undefined || price === null || price === '') {
      return res.status(400).json({ message: 'Item name and price are required' });
    }

    // Clean numeric price
    const numericPrice = typeof price === 'string' ? parseFloat(price.replace(/[^0-9.]/g, '')) : Number(price);

    const item = await Item.create({
      vendor: vendor._id,
      name,
      price: isNaN(numericPrice) ? 50 : numericPrice,
      category: category || vendor.category || 'Snacks',
      description: description || '',
      isVegetarian: isVegetarian !== undefined ? isVegetarian : true,
      isAvailable: isAvailable !== undefined ? isAvailable : true,
      inStock: inStock !== undefined ? inStock : (isAvailable !== undefined ? isAvailable : true),
      image: image || ''
    });
    
    if (req.io) {
      req.io.emit('inventoryUpdated', { vendorId: vendor._id, item, action: 'added' });
    }
    
    const formattedItem = {
      id: item._id,
      _id: item._id,
      name: item.name,
      price: item.price,
      rawPrice: item.price,
      category: item.category,
      description: item.description,
      isVegetarian: item.isVegetarian,
      isAvailable: item.isAvailable,
      stock: item.inStock ? 'In Stock' : 'Out of Stock',
      inStock: item.inStock,
      image: item.image || ''
    };

    res.status(201).json({
      success: true,
      item: formattedItem,
      ...formattedItem
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

router.post('/vendor/inventory', protect, handleAddInventory);
router.post('/vendor/items', protect, handleAddInventory);

// Delete Item Handler (Supports /inventory/:id and /items/:id)
const handleDeleteInventory = async (req, res) => {
  try {
    const item = await Item.findByIdAndDelete(req.params.id);
    if (item && req.io) {
      req.io.emit('inventoryUpdated', { vendorId: item.vendor, itemId: req.params.id, action: 'deleted' });
    }
    res.json({ success: true, message: 'Item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

router.delete('/vendor/inventory/:id', protect, handleDeleteInventory);
router.delete('/vendor/items/:id', protect, handleDeleteInventory);

// Update Order Status Handler (Supports POST and PUT)
const handleUpdateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true }).populate('user', 'name');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    
    if (req.io) {
      req.io.emit('orderStatusUpdated', {
        orderId: order._id,
        status: order.status,
        vendorId: order.vendor
      });
    }
    
    res.json({
      success: true,
      order: {
        ...order.toObject(),
        orderStatus: order.status
      },
      ...order.toObject()
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

router.post('/vendor/orders/:id/status', protect, handleUpdateOrderStatus);
router.put('/vendor/orders/:id/status', protect, handleUpdateOrderStatus);

// ==========================================
// 3. USER DASHBOARD ENDPOINTS
// ==========================================

// GET /api/dashboard/user - Full dynamic user orders, favorites, and live stats
router.get('/user', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    
    // Find all orders associated with this user ID or user name
    const rawOrders = await Order.find({
      $or: [
        { user: req.user._id },
        { customerName: req.user.name }
      ]
    }).populate('vendor', 'shopName category location logo isOpen images rating mobileNumber pinCode address').sort({ createdAt: -1 });

    const formattedOrders = rawOrders.map(o => ({
      id: o._id,
      _id: o._id,
      orderNumber: o._id.toString().slice(-6).toUpperCase(),
      vendorId: o.vendor?._id || o.vendor,
      vendorName: o.vendor?.shopName || 'Street Vendor',
      vendorCategory: o.vendor?.category || 'Street Food',
      vendorRating: o.vendor?.rating || 4.8,
      vendorIsOpen: o.vendor?.isOpen ?? true,
      vendorPinCode: o.vendor?.pinCode || '',
      vendorImage: o.vendor?.images?.[0] || o.vendor?.logo || 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=400',
      items: o.items || [],
      itemsSummary: (o.items || []).map(i => `${i.quantity || 1}x ${i.name}`).join(', '),
      totalAmount: o.totalAmount || 0,
      total: `₹${o.totalAmount || 0}`,
      orderStatus: o.status || 'Pending',
      status: o.status || 'Pending',
      paymentStatus: 'Paid',
      createdAt: o.createdAt,
      date: new Date(o.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }));

    // Dynamic Active and Famous Street Vendors
    const activeVendors = await Vendor.find({ status: { $ne: 'Suspended' } }).sort({ isOpen: -1, rating: -1 }).limit(6);
    
    const favoriteVendors = activeVendors.map(v => ({
      id: v._id,
      _id: v._id,
      name: v.shopName,
      shopName: v.shopName,
      category: v.category,
      rating: v.rating || 4.8,
      reviewsCount: v.reviewsCount || (v.reviews ? v.reviews.length : 0),
      isOpen: v.isOpen,
      open: v.isOpen,
      pinCode: v.pinCode || '',
      address: v.location?.address || `${v.address}, ${v.city}`,
      image: v.images?.[0] || v.logo || 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=400'
    }));

    const totalSpent = formattedOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const activeOrders = formattedOrders.filter(o => o.orderStatus !== 'Completed' && o.orderStatus !== 'Cancelled' && o.orderStatus !== 'Declined');

    const stats = {
      totalSpent,
      totalOrdersCount: formattedOrders.length,
      activeOrdersCount: activeOrders.length,
      favoriteVendorsCount: favoriteVendors.length
    };

    res.json({
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      },
      orders: formattedOrders,
      activeOrders,
      favoriteVendors,
      stats
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error fetching user dashboard' });
  }
});

module.exports = router;



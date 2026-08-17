const express = require('express');
const router = express.Router();
const Vendor = require('../models/Vendor');
const Item = require('../models/Item');
const Order = require('../models/Order');
const { protect } = require('../middleware/auth');

// Helper to compute Haversine distance in km
function calculateDistance(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

// 1. GET /api/vendors - Public search and list of active vendors
router.get('/', async (req, res) => {
  try {
    const { category, query, openOnly, minRating, lat, lng } = req.query;
    
    // Return all non-suspended vendors
    const filter = { status: { $ne: 'Suspended' } };

    if (category && category !== 'All') {
      filter.category = new RegExp(`^${category}$`, 'i');
    }

    if (openOnly === 'true') {
      filter.isOpen = true;
    }

    if (minRating) {
      filter.rating = { $gte: Number(minRating) };
    }

    if (query && query.trim()) {
      const q = query.trim();
      const matchingItems = await Item.find({ name: { $regex: q, $options: 'i' } }, 'vendor');
      const matchingVendorIds = matchingItems.map(it => it.vendor);

      filter.$or = [
        { shopName: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { city: { $regex: q, $options: 'i' } },
        { address: { $regex: q, $options: 'i' } },
        { _id: { $in: matchingVendorIds } }
      ];
    }

    const vendors = await Vendor.find(filter).sort({ isOpen: -1, rating: -1, createdAt: -1 });

    const userLat = lat ? parseFloat(lat) : null;
    const userLng = lng ? parseFloat(lng) : null;

    // Fetch real live items for each vendor directly from Item model
    let enhancedVendors = await Promise.all(
      vendors.map(async (v) => {
        const items = await Item.find({ vendor: v._id });
        
        const distKm = userLat && userLng && v.location?.lat && v.location?.lng 
          ? calculateDistance(userLat, userLng, v.location.lat, v.location.lng)
          : null;

        return {
          id: v._id,
          _id: v._id,
          name: v.shopName,
          shopName: v.shopName,
          category: v.category,
          distance: distKm !== null ? `${distKm} km` : '0.5 km',
          distanceKm: distKm !== null ? distKm : 999,
          pinCode: v.pinCode || '',
          rating: v.rating || 4.8,
          reviews: v.reviewsCount || (v.reviews ? v.reviews.length : 0),
          open: v.isOpen,
          isOpen: v.isOpen,
          address: v.location?.address || `${v.address}, ${v.city} - ${v.pinCode}`,
          city: v.city,
          state: v.state,
          coords: [v.location?.lat || 28.625, v.location?.lng || 77.215],
          image: (v.images && v.images.length > 0) ? v.images[0] : (v.logo || 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=400'),
          images: v.images || [],
          features: v.features || ['FSSAI Certified', 'UPI Accepted', 'Fresh Daily'],
          itemCount: items.length,
          items: items.map(item => ({
            id: item._id,
            _id: item._id,
            name: item.name,
            price: item.price,
            category: item.category,
            description: item.description || '',
            isVegetarian: item.isVegetarian !== undefined ? item.isVegetarian : true,
            isAvailable: item.isAvailable !== undefined ? item.isAvailable : item.inStock,
            image: item.image || ''
          }))
        };
      })
    );

    // If user coordinates are provided, sort vendors by nearest distance
    if (userLat && userLng) {
      enhancedVendors.sort((a, b) => a.distanceKm - b.distanceKm);
    }

    res.json(enhancedVendors);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error fetching vendors' });
  }
});

// 2. GET /api/vendors/:id - Public single vendor details with items & reviews
router.get('/:id', async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    const items = await Item.find({ vendor: vendor._id });

    const responseData = {
      id: vendor._id,
      _id: vendor._id,
      name: vendor.shopName,
      shopName: vendor.shopName,
      category: vendor.category,
      location: vendor.location?.address || `${vendor.address}, ${vendor.city}, ${vendor.state}`,
      address: vendor.address,
      city: vendor.city,
      state: vendor.state,
      pinCode: vendor.pinCode,
      mobileNumber: vendor.mobileNumber,
      description: vendor.description,
      open: vendor.isOpen,
      isOpen: vendor.isOpen,
      rating: vendor.rating || 4.8,
      reviews: vendor.reviewsCount || (vendor.reviews ? vendor.reviews.length : 0),
      coords: [vendor.location?.lat || 28.625, vendor.location?.lng || 77.215],
      images: vendor.images && vendor.images.length > 0 ? vendor.images : [
        'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&q=80&w=400'
      ],
      features: vendor.features && vendor.features.length > 0 ? vendor.features : ['FSSAI Certified', 'Digital Payments', 'Hygienic Preparation'],
      items: items.map(item => ({
        id: item._id,
        _id: item._id,
        name: item.name,
        price: item.price,
        category: item.category,
        description: item.description || '',
        isVegetarian: item.isVegetarian !== undefined ? item.isVegetarian : true,
        isAvailable: item.isAvailable !== undefined ? item.isAvailable : item.inStock,
        inStock: item.inStock,
        image: item.image || ''
      })),
      reviewsList: vendor.reviews || []
    };

    res.json(responseData);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error fetching vendor profile' });
  }
});

// 3. POST /api/vendors/:id/reviews - Submit customer review
router.post('/:id/reviews', async (req, res) => {
  try {
    const { userName, rating, comment } = req.body;
    
    if (!userName || !rating || !comment) {
      return res.status(400).json({ message: 'User name, rating, and comment are required.' });
    }

    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    const newReview = {
      userName,
      rating: Number(rating),
      comment,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };

    vendor.reviews.unshift(newReview);
    vendor.reviewsCount = vendor.reviews.length;
    
    // Recalculate average rating
    const totalScore = vendor.reviews.reduce((acc, r) => acc + r.rating, 0);
    vendor.rating = Number((totalScore / vendor.reviews.length).toFixed(1));

    await vendor.save();

    if (req.io) {
      req.io.emit('vendorReviewAdded', { vendorId: vendor._id, review: newReview, rating: vendor.rating });
    }

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully!',
      review: newReview,
      rating: vendor.rating,
      reviewsCount: vendor.reviewsCount
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to submit review' });
  }
});

// 4. POST /api/vendors/:id/orders - Place order with vendor (SIGN-IN REQUIRED)
router.post('/:id/orders', protect, async (req, res) => {
  try {
    const { items, totalAmount, customerPhone } = req.body;
    
    if (!items || items.length === 0 || !totalAmount) {
      return res.status(400).json({ message: 'Order must contain items and total amount.' });
    }

    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    const order = await Order.create({
      user: req.user._id,
      vendor: vendor._id,
      items: items.map(i => ({
        name: i.name,
        quantity: i.quantity || 1,
        price: i.price
      })),
      totalAmount,
      status: 'Pending'
    });

    // Notify vendor dashboard in real-time
    if (req.io) {
      req.io.emit('newOrderReceived', {
        vendorId: vendor._id,
        order: {
          id: order._id,
          _id: order._id,
          items: items.map(i => `${i.quantity || 1}x ${i.name}`).join(', '),
          total: `₹${totalAmount}`,
          customer: req.user.name || 'Customer',
          phone: customerPhone || req.user.email || 'N/A',
          status: 'Pending'
        }
      });
    }

    res.status(201).json({
      success: true,
      message: 'Order placed successfully! The vendor has been notified.',
      order
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to place order' });
  }
});

module.exports = router;

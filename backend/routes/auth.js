const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Vendor = require('../models/Vendor');
const { protect } = require('../middleware/auth');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'secret', { expiresIn: '365d' });
};

// Seed Helper for coordinates based on city/pincode or defaults
const getRandomCoords = () => {
  // Delhi NCR base coords with realistic nearby offsets
  const baseLat = 28.625 + (Math.random() - 0.5) * 0.04;
  const baseLng = 77.215 + (Math.random() - 0.5) * 0.04;
  return {
    lat: Number(baseLat.toFixed(5)),
    lng: Number(baseLng.toFixed(5))
  };
};

const getDefaultImages = (category) => {
  const cat = (category || '').toLowerCase();
  if (cat.includes('food') || cat.includes('momo')) {
    return [
      "https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=400"
    ];
  } else if (cat.includes('snack') || cat.includes('chaat')) {
    return [
      "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&q=80&w=400"
    ];
  } else if (cat.includes('tea') || cat.includes('coffee') || cat.includes('chai')) {
    return [
      "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&q=80&w=400"
    ];
  } else {
    return [
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&q=80&w=400"
    ];
  }
};

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    // Server-side validations
    if (!email || !password || !name || !role) {
      return res.status(400).json({ message: 'Please fill in all required fields' });
    }

    const userExists = await User.findOne({ email, role });
    if (userExists) {
      return res.status(400).json({ message: 'An account with this email and role already exists.' });
    }
    
    let user;
    try {
      user = await User.create({ name, email, password, role });
    } catch (err) {
      if (err.code === 11000) {
        return res.status(400).json({ message: 'An account with this email already exists.' });
      }
      throw err;
    }
    
    // Create vendor profile if role is vendor
    let vendorDoc = null;
    if (role === 'vendor') {
      try {
        const {
          shopName,
          mobileNumber,
          category,
          address,
          city,
          state,
          pinCode,
          logo,
          description
        } = req.body;

        const coords = getRandomCoords();
        const formattedAddress = `${address || ''}, ${city || ''}, ${state || ''} - ${pinCode || ''}`.replace(/^,\s*|,\s*$/, '').trim() || 'N/A';

        vendorDoc = await Vendor.create({
          user: user._id,
          shopName: shopName || `${name}'s Stall`,
          category: category || 'Food',
          status: 'Pending', // Requires Admin Verification!
          licenseStatus: 'Pending',
          isOpen: false,
          mobileNumber: mobileNumber || '9876543210',
          address: address || '',
          city: city || '',
          state: state || '',
          pinCode: pinCode || '',
          logo: logo || '',
          description: description || 'Local authentic street food stall.',
          location: {
            lat: coords.lat,
            lng: coords.lng,
            address: formattedAddress
          },
          images: getDefaultImages(category),
          features: ['FSSAI Application Submitted', 'Digital Payments (UPI)', 'Daily Fresh Ingredients']
        });

        // Broadcast real-time event to Admin Dashboard
        if (req.io) {
          req.io.emit('newVendorRegistration', {
            vendor: vendorDoc,
            user: { _id: user._id, name: user.name, email: user.email }
          });
        }
      } catch (vendorError) {
        // Rollback User creation if Vendor profile creation fails
        await User.findByIdAndDelete(user._id);
        throw vendorError;
      }
    }

    // If Vendor: inform them of Pending Verification state
    if (role === 'vendor') {
      return res.status(201).json({
        success: true,
        isPending: true,
        message: 'Vendor registration submitted successfully! Your application is currently pending Admin verification before you can log in.',
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    }

    // If Regular User or Admin: return token directly
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
      message: 'Account created successfully!'
    });
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Registration error:', error);
    }
    res.status(400).json({ message: error.message || 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    const user = await User.findOne({ email, role });
    
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Role-specific checks for Vendors
    if (user.role === 'vendor') {
      const vendor = await Vendor.findOne({ user: user._id });
      
      if (!vendor) {
        return res.status(404).json({ message: 'Vendor profile not found for this account.' });
      }

      if (vendor.status === 'Pending') {
        return res.status(403).json({
          status: 'Pending',
          message: 'Your vendor registration is currently under review by the Administrator. You will be able to log in once your application is verified and approved.'
        });
      }

      if (vendor.status === 'Suspended') {
        return res.status(403).json({
          status: 'Suspended',
          message: 'Your vendor account is suspended. Please contact administrator support.'
        });
      }

      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
        vendor: {
          _id: vendor._id,
          shopName: vendor.shopName,
          category: vendor.category,
          isOpen: vendor.isOpen,
          status: vendor.status
        }
      });
    }

    // Admin & Regular User Login
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Internal server error during login' });
  }
});

router.get('/me', protect, async (req, res) => {
  try {
    if (req.user.role === 'vendor') {
      const vendor = await Vendor.findOne({ user: req.user._id });
      return res.json({
        ...req.user.toObject(),
        vendor
      });
    }
    res.json(req.user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;


const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();
const Vendor = require('./models/Vendor');
const Item = require('./models/Item');

const vendorPresets = [
  {
    shopName: "Raju's Chaat & Snacks",
    category: 'Snacks',
    description: 'Authentic North Indian crispy chaat, tangy pani puri, and hot samosas served fresh with homemade chutneys.',
    address: 'Sector 14 Market, near the metro station',
    city: 'New Delhi',
    state: 'Delhi',
    coords: { lat: 28.625, lng: 77.215 },
    images: [
      'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&q=80&w=400'
    ],
    features: ['FSSAI Certified', 'Digital Payments', 'Hygienic Preparation', 'Seating Available'],
    items: [
      { name: 'Special Dahi Papdi Chaat', price: 60, category: 'Chaat', inStock: true },
      { name: 'Crispy Pani Puri (6 Pcs)', price: 40, category: 'Chaat', inStock: true },
      { name: 'Aloo Tikki Burger', price: 50, category: 'Fast Food', inStock: true },
      { name: 'Samosa with Chole (2 Pcs)', price: 45, category: 'Snacks', inStock: true }
    ]
  },
  {
    shopName: 'Fresh Greens & Organic Veggies',
    category: 'Vegetables',
    description: 'Farm-fresh daily harvest vegetables, organic leafy greens, and exotic farm produce at fair market rates.',
    address: 'Block C, Sector 18, opposite Public Library',
    city: 'Noida',
    state: 'Uttar Pradesh',
    coords: { lat: 28.615, lng: 77.208 },
    images: [
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1597362925123-77861d3fbac7?auto=format&fit=crop&q=80&w=400'
    ],
    features: ['Organic Certified', 'Eco-friendly Packaging', 'Daily Fresh Stocks', 'UPI Accepted'],
    items: [
      { name: 'Farm Fresh Spinach (Palak) - 500g', price: 30, category: 'Leafy Greens', inStock: true },
      { name: 'Organic Red Tomatoes (1 kg)', price: 40, category: 'Vegetables', inStock: true },
      { name: 'Crisp English Cucumbers (500g)', price: 35, category: 'Vegetables', inStock: true },
      { name: 'Fresh Coriander & Mint Bunch', price: 15, category: 'Herbs', inStock: true }
    ]
  },
  {
    shopName: 'Bombay Cutting Chai & Maska',
    category: 'Tea & Coffee',
    description: 'Famous ginger-cardamom brewed cutting chai, warm toasted bun maska, and hot filter coffee.',
    address: 'Lane 3, near Central Business Tower',
    city: 'Mumbai',
    state: 'Maharashtra',
    coords: { lat: 28.629, lng: 77.225 },
    images: [
      'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&q=80&w=400'
    ],
    features: ['Traditional Clay Cups', 'Signature Masala', 'Fresh Dairy Milk', 'Quick Service'],
    items: [
      { name: 'Special Masala Cutting Chai', price: 20, category: 'Beverages', inStock: true },
      { name: 'Warm Bun Maska', price: 35, category: 'Bakery', inStock: true },
      { name: 'South Indian Filter Coffee', price: 30, category: 'Beverages', inStock: true },
      { name: 'Poha with Sev & Peanuts', price: 40, category: 'Breakfast', inStock: true }
    ]
  },
  {
    shopName: 'Delhi Delights Handcrafted Momos',
    category: 'Food',
    description: 'Steaming hot handmade Tibetan momos, fiery red garlic chutney, and crispy fried spring rolls.',
    address: 'Main Food Street, opposite PVR Cinemas',
    city: 'New Delhi',
    state: 'Delhi',
    coords: { lat: 28.610, lng: 77.230 },
    images: [
      'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&q=80&w=400'
    ],
    features: ['Handcrafted Momos', 'Spicy Garlic Chutney', 'Digital Payments', 'Steamed & Fried'],
    items: [
      { name: 'Steamed Veg Momos (8 Pcs)', price: 70, category: 'Momos', inStock: true },
      { name: 'Paneer Cheese Momos (8 Pcs)', price: 90, category: 'Momos', inStock: true },
      { name: 'Kurkure Crispy Fried Momos', price: 100, category: 'Momos', inStock: true },
      { name: 'Spicy Garlic Chilli Dip (Extra)', price: 10, category: 'Add-ons', inStock: true }
    ]
  }
];

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/vendorconnect').then(async () => {
  const vendors = await Vendor.find({});
  for (let i = 0; i < vendors.length; i++) {
    const v = vendors[i];
    const preset = vendorPresets[i % vendorPresets.length];
    v.shopName = preset.shopName;
    v.category = preset.category;
    v.description = preset.description;
    v.address = preset.address;
    v.city = preset.city;
    v.state = preset.state;
    v.status = 'Active';
    v.licenseStatus = 'Approved';
    v.isOpen = true;
    v.location = {
      type: 'Point',
      coordinates: [preset.coords.lng, preset.coords.lat],
      address: preset.address,
      lat: preset.coords.lat,
      lng: preset.coords.lng
    };
    v.images = preset.images;
    v.features = preset.features;
    v.rating = 4.8;
    v.reviews = [
      { userName: 'Aman K.', rating: 5, comment: 'Amazing taste and super clean preparation!', date: 'May 10, 2026' },
      { userName: 'Priya S.', rating: 5, comment: 'Best stall in the locality. Always fresh!', date: 'May 14, 2026' }
    ];
    v.reviewsCount = 2;
    await v.save();

    await Item.deleteMany({ vendor: v._id });
    for (const it of preset.items) {
      await Item.create({
        vendor: v._id,
        name: it.name,
        price: it.price,
        category: it.category,
        inStock: it.inStock
      });
    }
  }

  console.log('Successfully enriched MongoDB with real dishes, photos, and ratings!');
  process.exit(0);
});

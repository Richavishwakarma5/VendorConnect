const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const authRoutes = require("./routes/auth");
const dashboardRoutes = require("./routes/dashboard");
const vendorsRoutes = require("./routes/vendors");
const User = require("./models/User");
const Vendor = require("./models/Vendor");
const Item = require("./models/Item");

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // In production, restrict to frontend URL
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true,
  },
  transports: ["polling", "websocket"],
  pingTimeout: 60000,
  pingInterval: 25000,
});

// Attach socket.io to the req object so routes can broadcast events
app.use((req, res, next) => {
  req.io = io;
  next();
});

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
    preflightContinue: false,
    optionsSuccessStatus: 204,
  }),
);
app.options(/.*/, cors());

io.on("connection", (socket) => {
  console.log("New client connected:", socket.id);

  // Clients can join a room specific to their user ID or role
  socket.on("join", (room) => {
    socket.join(room);
    console.log(`Socket ${socket.id} joined room ${room}`);
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/vendors", vendorsRoutes);

// Fallback JSON 404 handler for API routes
app.use("/api", (req, res) => {
  res.status(404).json({ message: `API route not found: ${req.method} ${req.originalUrl}` });
});

// Global error handler returning clean JSON
app.use((err, req, res, next) => {
  console.error("API Error:", err);
  res.status(err.status || 500).json({
    message: err.message || "Internal server error",
  });
});

app.get("/", (req, res) => {
  res.send("API is running...");
});

// Auto-seed initial admin and baseline dynamic data if database is clean
async function seedInitialDatabase() {
  try {
    // 1. Ensure Default Admin exists
    const adminExists = await User.findOne({ email: "admin@vendorconnect.com", role: "admin" });
    if (!adminExists) {
      await User.create({
        name: "Platform Admin",
        email: "admin@vendorconnect.com",
        password: "Admin@12345",
        role: "admin",
      });
      console.log("-> Default Admin seeded: admin@vendorconnect.com / Admin@12345");
    }

    // 2. If no vendors exist, seed initial active vendors with real MongoDB items
    const vendorCount = await Vendor.countDocuments();
    if (vendorCount === 0) {
      console.log("-> Seeding initial vendors and items into MongoDB...");

      const sampleVendorsData = [
        {
          user: { name: "Raju Sharma", email: "raju@chaat.com", password: "Vendor@12345", role: "vendor" },
          vendor: {
            shopName: "Raju's Chaat Corner",
            category: "Snacks",
            status: "Active",
            licenseStatus: "Approved",
            isOpen: true,
            mobileNumber: "9812345670",
            address: "Sector 14 Market, near the metro station",
            city: "New Delhi",
            state: "Delhi",
            pinCode: "110001",
            description: "Famous authentic North Indian chaat, crispy papdi chaat, and hygienic spiced water golgappe.",
            location: { lat: 28.625, lng: 77.215, address: "Sector 14 Market, New Delhi - 110001" },
            rating: 4.8,
            reviewsCount: 124,
            images: [
              "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=800",
              "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&q=80&w=400",
            ],
            features: ["FSSAI Certified", "Digital Payments", "Hygienic Preparation", "Seating Available"],
            reviews: [
              { userName: "Aman K.", rating: 5, comment: "Best papdi chaat in the area. Very hygienic and fresh curd!" },
              { userName: "Priya S.", rating: 4, comment: "Good taste, usually crowded in the evenings so arrive early." },
            ],
          },
          items: [
            { name: "Special Papdi Chaat", price: 60, category: "Snacks", inStock: true },
            { name: "Crispy Dahi Bhalla", price: 70, category: "Snacks", inStock: true },
            { name: "Spiced Pani Puri (6 Pcs)", price: 40, category: "Snacks", inStock: true },
            { name: "Sev Puri Special", price: 50, category: "Snacks", inStock: true },
          ],
        },
        {
          user: { name: "Sunil Kumar", email: "sunil@freshgreens.com", password: "Vendor@12345", role: "vendor" },
          vendor: {
            shopName: "Fresh Greens Daily",
            category: "Vegetables",
            status: "Active",
            licenseStatus: "Approved",
            isOpen: true,
            mobileNumber: "9823456781",
            address: "Block C, Sector 18, opposite public library",
            city: "Noida",
            state: "Uttar Pradesh",
            pinCode: "201301",
            description: "Farm-fresh organic daily vegetables, leafy greens, and seasonal fruits direct from local farmers.",
            location: { lat: 28.615, lng: 77.208, address: "Block C, Sector 18, Noida - 201301" },
            rating: 4.5,
            reviewsCount: 89,
            images: [
              "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800",
              "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&q=80&w=400",
            ],
            features: ["Organic Certified", "Eco-friendly Packaging", "Daily Fresh Stocks", "UPI Accepted"],
            reviews: [
              { userName: "Meera R.", rating: 5, comment: "Vegetables are super fresh compared to supermarket chains." },
            ],
          },
          items: [
            { name: "Farm Fresh Spinach (500g)", price: 30, category: "Vegetables", inStock: true },
            { name: "Organic Tomatoes (1kg)", price: 45, category: "Vegetables", inStock: true },
            { name: "Fresh Coriander & Mint Bunch", price: 20, category: "Vegetables", inStock: true },
            { name: "Baby Potatoes (1kg)", price: 35, category: "Vegetables", inStock: true },
          ],
        },
        {
          user: { name: "Ramesh Patil", email: "ramesh@bombaychai.com", password: "Vendor@12345", role: "vendor" },
          vendor: {
            shopName: "Bombay Cutting Chai",
            category: "Tea & Coffee",
            status: "Active",
            licenseStatus: "Approved",
            isOpen: true,
            mobileNumber: "9834567892",
            address: "Lane 3, near Central Business Tower",
            city: "Delhi",
            state: "Delhi",
            pinCode: "110002",
            description: "Authentic ginger-cardamom cutting chai brewed in traditional copper kettle with crisp bun maska.",
            location: { lat: 28.629, lng: 77.225, address: "Lane 3, Central Business Tower, Delhi - 110002" },
            rating: 4.9,
            reviewsCount: 342,
            images: [
              "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=800",
              "https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&q=80&w=400",
            ],
            features: ["Traditional Brewing", "Eco-friendly Clay Cups", "Famous Special Masala", "UPI Accepted"],
            reviews: [
              { userName: "Dev N.", rating: 5, comment: "Unbeatable cutting chai after a long workday!" },
            ],
          },
          items: [
            { name: "Special Adrak Elaichi Chai (Kulhad)", price: 20, category: "Tea & Coffee", inStock: true },
            { name: "Fresh Bun Maska", price: 35, category: "Snacks", inStock: true },
            { name: "South Indian Filter Coffee", price: 30, category: "Tea & Coffee", inStock: true },
            { name: "Crispy Samosa (2 Pcs)", price: 30, category: "Snacks", inStock: true },
          ],
        },
        {
          user: { name: "Tenzin Dorjee", email: "tenzin@momosstop.com", password: "Vendor@12345", role: "vendor" },
          vendor: {
            shopName: "Momos Stop",
            category: "Food",
            status: "Active",
            licenseStatus: "Approved",
            isOpen: true,
            mobileNumber: "9845678903",
            address: "Main Food Street, opposite PVR Cinemas",
            city: "New Delhi",
            state: "Delhi",
            pinCode: "110017",
            description: "Authentic steamed, fried, and tandoori dumplings served with fiery garlic chili sauce.",
            location: { lat: 28.610, lng: 77.230, address: "Main Food Street, New Delhi - 110017" },
            rating: 4.6,
            reviewsCount: 210,
            images: [
              "https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&q=80&w=800",
              "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=400",
            ],
            features: ["Handcrafted Momos", "Spicy Garlic Chutney", "Digital Payments", "Steamed & Fried Options"],
            reviews: [
              { userName: "Kavya T.", rating: 5, comment: "Juiciest paneer and veg momos in town!" },
            ],
          },
          items: [
            { name: "Steamed Veg Momos (8 Pcs)", price: 70, category: "Food", inStock: true },
            { name: "Paneer Kurkure Momos (6 Pcs)", price: 90, category: "Food", inStock: true },
            { name: "Tandoori Gravy Momos", price: 110, category: "Food", inStock: true },
            { name: "Spicy Garlic Thukpa", price: 80, category: "Food", inStock: true },
          ],
        },
      ];

      for (const sample of sampleVendorsData) {
        const u = await User.create(sample.user);
        const v = await Vendor.create({ ...sample.vendor, user: u._id });
        for (const it of sample.items) {
          await Item.create({ ...it, vendor: v._id });
        }
      }
      console.log("-> Seeding complete!");
    }
  } catch (seedErr) {
    console.error("Seeding error:", seedErr);
  }
}

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/vendorconnect")
  .then(async () => {
    console.log("MongoDB connected");
    await seedInitialDatabase();
    server.listen(PORT, "0.0.0.0", () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("Database connection failed", err);
    process.exit(1);
  });


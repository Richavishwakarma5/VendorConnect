const mongoose = require("mongoose");
const Vendor = require("./models/Vendor");
const User = require("./models/User");

async function check() {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/vendorconnect");
    console.log("Connected to MongoDB");
    const count = await Vendor.countDocuments();
    console.log("Total vendors:", count);
    const vendors = await Vendor.find();
    console.log("Vendors:", JSON.stringify(vendors, null, 2));
    const users = await User.find();
    console.log("Users:", JSON.stringify(users, null, 2));
    await mongoose.disconnect();
  } catch (err) {
    console.error(err);
  }
}

check();

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { Admin } from "../src/lib/models/Admin.js";// 👈 apna correct path lagana

// ===== CONFIG =====
const MONGO_URI = "mongodb://localhost:27017/ecomerce";

// ===== ADMIN DATA =====
const ADMIN_USERNAME = "Webmash";
const ADMIN_PASSWORD = "Mash@786";

async function createAdmin() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB Connected");

    // check existing admin
    const existing = await Admin.findOne({ username: ADMIN_USERNAME });

    if (existing) {
      console.log("⚠️ Admin already exists");
      process.exit();
    }

    // hash password
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

    // create admin (NOTE: hashedPassword field use ho raha hai)
    await Admin.create({
      username: ADMIN_USERNAME,
      hashedPassword: hashedPassword,
    });

    console.log("🎉 Admin created successfully!");
    process.exit();
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
}

createAdmin();
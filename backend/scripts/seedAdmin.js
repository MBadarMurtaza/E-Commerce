import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";

dotenv.config({
  path: new URL("../.env", import.meta.url),
});
console.log("MongoDB URL loaded:", !!process.env.MONGO_URL);
async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    if (!process.env.ADMIN_PASSWORD) throw new Error("Set ADMIN_PASSWORD in .env");
    const existing = await Admin.findOne({ email: "admin@shop.pk" });

    if (!existing) {
      const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
      await Admin.create({
        name: "Store Admin",
        email: "admin@shop.pk",
        password: hashedPassword,
        role: "admin",
      });
      console.log("✅ Admin created: admin@shop.pk");
    } else {
      console.log("ℹ️ Admin already exists.");
    }
  } catch (err) {
    console.error("❌ Seed error:", err.message);
  } finally {
    await mongoose.disconnect();
  }
}
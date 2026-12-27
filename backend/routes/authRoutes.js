import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Users from "../models/User.js";
import Admin from "../models/Admin.js";
import { fetchUser, verifyAdmin } from "../middleware/auth.js";

const router = express.Router();

// Customer Signup (saves city/location + issues JWT)
router.post("/signup", async (req, res) => {
  try {
    const existing = await Users.findOne({ email: req.body.email?.toLowerCase() });
    if (existing) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    const cart = {};
    for (let i = 0; i < 300; i++) cart[i] = 0;

    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    const user = await Users.create({
      name: req.body.name,
      email: req.body.email.toLowerCase(),
      password: hashedPassword,
      role: "customer",
      city: req.body.city || "Lahore",
      cartData: cart,
    });

    const token = jwt.sign(
      { user: { id: user.id, role: "customer", email: user.email } },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.json({
      success: true,
      token,
      role: "customer",
      name: user.name,
      city: user.city,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Customer Login (issues JWT)
router.post("/login", async (req, res) => {
  try {
    const user = await Users.findOne({ email: req.body.email?.toLowerCase() });
    if (!user) {
      return res.status(400).json({ success: false, message: "User does not exist" });
    }

    const isMatch = await bcrypt.compare(req.body.password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Incorrect password" });
    }

    const token = jwt.sign(
      { user: { id: user.id, role: user.role || "customer", email: user.email } },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.json({
      success: true,
      token,
      role: user.role || "customer",
      name: user.name,
      city: user.city,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin Signup (Protected by verifyAdmin)
router.post("/admin/signup", verifyAdmin, async (req, res) => {
  try {
    const existing = await Admin.findOne({ email: req.body.email?.toLowerCase() });
    if (existing) {
      return res.status(400).json({ success: false, message: "Admin already exists" });
    }

    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    const admin = await Admin.create({
      name: req.body.name || "Admin",
      email: req.body.email.toLowerCase(),
      password: hashedPassword,
      role: "admin",
    });

    const token = jwt.sign(
      { user: { id: admin.id, role: "admin", email: admin.email } },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.status(201).json({
      success: true,
      token,
      role: "admin",
      name: admin.name,
      email: admin.email,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin Login (Separate Collection, issues JWT)
router.post("/admin/login", async (req, res) => {
  try {
    const admin = await Admin.findOne({ email: req.body.email?.toLowerCase() });
    if (!admin) {
      return res.status(401).json({ success: false, message: "Invalid admin email" });
    }

    const isMatch = await bcrypt.compare(req.body.password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Incorrect admin password" });
    }

    const token = jwt.sign(
      { user: { id: admin.id, role: "admin", email: admin.email } },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.json({ success: true, token, role: "admin", name: admin.name });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Cart Routes (JWT protected via fetchUser)
router.post("/addtocart", fetchUser, async (req, res) => {
  try {
    const userData = await Users.findById(req.user.id);
    if (!userData) {
      return res.status(404).json({
        success: false,
        message: "Customer account not found. Please log out and log in as a customer.",
      });
    }

    const itemId = req.body.productId ?? req.body.itemId;
    if (itemId === undefined || itemId === null) {
      return res.status(400).json({ success: false, message: "Missing productId" });
    }

    const cart = { ...(userData.cartData || {}) };
    cart[itemId] = (cart[itemId] || 0) + 1;
    await Users.findByIdAndUpdate(req.user.id, { cartData: cart });
    res.json({ success: true, cartData: cart });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/removefromcart", fetchUser, async (req, res) => {
  try {
    const userData = await Users.findById(req.user.id);
    if (!userData) {
      return res.status(404).json({
        success: false,
        message: "Customer account not found. Please log out and log in as a customer.",
      });
    }

    const id = req.body.itemId ?? req.body.productId;
    const cart = { ...(userData.cartData || {}) };
    cart[id] = cart[id] > 1 ? cart[id] - 1 : 0;
    await Users.findByIdAndUpdate(req.user.id, { cartData: cart });
    res.json({ success: true, cartData: cart });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/deletefromcart", fetchUser, async (req, res) => {
  try {
    const userData = await Users.findById(req.user.id);
    if (!userData) {
      return res.status(404).json({
        success: false,
        message: "Customer account not found. Please log out and log in as a customer.",
      });
    }

    const id = req.body.itemId ?? req.body.productId;
    const cart = { ...(userData.cartData || {}) };
    cart[id] = 0;
    await Users.findByIdAndUpdate(req.user.id, { cartData: cart });
    res.json({ success: true, cartData: cart });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/getcart", fetchUser, async (req, res) => {
  try {
    const userData = await Users.findById(req.user.id);
    if (!userData) {
      return res.status(404).json({
        success: false,
        message: "Customer account not found. Please log out and log in as a customer.",
      });
    }

    res.json({ success: true, cartData: userData.cartData || {} });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;

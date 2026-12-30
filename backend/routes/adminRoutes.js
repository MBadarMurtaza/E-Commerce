import express from "express";
import Order from "../models/Order.js";
import Users from "../models/User.js";
import Payment from "../models/Payment.js";
import Category from "../models/Category.js";
import { verifyAdmin } from "../middleware/auth.js";

const router = express.Router();

// ==================== ORDERS ====================

// GET all orders (with customer name, email, and city populated)
router.get("/orders", verifyAdmin, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("userId", "name email city")
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// UPDATE order status
router.put("/orders/:id/status", verifyAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["pending", "paid", "shipped", "delivered", "cancelled"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status value" });
    }

    // Cancelling returns stock. A cancelled order cannot be reopened.
    const updated =
      status === "cancelled"
        ? await Order.cancelAndRestock({ _id: req.params.id }, ["pending", "paid", "shipped"])
        : await Order.findOneAndUpdate(
            { _id: req.params.id, status: { $ne: "cancelled" } },
            { status },
            { new: true }
          );
    if (!updated) {
      return res.status(409).json({ success: false, message: "Cancelled or delivered orders cannot be changed this way" });
    }

    // Keep the payment in step with the order
    if (status === "paid") {
      await Payment.updateOne({ orderId: updated._id, status: "pending" }, { status: "completed" });
    } else if (status === "pending") {
      await Payment.updateOne({ orderId: updated._id, status: "completed" }, { status: "pending" });
    }

    res.json({ success: true, order: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE all orders
router.delete("/orders", verifyAdmin, async (req, res) => {
  try {
    await Order.deleteMany({});
    res.json({ success: true, message: "All orders deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==================== CUSTOMERS ====================

// GET all customers (exclude password hash and cartData)
router.get("/customers", verifyAdmin, async (req, res) => {
  try {
    const customers = await Users.find()
      .select("-password -cartData")
      .sort({ createdAt: -1 });
    res.json({ success: true, customers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE a customer
router.delete("/customers/:id", verifyAdmin, async (req, res) => {
  try {
    const deleted = await Users.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Customer not found" });
    }
    res.json({ success: true, message: "Customer deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==================== PAYMENTS ====================

// GET all payments (with linked order details)
router.get("/payments", verifyAdmin, async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate({
        path: "orderId",
        select: "totalAmount status userId createdAt",
        populate: { path: "userId", select: "name email" },
      });
    // Newest order first (payments have no createdAt field of their own)
    const time = (p) => new Date(p.orderId?.createdAt || p.paidAt).getTime();
    payments.sort((a, b) => time(b) - time(a));
    res.json({ success: true, payments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// UPDATE payment status
router.put("/payments/:id/status", verifyAdmin, async (req, res) => {
  try {
    // "paid" from the front end is stored as "completed"
    const status = req.body.status === "paid" ? "completed" : req.body.status;
    const allowed = ["pending", "completed", "failed", "refunded"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid payment status" });
    }
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ success: false, message: "Payment not found" });
    }
    const orderId = payment.orderId;

    // Keep the order in step with its payment
    if (status === "failed" || status === "refunded") {
      await Order.cancelAndRestock({ _id: orderId }, ["pending", "paid", "shipped", "delivered"]);
    } else {
      if (await Order.exists({ _id: orderId, status: "cancelled" })) {
        return res.status(409).json({ success: false, message: "This order is cancelled and cannot be reopened." });
      }
      // Shipped and delivered orders are never moved backwards
      const [from, to] = status === "completed" ? ["pending", "paid"] : ["paid", "pending"];
      await Order.updateOne({ _id: orderId, status: from }, { status: to });
    }

    const updated = await Payment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ success: false, message: "Payment not found" });
    }
    res.json({ success: true, payment: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==================== CATEGORIES ====================

// GET all categories
router.get("/categories", verifyAdmin, async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json({ success: true, categories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// CREATE a new category
router.post("/categories", verifyAdmin, async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: "Category name is required" });
    }
    const slug = name.trim().toLowerCase().replace(/\s+/g, "-");
    const existing = await Category.findOne({ $or: [{ name: name.trim() }, { slug }] });
    if (existing) {
      return res.status(400).json({ success: false, message: "Category already exists" });
    }
    const category = await Category.create({
      name: name.trim(),
      slug,
      description: description?.trim() || "",
    });
    res.status(201).json({ success: true, category });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE a category
router.delete("/categories/:id", verifyAdmin, async (req, res) => {
  try {
    const result = await Category.deleteWithProducts(req.params.id);
    if (!result) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }
    res.json({
      success: true,
      message: "Category deleted",
      deletedProducts: result.deletedProducts,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
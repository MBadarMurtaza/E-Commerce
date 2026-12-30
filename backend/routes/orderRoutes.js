import express from "express";
import mongoose from "mongoose";
import Payment from "../models/Payment.js";
import Order from "../models/Order.js";
import Users from "../models/User.js";
import Product from "../models/Product.js";
import { verifyAdmin, fetchUser } from "../middleware/auth.js";

const router = express.Router();

// POST create a new order (checkout inside a multi-document transaction)
router.post("/", fetchUser, async (req, res) => {
  const { items, paymentMethod } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: "Your cart is empty." });
  }
  const badQty = items.some((i) => {
    const q = Number(i.qty ?? 1);
    return !Number.isInteger(q) || q < 1;
  });
  if (badQty) {
    return res.status(400).json({ success: false, message: "Quantity must be a whole number of 1 or more." });
  }

  const delivery = {
    phone: String(req.body.delivery?.phone || "").trim(),
    address: String(req.body.delivery?.address || "").trim(),
    city: String(req.body.delivery?.city || "").trim(),
  };
  if (!/^\+?[0-9\s-]{10,15}$/.test(delivery.phone) || delivery.address.length < 10 || !delivery.city) {
    return res.status(400).json({ success: false, message: "Enter a valid phone number, full address and city." });
  }

  const method = ["card", "cod", "bank_transfer"].includes(paymentMethod) ? paymentMethod : "card";
  const userId = req.user?.id;
  const session = await mongoose.startSession();

  try {
    let order;
    // Everything inside commits together, or nothing is saved
    await session.withTransaction(async () => {
      const orderItems = [];
      let totalAmount = 0;

      for (const item of items) {
        const productId = Number(item.productId);
        const qty = Number(item.qty ?? 1);

        // Check and reduce stock in one atomic step (prevents overselling)
        const product = await Product.findOneAndUpdate(
          { id: productId, available: { $ne: false }, stockQty: { $gte: qty } },
          { $inc: { stockQty: -qty } },
          { new: true, session }
        );
        if (!product) {
          const error = new Error(`Product ${item.productId} is unavailable or does not have enough stock.`);
          error.status = 409;
          throw error;
        }

        totalAmount += product.new_price * qty;
        orderItems.push({
          productId: product.id,
          name: product.name,
          unitPrice: product.new_price,
          qty,
          category: product.category,
        });
      }

      [order] = await Order.create(
        [{ userId, items: orderItems, delivery, totalAmount, status: method === "cod" ? "pending" : "paid" }],
        { session }
      );

      // Demo payment: no real gateway is connected
      await Payment.create(
        [{ orderId: order._id, userId, method, amount: totalAmount, status: method === "cod" ? "pending" : "completed" }],
        { session }
      );

      const emptyCart = {};
      for (let i = 0; i < 300; i++) emptyCart[i] = 0;
      await Users.findByIdAndUpdate(userId, { cartData: emptyCart }, { session });
    });

    res.status(201).json({ success: true, order });
  } catch (err) {
    console.error("Order creation error:", err);
    res.status(err.status || 500).json({ success: false, message: err.message });
  } finally {
    await session.endSession();
  }
});

// GET the logged-in customer's own orders
router.get("/my", fetchUser, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 });
    const [payments, user] = await Promise.all([
      Payment.find({ userId: req.user.id }),
      Users.findById(req.user.id).select("name city"),
    ]);
    const paymentOf = new Map(payments.map((p) => [String(p.orderId), p]));

    res.json({
      success: true,
      customer: { name: user?.name, city: user?.city },
      orders: orders.map((order) => {
        const payment = paymentOf.get(String(order._id));
        return {
          ...order.toObject(),
          payment: payment ? { method: payment.method, status: payment.status } : null,
        };
      }),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Customer cancels their own order before it is shipped
router.put("/my/:id/cancel", fetchUser, async (req, res) => {
  try {
    const order = await Order.cancelAndRestock(
      { _id: req.params.id, userId: req.user.id },
      ["pending", "paid"]
    );
    if (!order) {
      return res.status(409).json({ success: false, message: "This order can no longer be cancelled." });
    }
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET all orders (with customer name & email populated)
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
      return res
        .status(400)
        .json({ success: false, message: "Invalid status value" });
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
      return res
        .status(409)
        .json({ success: false, message: "Cancelled or delivered orders cannot be changed this way" });
    }

    res.json({ success: true, order: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET all customers (exclude password hash)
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
      return res
        .status(404)
        .json({ success: false, message: "Customer not found" });
    }
    res.json({ success: true, message: "Customer deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
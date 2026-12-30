import express from "express";
import Order from "../models/Order.js";
import Category from "../models/Category.js";
import PriceAudit from "../models/PriceAudit.js";
import { verifyAdmin } from "../middleware/auth.js";

const router = express.Router();

router.get("/monthly-sales", verifyAdmin, async (req, res) => {
  const data = await Order.aggregate([
    { $match: { status: { $ne: "cancelled" } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
        totalRevenue: { $sum: "$totalAmount" },
        orderCount: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);
  res.json(data);
});

router.get("/top-products", verifyAdmin, async (req, res) => {
  const data = await Order.aggregate([
    { $match: { status: { $ne: "cancelled" } } },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.productId",
        name: { $first: "$items.name" },
        totalQtySold: { $sum: "$items.qty" },
        revenue: { $sum: { $multiply: ["$items.unitPrice", "$items.qty"] } },
      },
    },
    { $sort: { revenue: -1 } },
    { $limit: 8 },
  ]);
  res.json(data);
});

router.get("/category-revenue", verifyAdmin, async (req, res) => {
  const data = await Order.aggregate([
    { $match: { status: { $ne: "cancelled" } } },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.category",
        revenue: { $sum: { $multiply: ["$items.unitPrice", "$items.qty"] } },
        unitsSold: { $sum: "$items.qty" },
      },
    },
    { $sort: { revenue: -1 } },
  ]);

  // Add categories that have no sales yet
  const sold = new Set(data.map((c) => String(c._id).toLowerCase()));
  for (const { name } of await Category.find()) {
    const key = name.toLowerCase();
    if (!sold.has(key)) {
      sold.add(key);
      data.push({ _id: key, revenue: 0, unitsSold: 0 });
    }
  }
  res.json(data);
});

router.get("/top-customers", verifyAdmin, async (req, res) => {
  try {
    const data = await Order.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $group: { _id: "$userId", totalSpent: { $sum: "$totalAmount" }, orderCount: { $sum: 1 } } },
      { $sort: { totalSpent: -1 } },
      { $limit: 10 },
      { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "customer" } },
      { $unwind: "$customer" },
      { $project: { _id: 0, name: "$customer.name", city: "$customer.city", totalSpent: 1, orderCount: 1 } },
    ]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/price-audits", verifyAdmin, async (req, res) => {
  res.json(await PriceAudit.find({}).sort({ changedAt: -1 }).limit(50));
});

export default router;
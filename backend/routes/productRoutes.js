import express from "express";
import Product from "../models/Product.js";
import PriceAudit from "../models/PriceAudit.js";
import { verifyAdmin } from "../middleware/auth.js";

const router = express.Router();

router.get("/allproducts", async (req, res) => {
  try {
    const { search, category, sort } = req.query;
    const filter = {};
    if (search) filter.name = { $regex: search, $options: "i" };
    if (category) filter.category = category;

    let query = Product.find(filter);
    if (sort === "price_asc") query = query.sort({ new_price: 1 });
    else if (sort === "price_desc") query = query.sort({ new_price: -1 });
    else query = query.sort({ date: -1 });

    res.json(await query);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/product/:id", async (req, res) => {
  const product = await Product.findOne({ id: Number(req.params.id) });
  if (!product) return res.json({ success: false, message: "Not found" });
  res.json({ success: true, product });
});

router.get("/newcollection", async (req, res) => {
  const products = await Product.find({});
  res.send(products.slice(1).slice(-8));
});

router.get("/popularwomens", async (req, res) => {
  const products = await Product.find({ category: "women" });
  res.send(products.slice(0, 4));
});

router.post("/addproduct", verifyAdmin, async (req, res) => {
  try {
    const last = await Product.find({}).sort({ id: -1 }).limit(1);
    const id = last.length > 0 ? last[0].id + 1 : 1;
    const product = await Product.create({
      id,
      name: req.body.name,
      image: req.body.image,
      category: req.body.category,
      new_price: Number(req.body.new_price),
      old_price: Number(req.body.old_price),
      stockQty: req.body.stockQty !== undefined ? Number(req.body.stockQty) : 50,
      tags: req.body.tags || [],
      available: req.body.available ?? true,
    });
    res.json({ success: true, name: req.body.name, product });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.put("/updateproduct/:id", verifyAdmin, async (req, res) => {
  try {
    const productId = Number(req.params.id);
    const existing = await Product.findOne({ id: productId });
    if (!existing) return res.status(404).json({ success: false, message: "Product not found" });

    const updated = await Product.findOneAndUpdate({ id: productId }, req.body, { new: true });

    if (req.body.new_price !== undefined && Number(req.body.new_price) !== existing.new_price) {
      await PriceAudit.create({
        productId,
        productName: existing.name,
        oldPrice: existing.new_price,
        newPrice: Number(req.body.new_price),
        changedBy: req.user?.email || "admin",
        changedAt: new Date(),
      });
    }
    res.json({ success: true, product: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/removeproduct", verifyAdmin, async (req, res) => {
  await Product.deleteOne({ id: req.body.id });
  res.json({ success: true, name: req.body.name });
});

export default router;

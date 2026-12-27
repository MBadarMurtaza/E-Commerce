import express from "express";
import Category from "../models/Category.js";
import { verifyAdmin } from "../middleware/auth.js";

const router = express.Router();

router.get("/", async (req, res) => {
  res.json(await Category.find({}));
});

router.post("/", verifyAdmin, async (req, res) => {
  try {
    const category = await Category.create(req.body);
    res.status(201).json({ success: true, category });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.delete("/:id", verifyAdmin, async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

export default router;

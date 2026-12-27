import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  image: { type: String, required: true },
  category: { type: String, required: true },
  new_price: { type: Number, required: true, min: 0 },
  old_price: { type: Number, required: true, min: 0 },
  stockQty: { type: Number, default: 50, min: 0 },
  tags: { type: [String], default: [] },
  date: { type: Date, default: Date.now },
  available: { type: Boolean, default: true },
});

export default mongoose.model("Product", productSchema);

import mongoose from "mongoose";

const priceAuditSchema = new mongoose.Schema({
  productId: { type: Number, required: true },
  productName: { type: String, required: true },
  oldPrice: { type: Number, required: true },
  newPrice: { type: Number, required: true },
  changedBy: { type: String, default: "admin" },
  changedAt: { type: Date, default: Date.now },
});

export default mongoose.model("PriceAudit", priceAuditSchema);

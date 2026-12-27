import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "Users", required: true },
  method: { type: String, enum: ["card", "cod", "bank_transfer"], default: "card" },
  amount: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ["pending", "completed", "failed", "refunded"], default: "completed" },
  paidAt: { type: Date, default: Date.now },
});

export default mongoose.model("Payment", paymentSchema);

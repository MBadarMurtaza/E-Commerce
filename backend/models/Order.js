import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "Users", required: true },
  items: [
    {
      productId: { type: Number, required: true },
      name: { type: String, required: true },
      unitPrice: { type: Number, required: true, min: 0 },
      qty: { type: Number, required: true, min: 1 },
      category: { type: String, required: true },
    },
  ],
  // Not required, so that older orders stay valid
  delivery: {
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
  },
  totalAmount: { type: Number, required: true, min: 0 },
  status: {
    type: String,
    enum: ["pending", "paid", "shipped", "delivered", "cancelled"],
    default: "paid",
  },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Order", orderSchema);
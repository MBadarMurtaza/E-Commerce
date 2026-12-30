import mongoose from "mongoose";
import Product from "./Product.js";
import Payment from "./Payment.js";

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

// Cancels an order, returns its stock and updates its payment, all or nothing.
// Returns null if no order matches the filter and allowed statuses.
orderSchema.statics.cancelAndRestock = async function (filter, allowedStatuses) {
  let order = null;
  await this.db.transaction(async (session) => {
    order = await this.findOneAndUpdate(
      { ...filter, status: { $in: allowedStatuses } },
      { status: "cancelled" },
      { new: true, session }
    );
    if (!order) return;

    for (const item of order.items) {
      await Product.updateOne({ id: item.productId }, { $inc: { stockQty: item.qty } }, { session });
    }
    await Payment.updateOne({ orderId: order._id, status: "completed" }, { status: "refunded" }, { session });
    await Payment.updateOne({ orderId: order._id, status: "pending" }, { status: "failed" }, { session });
  });
  return order;
};

export default mongoose.model("Order", orderSchema);
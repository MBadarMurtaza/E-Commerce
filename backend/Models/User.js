import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true }, // bcrypt hash
  role: { type: String, default: "customer" },
  city: { type: String, default: "Lahore" },
  cartData: { type: Object, default: {} },
  date: { type: Date, default: Date.now },
});

export default mongoose.model("Users", userSchema);

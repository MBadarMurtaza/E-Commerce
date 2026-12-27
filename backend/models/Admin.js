import mongoose from "mongoose";

const adminSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true }, // bcrypt hash
  role: { type: String, default: "admin", immutable: true },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Admin", adminSchema);

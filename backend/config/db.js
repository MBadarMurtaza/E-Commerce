import mongoose from "mongoose";

const connectDB = async () => {
  const uri = process.env.MONGO_URL || process.env.MONGODB_URI;
  if (!uri) {
    console.error("MongoDB connection string is missing (set MONGO_URL)");
    return;
  }

  try {
    await mongoose.connect(uri);
    console.log("MongoDB connected");
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    if (!process.env.VERCEL) {
      process.exit(1);
    }
  }
};

export default connectDB;

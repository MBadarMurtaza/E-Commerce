import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

let connection = null;

// Reuse one connection per serverless instance; never exit the process
const connectDB = () => {
  if (!connection) {
    connection = mongoose
      .connect(process.env.MONGO_URL, { maxPoolSize: 5 })
      .then((m) => {
        console.log("✅ MongoDB connected");
        return m;
      })
      .catch((error) => {
        connection = null; // allow the next request to retry
        console.error("❌ MongoDB connection error:", error);
        throw error;
      });
  }
  return connection;
};

export default connectDB;

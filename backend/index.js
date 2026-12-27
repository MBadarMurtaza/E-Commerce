import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import path from "path";
import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

dotenv.config();
connectDB();

const app = express();

const allowedOrigins = new Set([
  "https://e-commerce-frontend-b1d8nh216-m-badarhussains-projects.vercel.app",
  "https://e-commerce-frontend-fawn-mu.vercel.app",
  "https://e-commerce-gamma-two-39.vercel.app",
  "http://localhost:5173",
  "http://localhost:3000",
  ...(process.env.CLIENT_URL ? [process.env.CLIENT_URL] : []),
]);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin) || origin.endsWith(".vercel.app")) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use(express.json());

const PORT = process.env.PORT || 4000;

// Serve uploaded images statically
app.use("/images", express.static("upload/images"));

// Multer image upload endpoint
const storage = multer.diskStorage({
  destination: process.env.VERCEL ? "/tmp" : "./upload/images",
  filename: (req, file, cb) => {
    return cb(
      null,
      `${file.fieldname}_${Date.now()}${path.extname(file.originalname)}`
    );
  },
});

const upload = multer({ storage });
app.post("/upload", upload.single("product"), (req, res) => {
  const baseUrl = `${req.protocol}://${req.get("host")}`;
  res.json({
    success: 1,
    image_url: `${baseUrl}/images/${req.file.filename}`,
  });
});

// Mount modular routes
app.use("/", authRoutes);
app.use("/", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/admin", adminRoutes);

app.get("/", (req, res) => res.send("API is running..."));

// Only listen locally; Vercel uses the exported app as a serverless handler
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`✅ Server is running on http://localhost:${PORT}`);
  });
}

export default app;

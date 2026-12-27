import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import mongoose from "mongoose";
import Image from "./models/Image.js";
import { verifyAdmin } from "./middleware/auth.js";
import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

dotenv.config();

const app = express();
app.set("trust proxy", 1); // so image URLs use https on Vercel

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

// Runs after CORS, so preflights skip it and errors keep the CORS headers
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch {
    res.status(503).json({ success: false, message: "Database unavailable" });
  }
});

const PORT = process.env.PORT || 4000;

// Older images that exist as files
app.use("/images", express.static("upload/images"));

// New images are stored in MongoDB (Vercel does not keep uploaded files)
app.get("/images/:id", async (req, res) => {
  const image = mongoose.isValidObjectId(req.params.id)
    ? await Image.findById(req.params.id)
    : null;
  if (!image) return res.sendStatus(404);
  res.set("X-Content-Type-Options", "nosniff");
  // An image never changes, so browsers and Vercel can cache it
  res.set("Cache-Control", "public, max-age=86400, s-maxage=31536000");
  res.type(image.contentType).send(image.data);
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 }, // Vercel rejects bodies over 4.5 MB
  fileFilter: (req, file, cb) =>
    cb(null, ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.mimetype)),
});

app.post("/upload", verifyAdmin, upload.single("product"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: 0, message: "Choose a JPG, PNG, WEBP or GIF image" });
  }
  const image = await Image.create({ data: req.file.buffer, contentType: req.file.mimetype });
  res.json({
    success: 1,
    image_url: `${req.protocol}://${req.get("host")}/images/${image._id}`,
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

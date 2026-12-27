// Copies existing product images into MongoDB.
// Run from the backend folder: node scripts/migrateImages.js
import fs from "fs/promises";
import path from "path";
import dotenv from "dotenv";
import mongoose from "mongoose";
import Product from "../models/Product.js";
import Image from "../models/Image.js";

dotenv.config({ path: new URL("../.env", import.meta.url) });

const BASE_URL = "https://e-commerce-gamma-two-39.vercel.app";
const TYPES = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif" };

// Uses the local file if there is one, otherwise downloads the image
async function load(url) {
  const name = path.basename(url.split("?")[0]);
  const type = TYPES[path.extname(name).toLowerCase()];
  if (type && url.includes("/images/")) {
    const file = new URL(`../upload/images/${name}`, import.meta.url);
    return { data: await fs.readFile(file), contentType: type };
  }
  const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`download failed (${res.status})`);
  const contentType = res.headers.get("content-type")?.split(";")[0];
  if (!Object.values(TYPES).includes(contentType)) throw new Error(`not an image (${contentType})`);
  return { data: Buffer.from(await res.arrayBuffer()), contentType };
}

await mongoose.connect(process.env.MONGO_URL);
let moved = 0;
let failed = 0;

for (const product of await Product.find()) {
  if (/\/images\/[a-f0-9]{24}$/.test(product.image)) continue; // already in MongoDB
  try {
    const file = await load(product.image);
    if (file.data.length > 4 * 1024 * 1024) throw new Error("larger than 4 MB");
    const image = await Image.create(file);
    await Product.updateOne({ _id: product._id }, { image: `${BASE_URL}/images/${image._id}` });
    moved++;
    console.log(`OK     ${product.name}`);
  } catch (err) {
    failed++;
    console.log(`SKIP   ${product.name}: ${err.message}`);
  }
}

console.log(`Done. Moved: ${moved}, skipped: ${failed}`);
await mongoose.disconnect();
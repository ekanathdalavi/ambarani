import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import cloudinary, { cloudinaryReady } from "../config/cloudinary.js";
import { connectDB } from "../config/db.js";
import { env } from "../config/env.js";
import Product from "../models/Product.js";

if (env.NODE_ENV === "production") {
  console.error("This script is for development only.");
  process.exit(1);
}
if (!cloudinaryReady) {
  console.error("Add the Cloudinary keys to backend/.env first.");
  process.exit(1);
}

const ASSETS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../frontend/src/assets");
const cache = new Map(); // a photo shared by several products is uploaded once

async function upload(file) {
  if (cache.has(file)) return cache.get(file);

  const full = path.join(ASSETS, file);
  if (!fs.existsSync(full)) {
    console.warn(`Missing photo, skipped: ${file}`);
    cache.set(file, null);
    return null;
  }

  const res = await cloudinary.uploader.upload(full, {
    public_id: `ambarani/products/seed-${path.parse(file).name}`,
    overwrite: true,
    resource_type: "image",
    // Shrinks huge phone photos before storing them, which saves your free credits
    transformation: [{ width: 1600, height: 2134, crop: "limit" }],
  });

  const asset = { url: res.secure_url, publicId: res.public_id };
  cache.set(file, asset);
  console.log(`Uploaded ${file}`);
  return asset;
}

try {
  await connectDB();
  const products = await Product.find({ "images.url": /^seed:/ });
  console.log(`Products with placeholder images: ${products.length}`);

  for (const product of products) {
    const next = [];
    for (const img of product.images) {
      if (!img.url.startsWith("seed:")) {
        next.push(img.toObject());
        continue;
      }
      const asset = await upload(img.url.slice(5));
      if (asset) next.push({ ...asset, isPrimary: img.isPrimary, order: next.length });
    }
    if (next.length && !next.some((i) => i.isPrimary)) next[0].isPrimary = true;
    product.images = next;
    await product.save();
    console.log(`Updated: ${product.name} (${next.length} image(s))`);
  }
} catch (err) {
  console.error("Failed:", err.error?.message || err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
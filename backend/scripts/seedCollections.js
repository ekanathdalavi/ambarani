import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { env } from "../config/env.js";
import Collection from "../models/Collection.js";
import Product from "../models/Product.js";
import { products } from "../data/sampleData.js";

if (env.NODE_ENV === "production") {
  console.error("Seeding is disabled in production.");
  process.exit(1);
}

const defs = [
  { name: "Wedding Collection", slug: "wedding-collection", description: "Bridal sets for the big day.", match: (p) => p.category === "bridal-jewellery" },
  { name: "Festive Collection", slug: "festive-collection", description: "Statement pieces for festivals and celebrations.", match: (p) => p.isFeatured },
  { name: "Traditional Collection", slug: "traditional-collection", description: "Temple, kasu and kundan classics.", match: (p) => ["traditional-jewellery", "kundan-sets"].includes(p.category) },
  { name: "Daily Wear Collection", slug: "daily-wear-collection", description: "Light, elegant pieces for every day.", match: (p) => p.category === "daily-wear-jewellery" },
  { name: "Latest Collection", slug: "latest-collection", description: "Our newest designs.", match: (p) => p.isNew },
];

try {
  await connectDB();
  for (const def of defs) {
    const collection = await Collection.findOneAndUpdate(
      { slug: def.slug },
      { $set: { name: def.name, description: def.description, isActive: true } },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );
    const slugs = products.filter(def.match).map((p) => p.slug);
    await Product.updateMany({ slug: { $in: slugs } }, { $addToSet: { collections: collection._id } });
    console.log(`${def.name}: ${slugs.length} product(s)`);
  }
  console.log(`Collections ready: ${defs.length}`);
} catch (err) {
  console.error("Failed:", err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
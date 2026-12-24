import mongoose from "mongoose";
import { env } from "../config/env.js";
import { connectDB } from "../config/db.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import { categories, products } from "../data/sampleData.js";

if (env.NODE_ENV === "production") {
  console.error("Seeding is disabled in production.");
  process.exit(1);
}

const reset = process.argv.includes("--reset");

try {
  await connectDB();

  if (reset) {
    await Product.deleteMany({});
    await Category.deleteMany({});
    console.log("Cleared products and categories");
  }

  const categoryIds = {};
  for (const c of categories) {
    const doc = await Category.findOneAndUpdate(
      { slug: c.slug },
      { $set: { name: c.name, isActive: true } },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );
    categoryIds[c.slug] = doc._id;
  }
  console.log(`Categories ready: ${categories.length}`);

  let created = 0;
  for (const p of products) {
    if (await Product.exists({ slug: p.slug })) continue;

    await Product.create({
      name: p.name,
      slug: p.slug,
      description: p.description,
      category: categoryIds[p.category],
      price: p.price,
      mrp: p.mrp,
      stock: p.stock,
      material: p.material,
      // Placeholder image entries. Real Cloudinary URLs arrive in Phase 9.
      images: p.images.map((file, i) => ({
        url: `seed:${file}`,
        publicId: `seed/${file}`,
        isPrimary: i === 0,
        order: i,
      })),
      isFeatured: p.isFeatured,
      isNewArrival: p.isNew,
      soldCount: p.soldCount,
      createdAt: new Date(p.createdAt),
    });
    created++;
  }
  console.log(`Products created: ${created} (existing ones skipped)`);
} catch (err) {
  console.error("Seed failed:", err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { env } from "../config/env.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";

if (env.NODE_ENV === "production") {
  console.error("This script is for development data only.");
  process.exit(1);
}

const MENU_CATEGORIES = [
  { name: "Necklaces", slug: "necklaces" },
  { name: "Chokers", slug: "chokers" },
  { name: "Bangles", slug: "bangles" },
  { name: "Earrings", slug: "earrings" },
  { name: "Nath", slug: "nath" },
  { name: "Mangalsutra", slug: "mangalsutra" },
];

// Old sample categories. Products still in these are moved, then empty ones are hidden.
const OLD = [
  "necklace-sets",
  "traditional-jewellery",
  "party-wear-jewellery",
  "bridal-jewellery",
  "daily-wear-jewellery",
  "kundan-sets",
];

// Where each SAMPLE product belongs in the new menu
const MOVES = {
  "antique-temple-haram-set": "necklaces",
  "lakshmi-temple-choker-set": "chokers",
  "ruby-pearl-drop-choker": "chokers",
  "maharashtrian-pearl-haar-set": "necklaces",
  "floral-cz-pearl-necklace": "necklaces",
  "three-layer-antique-bead-necklace": "necklaces",
  "lakshmi-kasu-coin-choker": "chokers",
  "temple-haram-choker-combo": "necklaces",
  "peacock-coral-pendant-set": "earrings",
  "kundan-sets": "necklaces",
  "floral-cz-earrings": "earrings",
  "kundan-necklace-set": "necklaces",
  "temple-haram-necklace-set": "necklaces",
  "lakshmi-temple-choker-set-2": "chokers",
};

try {
  await connectDB();

  const ids = {};
  for (const c of MENU_CATEGORIES) {
    const doc = await Category.findOneAndUpdate(
      { slug: c.slug },
      { $set: { isActive: true }, $setOnInsert: { name: c.name } },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );
    ids[c.slug] = doc._id;
  }
  console.log(`Menu categories ready: ${MENU_CATEGORIES.length}`);

  const old = await Category.find({ slug: { $in: OLD } }).select("_id slug");
  const oldIds = old.map((c) => c._id);

  // Only products still in an old category are moved, so anything you re-categorised yourself is left alone
  let moved = 0;
  for (const [slug, target] of Object.entries(MOVES)) {
    const result = await Product.updateOne({ slug, category: { $in: oldIds } }, { $set: { category: ids[target] } });
    moved += result.modifiedCount;
  }
  console.log(`Products moved: ${moved}`);

  for (const c of old) {
    const left = await Product.countDocuments({ category: c._id });
    if (left === 0) {
      await Category.updateOne({ _id: c._id }, { $set: { isActive: false } });
      console.log(`Hidden (now empty): ${c.slug}`);
    } else {
      console.log(`Kept ${c.slug}: it still has ${left} product(s)`);
    }
  }
} catch (err) {
  console.error("Failed:", err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}






// import mongoose from "mongoose";
// import { connectDB } from "../config/db.js";
// import { env } from "../config/env.js";
// import Category from "../models/Category.js";
// import Product from "../models/Product.js";

// if (env.NODE_ENV === "production") {
//   console.error("This script is for development data only.");
//   process.exit(1);
// }

// const MENU_CATEGORIES = [
//   { name: "Necklaces", slug: "necklaces" },
//   { name: "Chokers", slug: "chokers" },
//   { name: "Bangles", slug: "bangles" },
//   { name: "Earrings", slug: "earrings" },
//   { name: "Nath", slug: "nath" },
//   { name: "Mangalsutra", slug: "mangalsutra" },
// ];

// const OLD = [
//   "necklace-sets",
//   "traditional-jewellery",
//   "party-wear-jewellery",
//   "bridal-jewellery",
//   "daily-wear-jewellery",
//   "kundan-sets",
// ];

// const MOVES = {
//   "antique-temple-haram-set": "necklaces",
//   "lakshmi-temple-choker-set": "chokers",
//   "ruby-pearl-drop-choker": "chokers",
//   "maharashtrian-pearl-haar-set": "necklaces",
//   "floral-cz-pearl-necklace": "necklaces",
//   "three-layer-antique-bead-necklace": "necklaces",
//   "lakshmi-kasu-coin-choker": "chokers",
//   "temple-haram-choker-combo": "necklaces",
//   "peacock-coral-pendant-set": "earrings",
//   "kundan-sets": "necklaces",
//   "floral-cz-earrings": "earrings",
//   "kundan-necklace-set": "necklaces",
//   "temple-haram-necklace-set": "necklaces",
//   "lakshmi-temple-choker-set-2": "chokers",
// };

// let connected = false;

// try {
//   console.log("Connecting to MongoDB...");
//   await connectDB();
//   connected = true;

//   console.log("Step 1: Creating/updating menu categories...");

//   const ids = {};

//   for (const c of MENU_CATEGORIES) {
//     console.log(`Processing category: ${c.slug}`);

//     const doc = await Category.findOneAndUpdate(
//       { slug: c.slug },
//       {
//         $set: { isActive: true },
//         $setOnInsert: { name: c.name },
//       },
//       {
//         upsert: true,
//         returnDocument: "after",
//         setDefaultsOnInsert: true,
//       }
//     );

//     ids[c.slug] = doc._id;
//   }

//   console.log("Menu categories ready:", MENU_CATEGORIES.length);

//   console.log("Step 2: Finding old categories...");

//   const old = await Category.find({
//     slug: { $in: OLD },
//   }).select("_id slug");

//   const oldIds = old.map((c) => c._id);

//   console.log("Old categories found:", old.length);

//   console.log("Step 3: Moving products...");

//   let moved = 0;

//   for (const [slug, target] of Object.entries(MOVES)) {
//     console.log(`Moving product: ${slug}`);

//     const result = await Product.updateOne(
//       {
//         slug,
//         category: { $in: oldIds },
//       },
//       {
//         $set: { category: ids[target] },
//       }
//     );

//     moved += result.modifiedCount;
//   }

//   console.log("Products moved:", moved);

//   console.log("Step 4: Checking old categories...");

//   for (const c of old) {
//     console.log(`Checking category: ${c.slug}`);

//     const left = await Product.countDocuments({
//       category: c._id,
//     });

//     if (left === 0) {
//       await Category.updateOne(
//         { _id: c._id },
//         { $set: { isActive: false } }
//       );

//       console.log(`Hidden (now empty): ${c.slug}`);
//     } else {
//       console.log(`Kept ${c.slug}: ${left} product(s) remain`);
//     }
//   }

//   console.log("SUCCESS: Menu category migration completed.");

// } catch (err) {
//   console.error("\nSEED SCRIPT FAILED");
//   console.error("Error name:", err.name);
//   console.error("Error message:", err.message);
//   console.error("Error code:", err.code);
//   console.error("Error stack:", err.stack);

//   process.exitCode = 1;

// } finally {
//   if (connected && mongoose.connection.readyState !== 0) {
//     console.log("Closing MongoDB connection...");
//     await mongoose.disconnect();
//     console.log("MongoDB connection closed.");
//   }
// }

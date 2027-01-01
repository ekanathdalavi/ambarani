import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

try {
  await connectDB();
  const rows = await Order.aggregate([
    { $match: { paymentStatus: "paid", orderStatus: { $ne: "cancelled" } } },
    { $unwind: "$items" },
    { $group: { _id: "$items.product", units: { $sum: "$items.quantity" } } },
  ]);

  await Product.updateMany({}, { $set: { soldCount: 0 } });
  if (rows.length) {
    await Product.bulkWrite(rows.map((r) => ({ updateOne: { filter: { _id: r._id }, update: { $set: { soldCount: r.units } } } })));
  }
  console.log(`Sales counts reset from real orders. Products with sales: ${rows.length}`);
} catch (err) {
  console.error("Failed:", err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
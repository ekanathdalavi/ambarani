import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { env } from "../config/env.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";

if (env.NODE_ENV === "production") {
  console.error("Demo orders are for development only.");
  process.exit(1);
}

const remove = process.argv.includes("--remove");
const rand = (n) => Math.floor(Math.random() * n);
const primary = (images = []) => (images.find((i) => i.isPrimary) ?? images[0])?.url;

try {
  await connectDB();

  if (remove) {
    const result = await Order.deleteMany({ orderNumber: /^DEMO-/ });
    console.log(`Removed ${result.deletedCount} demo order(s).`);
  } else {
    const customer = await User.findOne({ role: "customer" });
    const products = await Product.find({ isDeleted: false }).limit(20);
    if (!customer || products.length === 0) throw new Error("You need at least one customer and some products first.");

    const docs = [];
    for (let i = 0; i < 45; i += 1) {
      const paidAt = new Date(Date.now() - rand(60 * 24 * 60) * 60 * 1000);
      const picks = Array.from({ length: 1 + rand(3) }, () => products[rand(products.length)]);
      const items = [...new Map(picks.map((p) => [String(p._id), p])).values()].map((p) => ({
        product: p._id,
        name: p.name,
        slug: p.slug,
        image: primary(p.images),
        price: p.price,
        mrp: p.mrp,
        quantity: 1 + rand(2),
      }));
      const subtotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
      docs.push({
        user: customer._id,
        orderNumber: `DEMO-${String(i).padStart(3, "0")}-${rand(9000) + 1000}`,
        items,
        shippingAddress: { fullName: customer.name, phone: "9876543210", line1: "Demo address", city: "Belagavi", state: "Karnataka", pincode: "590001" },
        subtotal,
        total: subtotal,
        paymentStatus: "paid",
        orderStatus: "delivered",
        razorpayPaymentId: `pay_DEMO${i}`,
        paidAt,
        createdAt: paidAt,
        statusHistory: [{ status: "delivered", note: "Demo order" }],
      });
    }
    await Order.insertMany(docs);
    console.log(`Created ${docs.length} DEMO orders. Remove them before launch: npm run demo:remove`);
  }
} catch (err) {
  console.error("Failed:", err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
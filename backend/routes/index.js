import { Router } from "express";
import mongoose from "mongoose";
import adminRoutes from "./adminRoutes.js";
import authRoutes from "./authRoutes.js";
import cartRoutes from "./cartRoutes.js";
import categoryRoutes from "./categoryRoutes.js";
import checkoutRoutes from "./checkoutRoutes.js";
import collectionRoutes from "./collectionRoutes.js";
import eventRoutes from "./eventRoutes.js";
import newsletterRoutes from "./newsletterRoutes.js";
import orderRoutes from "./orderRoutes.js";
import paymentRoutes from "./paymentRoutes.js";
import productRoutes from "./productRoutes.js";
import userRoutes from "./userRoutes.js";
import wishlistRoutes from "./wishlistRoutes.js";
import pageRoutes from "./pageRoutes.js";
import storeRoutes from "./storeRoutes.js";

const router = Router();

router.get("/health", (req, res) => {
  res.json({
    success: true,
    brand: "AMBARANI",
    message: "Server is running",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

router.use("/auth", authRoutes);
router.use("/admin", adminRoutes);
router.use("/products", productRoutes);
router.use("/categories", categoryRoutes);
router.use("/collections", collectionRoutes);
router.use("/events", eventRoutes);
router.use("/newsletter", newsletterRoutes);
router.use("/cart", cartRoutes);
router.use("/wishlist", wishlistRoutes);
router.use("/users", userRoutes);
router.use("/checkout", checkoutRoutes);
router.use("/orders", orderRoutes);
router.use("/payments", paymentRoutes);
router.use("/pages", pageRoutes);
router.use("/store", storeRoutes);

export default router;
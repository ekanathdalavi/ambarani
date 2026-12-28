import { Router } from "express";
import mongoose from "mongoose";
import adminRoutes from "./adminRoutes.js";
import authRoutes from "./authRoutes.js";
import cartRoutes from "./cartRoutes.js";
import categoryRoutes from "./categoryRoutes.js";
import collectionRoutes from "./collectionRoutes.js";
import newsletterRoutes from "./newsletterRoutes.js";
import productRoutes from "./productRoutes.js";
import wishlistRoutes from "./wishlistRoutes.js";
import checkoutRoutes from "./checkoutRoutes.js";
import userRoutes from "./userRoutes.js";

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
router.use("/newsletter", newsletterRoutes);
router.use("/cart", cartRoutes);
router.use("/wishlist", wishlistRoutes);
router.use("/users", userRoutes);
router.use("/checkout", checkoutRoutes);

export default router;
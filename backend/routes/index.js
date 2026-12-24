import { Router } from "express";
import mongoose from "mongoose";
import adminRoutes from "./adminRoutes.js";
import authRoutes from "./authRoutes.js";
import categoryRoutes from "./categoryRoutes.js";
import productRoutes from "./productRoutes.js";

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

export default router;
import { Router } from "express";
import categoryRoutes from "./categoryRoutes.js";
import productRoutes from "./productRoutes.js";

const router = Router();

router.get("/health", (req, res) => {
  res.json({ success: true, brand: "AMBARANI", message: "Server is running" });
});

router.use("/products", productRoutes);
router.use("/categories", categoryRoutes);

export default router;
import { Router } from "express";
import { createOrder, getOrder, verifyPayment } from "../controllers/orderController.js";
import { protect } from "../middleware/auth.js";
import { orderLimiter, verifyLimiter } from "../middleware/rateLimiters.js";
import { validate } from "../middleware/validate.js";
import { idRule } from "../validators/adminValidators.js";
import { orderRules, verifyRules } from "../validators/orderValidators.js";

const router = Router();

router.use(protect);

router.post("/", orderLimiter, orderRules, validate, createOrder);
router.get("/:id", idRule, validate, getOrder);
router.post("/:id/verify", verifyLimiter, verifyRules, validate, verifyPayment);

export default router;
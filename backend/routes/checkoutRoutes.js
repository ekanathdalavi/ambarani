import { Router } from "express";
import { summary } from "../controllers/checkoutController.js";
import { protect } from "../middleware/auth.js";
import { couponLimiter } from "../middleware/rateLimiters.js";
import { validate } from "../middleware/validate.js";
import { summaryRules } from "../validators/checkoutValidators.js";

const router = Router();

router.post("/summary", protect, couponLimiter, summaryRules, validate, summary);

export default router;
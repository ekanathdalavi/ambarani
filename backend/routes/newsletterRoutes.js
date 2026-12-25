import { Router } from "express";
import { body } from "express-validator";

import { subscribe } from "../controllers/newsletterController.js";
import { newsletterLimiter } from "../middleware/rateLimiters.js";
import { validate } from "../middleware/validate.js";

const router = Router();

// Newsletter subscription route
router.post(
  "/",
  newsletterLimiter,
  [
    body("email")
      .trim()
      .toLowerCase()
      .isEmail()
      .withMessage("Enter a valid email address")
      .isLength({ max: 254 })
      .withMessage("Email is too long"),
  ],
  validate,
  subscribe
);

export default router;
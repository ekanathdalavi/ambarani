import { Router } from "express";
import * as c from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import {
  adminLoginLimiter,
  loginLimiter,
  passwordResetLimiter,
  registerLimiter,
} from "../middleware/rateLimiters.js";
import { validate } from "../middleware/validate.js";
import {
  changePasswordRules,
  forgotPasswordRules,
  loginRules,
  registerRules,
  resetPasswordRules,
} from "../validators/authValidators.js";

const router = Router();

router.post("/register", registerLimiter, registerRules, validate, c.register);
router.post("/login", loginLimiter, loginRules, validate, c.login);
router.post("/admin/login", adminLoginLimiter, loginRules, validate, c.adminLogin);
router.post("/logout", c.logout);
router.get("/me", protect, c.me);
router.post("/forgot-password", passwordResetLimiter, forgotPasswordRules, validate, c.forgotPassword);
router.post("/reset-password/:token", passwordResetLimiter, resetPasswordRules, validate, c.resetPassword);
router.post("/change-password", protect, changePasswordRules, validate, c.changePassword);

export default router;
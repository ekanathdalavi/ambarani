import { Router } from "express";
import { authorizeRoles, protect } from "../middleware/auth.js";

const router = Router();

// Everything below requires a logged-in ADMIN
router.use(protect, authorizeRoles("admin"));

router.get("/ping", (req, res) => {
  res.json({ success: true, message: "Admin access confirmed", data: { admin: req.user.name } });
});

export default router;
import { Router } from "express";
import * as c from "../controllers/userController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { idRule } from "../validators/adminValidators.js";
import { addressRules, profileRules } from "../validators/userValidators.js";

const router = Router();

router.use(protect);

router.patch("/me", profileRules, validate, c.updateProfile);

router.get("/addresses", c.listAddresses);
router.post("/addresses", addressRules(true), validate, c.createAddress);
router.put("/addresses/:id", idRule, addressRules(false), validate, c.updateAddress);
router.post("/addresses/:id/default", idRule, validate, c.setDefault);
router.delete("/addresses/:id", idRule, validate, c.deleteAddress);

export default router;
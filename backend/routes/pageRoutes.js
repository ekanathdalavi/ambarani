import { Router } from "express";
import { getPage } from "../controllers/publicContentController.js";
import { validate } from "../middleware/validate.js";
import { pageSlugRule } from "../validators/adminValidators.js";

const router = Router();
router.get("/:slug", pageSlugRule, validate, getPage);

export default router;
import { Router } from "express";
import * as c from "../controllers/wishlistController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { productParamRule, wishlistMergeRules } from "../validators/cartValidators.js";

const router = Router();

router.use(protect);

router.get("/", c.getWishlist);
router.post("/merge", wishlistMergeRules, validate, c.mergeWishlist);
router.post("/items/:productId", productParamRule, validate, c.addToWishlist);
router.delete("/items/:productId", productParamRule, validate, c.removeFromWishlist);

export default router;
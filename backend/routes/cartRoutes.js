import { Router } from "express";
import * as c from "../controllers/cartController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { addItemRules, itemsBodyRules, productParamRule, quantityRules } from "../validators/cartValidators.js";

const router = Router();

router.post("/price", itemsBodyRules, validate, c.priceCart); // guests can price their cart

router.use(protect); // everything below needs a login

router.get("/", c.getCart);
router.delete("/", c.clearCart);
router.post("/merge", itemsBodyRules, validate, c.mergeCart);
router.post("/items", addItemRules, validate, c.addItem);
router.patch("/items/:productId", quantityRules, validate, c.setQuantity);
router.delete("/items/:productId", productParamRule, validate, c.removeItem);

export default router;
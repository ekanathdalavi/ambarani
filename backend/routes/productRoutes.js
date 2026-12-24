import { Router } from "express";
import { getProduct, getProducts, getRelated } from "../controllers/productController.js";
import { validate } from "../middleware/validate.js";
import { listProductsRules, slugRule } from "../validators/productValidators.js";

const router = Router();

router.get("/", listProductsRules, validate, getProducts);
router.get("/:slug", slugRule, validate, getProduct);
router.get("/:slug/related", slugRule, validate, getRelated);

export default router;
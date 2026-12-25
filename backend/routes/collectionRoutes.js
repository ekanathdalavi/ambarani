import { Router } from "express";
import { getCollection, getCollections } from "../controllers/collectionController.js";
import { validate } from "../middleware/validate.js";
import { slugRule } from "../validators/productValidators.js";

const router = Router();

router.get("/", getCollections);
router.get("/:slug", slugRule, validate, getCollection);

export default router;
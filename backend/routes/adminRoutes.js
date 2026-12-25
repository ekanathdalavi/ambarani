import { Router } from "express";
import * as catalog from "../controllers/adminCatalogController.js";
import * as products from "../controllers/adminProductController.js";
import { authorizeRoles, protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  adminProductListRules,
  categoryBodyRules,
  collectionBodyRules,
  collectionProductsRules,
  idRule,
  productBodyRules,
  signUploadRules,
} from "../validators/adminValidators.js";

const router = Router();

// Everything below requires a logged-in ADMIN
router.use(protect, authorizeRoles("admin"));

router.get("/ping", (req, res) => {
  res.json({ success: true, message: "Admin access confirmed", data: { admin: req.user.name } });
});

// Upload signing
router.get("/uploads/sign", signUploadRules, validate, products.signUpload);

// Products
router.get("/products", adminProductListRules, validate, products.listProducts);
router.post("/products", productBodyRules(true), validate, products.createProduct);
router.get("/products/:id", idRule, validate, products.getProduct);
router.put("/products/:id", idRule, productBodyRules(false), validate, products.updateProduct);
router.delete("/products/:id", idRule, validate, products.deleteProduct);
router.post("/products/:id/restore", idRule, validate, products.restoreProduct);

// Categories
router.get("/categories", catalog.listCategories);
router.post("/categories", categoryBodyRules(true), validate, catalog.createCategory);
router.put("/categories/:id", idRule, categoryBodyRules(false), validate, catalog.updateCategory);
router.delete("/categories/:id", idRule, validate, catalog.deleteCategory);

// Collections
router.get("/collections", catalog.listCollections);
router.post("/collections", collectionBodyRules(true), validate, catalog.createCollection);
router.put("/collections/:id", idRule, collectionBodyRules(false), validate, catalog.updateCollection);
router.delete("/collections/:id", idRule, validate, catalog.deleteCollection);
router.put("/collections/:id/products", idRule, collectionProductsRules, validate, catalog.setCollectionProducts);

export default router;
import { Router } from "express";
import * as catalog from "../controllers/adminCatalogController.js";
import * as products from "../controllers/adminProductController.js";
import * as store from "../controllers/adminStoreController.js";
import { authorizeRoles, protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  adminProductListRules,
  categoryBodyRules,
  collectionBodyRules,
  collectionProductsRules,
  couponBodyRules,
  idRule,
  productBodyRules,
  settingsRules,
  signUploadRules,
  eventBodyRules,
  adminOrderListRules,
  orderStatusRules,
  reasonRules, 
  shipmentRules,
  analyticsRules,
  customerListRules,
  customerStatusRules,
  exportRules,
  adminEmailRules,
  adminPasswordRules,
  pageBodyRules,
  pageSlugRule,
} from "../validators/adminValidators.js";
import * as events from "../controllers/adminEventController.js";
import * as orders from "../controllers/adminOrderController.js";
import * as analytics from "../controllers/adminAnalyticsController.js";
import * as customers from "../controllers/adminCustomerController.js";
import * as pages from "../controllers/adminPageController.js";
import * as profile from "../controllers/adminProfileController.js";
import { adminLoginLimiter } from "../middleware/rateLimiters.js";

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

// Store settings (delivery charge, COD) and coupons
router.get("/settings", store.getSettings);
router.put("/settings", settingsRules, validate, store.updateSettings);
router.get("/coupons", store.listCoupons);
router.post("/coupons", couponBodyRules(true), validate, store.createCoupon);
router.put("/coupons/:id", idRule, couponBodyRules(false), validate, store.updateCoupon);
router.delete("/coupons/:id", idRule, validate, store.deleteCoupon);

// Launch checklist
router.get("/launch-checklist", store.getLaunchChecklist);

// Content pages (About, FAQ, policies)
router.get("/pages", pages.listPages);
router.get("/pages/:slug", pageSlugRule, validate, pages.getPage);
router.put("/pages/:slug", pageBodyRules, validate, pages.savePage);

// The admin's own account. The login limiter slows down anyone guessing the password.
router.post("/profile/email", adminLoginLimiter, adminEmailRules, validate, profile.changeEmail);
router.post("/profile/password", adminLoginLimiter, adminPasswordRules, validate, profile.changePassword);

// Events (exhibitions and shows)
router.get("/events", events.listEvents);
router.post("/events", eventBodyRules(true), validate, events.createEvent);
router.put("/events/:id", idRule, eventBodyRules(false), validate, events.updateEvent);
router.delete("/events/:id", idRule, validate, events.deleteEvent);

// Orders
router.get("/orders/summary", orders.getSummary);
router.get("/orders", adminOrderListRules, validate, orders.listOrders);
router.get("/orders/:id", idRule, validate, orders.getOrder);
router.patch("/orders/:id/status", idRule, orderStatusRules, validate, orders.updateStatus);
router.put("/orders/:id/shipment", idRule, shipmentRules, validate, orders.updateShipment);
router.post("/orders/:id/cancel", idRule, reasonRules, validate, orders.cancelOrder);
router.post("/orders/:id/refund", idRule, reasonRules, validate, orders.refundOrder);
router.post("/orders/:id/resolve", idRule, validate, orders.resolveReview);

// Analytics and reports
router.get("/analytics/overview", analytics.getOverview);
router.get("/analytics/sales", analyticsRules, validate, analytics.getSales);
router.get("/analytics/export", exportRules, validate, analytics.exportCsv);

// Customers
router.get("/customers", customerListRules, validate, customers.listCustomers);
router.get("/customers/:id", idRule, validate, customers.getCustomer);
router.patch("/customers/:id", idRule, customerStatusRules, validate, customers.setActive);

export default router;
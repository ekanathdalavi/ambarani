import { body, param, query } from "express-validator";
import { PRODUCT_STATUSES } from "../models/Product.js";
import { UPLOAD_KINDS } from "../services/mediaService.js";
import { ORDER_STATUSES } from "../models/Order.js";
import { FLOW } from "../utils/orderRules.js";
import { PAGE_SLUGS } from "../models/Page.js";
import { INDIAN_STATES } from "../utils/indianStates.js";

// Required on create, optional on update
const maybe = (chain, required) => (required ? chain : chain.optional());

export const idRule = [param("id").isMongoId().withMessage("Invalid id")];

export const signUploadRules = [
  query("kind").isIn(Object.keys(UPLOAD_KINDS)).withMessage("Unknown upload type"),
];

export const adminProductListRules = [
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 100 }).toInt(),
  query("search").optional().isString().trim().isLength({ max: 100 }),
  query("category").optional().isMongoId().withMessage("Invalid category"),
  query("status").optional().isIn(PRODUCT_STATUSES).withMessage("Invalid status"),
  query("deleted").optional().isBoolean().toBoolean(),
];

export const productBodyRules = (required) => [
  maybe(body("name").trim().isLength({ min: 2, max: 150 }).withMessage("Name must be 2 to 150 characters"), required),
  body("description").optional().isString().trim().isLength({ max: 3000 }).withMessage("Description is too long"),
  maybe(body("category").isMongoId().withMessage("Choose a valid category"), required),
  body("collections").optional().isArray({ max: 50 }).withMessage("collections must be a list"),
  maybe(body("mrp").isFloat({ min: 1, max: 10000000 }).withMessage("Original price must be at least 1").toFloat(), required),
  maybe(body("price").isFloat({ min: 1, max: 10000000 }).withMessage("Selling price must be at least 1").toFloat(), required),
  maybe(body("stock").isInt({ min: 0, max: 100000 }).withMessage("Stock must be 0 or more").toInt(), required),
  body("status").optional().isIn(PRODUCT_STATUSES).withMessage("Invalid status"),
  body("material").optional().isString().trim().isLength({ max: 200 }).withMessage("Material is too long"),
  body("specifications").optional().isArray({ max: 20 }).withMessage("specifications must be a list"),
  body("images").optional().isArray({ max: 10 }).withMessage("images must be a list"),
  body("videos").optional().isArray({ max: 5 }).withMessage("videos must be a list"),
  body("isFeatured").optional().isBoolean().toBoolean(),
  body("isNewArrival").optional().isBoolean().toBoolean(),
];

export const categoryBodyRules = (required) => [
  maybe(body("name").trim().isLength({ min: 2, max: 60 }).withMessage("Name must be 2 to 60 characters"), required),
  body("description").optional().isString().trim().isLength({ max: 500 }).withMessage("Description is too long"),
  body("isActive").optional().isBoolean().toBoolean(),
];

export const collectionBodyRules = (required) => [
  maybe(body("name").trim().isLength({ min: 2, max: 80 }).withMessage("Name must be 2 to 80 characters"), required),
  body("description").optional().isString().trim().isLength({ max: 1000 }).withMessage("Description is too long"),
  body("isActive").optional().isBoolean().toBoolean(),
];

export const collectionProductsRules = [
  body("productIds").isArray({ max: 500 }).withMessage("productIds must be a list"),
];

export const couponBodyRules = (required) => [
  maybe(
    body("code")
      .trim()
      .toUpperCase()
      .matches(/^[A-Z0-9_-]{3,30}$/)
      .withMessage("Code must be 3 to 30 letters, numbers, - or _"),
    required
  ),
  maybe(body("type").isIn(["percent", "fixed"]).withMessage("Type must be percent or fixed"), required),
  maybe(body("value").isFloat({ min: 1, max: 1000000 }).withMessage("Value must be at least 1").toFloat(), required),
  body("minPurchase").optional().isFloat({ min: 0 }).withMessage("Minimum purchase must be 0 or more").toFloat(),
  body("maxDiscount").optional({ values: "null" }).isFloat({ min: 1 }).withMessage("Maximum discount must be at least 1").toFloat(),
  body("expiresAt").optional({ values: "null" }).isISO8601().withMessage("Use a date like 2027-03-31").toDate(),
  body("usageLimit").optional({ values: "null" }).isInt({ min: 1 }).withMessage("Usage limit must be at least 1").toInt(),
  body("perUserLimit").optional().isInt({ min: 1, max: 100 }).withMessage("Per-customer limit must be 1 to 100").toInt(),
  body("isActive").optional().isBoolean().toBoolean(),
];





const DATE = /^\d{4}-\d{2}-\d{2}$/;

export const eventBodyRules = (required) => [
  maybe(body("title").trim().isLength({ min: 3, max: 120 }).withMessage("Title must be 3 to 120 characters"), required),
  body("description").optional().isString().trim().isLength({ max: 1000 }).withMessage("Description is too long"),
  maybe(body("startDate").matches(DATE).withMessage("Choose the start date"), required),
  body("endDate").optional({ values: "falsy" }).matches(DATE).withMessage("Use a valid end date"),
  body("timings").optional().isString().trim().isLength({ max: 100 }).withMessage("Timings are too long"),
  maybe(body("venue").trim().isLength({ min: 2, max: 120 }).withMessage("Enter the venue name"), required),
  body("address").optional().isString().trim().isLength({ max: 200 }).withMessage("Address is too long"),
  maybe(body("city").trim().isLength({ min: 2, max: 60 }).withMessage("Enter the city"), required),
  body("mapUrl")
    .optional({ values: "falsy" })
    .trim()
    .isURL({ protocols: ["https"], require_protocol: true })
    .withMessage("The map link must be a full https:// link")
    .isLength({ max: 500 })
    .withMessage("The map link is too long"),
  body("isPublished").optional().isBoolean().toBoolean(),
];



export const adminOrderListRules = [
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 50 }).toInt(),
  query("search").optional().isString().trim().isLength({ max: 100 }),
  query("status").optional().isIn(ORDER_STATUSES).withMessage("Invalid status"),
  query("attention").optional().isBoolean().toBoolean(),
];

const trackingFields = [
  body("courier").optional({ values: "falsy" }).isString().trim().isLength({ max: 60 }).withMessage("The courier name is too long"),
  body("trackingNumber").optional({ values: "falsy" }).isString().trim().isLength({ max: 60 }).withMessage("The tracking number is too long"),
  body("trackingUrl")
    .optional({ values: "falsy" })
    .trim()
    .isURL({ protocols: ["https"], require_protocol: true })
    .withMessage("The tracking link must start with https://")
    .isLength({ max: 500 })
    .withMessage("The tracking link is too long"),
];

export const orderStatusRules = [
  body("status").isIn(FLOW).withMessage("Choose a valid status"),
  ...trackingFields,
  body("note").optional({ values: "falsy" }).isString().trim().isLength({ max: 200 }).withMessage("The note is too long"),
];

export const shipmentRules = trackingFields;

export const reasonRules = [
  body("reason").optional({ values: "falsy" }).isString().trim().isLength({ max: 200 }).withMessage("The reason is too long"),
];


const dateQuery = (name) =>
  query(name).optional().matches(/^\d{4}-\d{2}-\d{2}$/).withMessage("Use a date like 2027-01-31");

export const analyticsRules = [
  dateQuery("from"),
  dateQuery("to"),
  query("group").optional().isIn(["day", "week", "month"]).withMessage("Invalid grouping"),
];

export const exportRules = [...analyticsRules, query("type").isIn(["orders", "products"]).withMessage("Choose what to export")];

export const customerListRules = [
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 50 }).toInt(),
  query("search").optional().isString().trim().isLength({ max: 100 }),
  query("status").optional().isIn(["active", "disabled"]).withMessage("Invalid status"),
];

export const customerStatusRules = [body("isActive").isBoolean().withMessage("isActive must be true or false").toBoolean()];




const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const optionalText = (path, max, label) =>
  body(path).optional({ values: "falsy" }).isString().trim().isLength({ max }).withMessage(`${label} is too long`);

export const settingsRules = [
  body("shippingCharge").optional().isFloat({ min: 0, max: 5000 }).withMessage("Delivery charge must be 0 to 5000").toFloat(),
  body("freeShippingThreshold").optional({ values: "null" }).isFloat({ min: 0 }).withMessage("Free-delivery amount must be 0 or more").toFloat(),
  body("codEnabled")
    .optional()
    .isBoolean()
    .toBoolean()
    .custom((value) => value !== true)
    .withMessage("Cash on delivery is not available yet"),
  body("codFee").optional().isFloat({ min: 0, max: 500 }).withMessage("COD fee must be 0 to 500").toFloat(),

  // Business details. An empty value clears the field.
  optionalText("business.legalName", 120, "The business name"),
  optionalText("business.addressLine1", 150, "Address line 1"),
  optionalText("business.addressLine2", 150, "Address line 2"),
  optionalText("business.city", 60, "The city"),
  body("business.state").optional({ values: "falsy" }).isIn(INDIAN_STATES).withMessage("Choose a state from the list"),
  body("business.pincode").optional({ values: "falsy" }).trim().matches(/^[1-9]\d{5}$/).withMessage("Enter a valid 6-digit pincode"),
  body("business.gstin").optional({ values: "falsy" }).trim().toUpperCase().matches(GSTIN).withMessage("Enter a valid 15-character GSTIN"),
  optionalText("business.grievanceName", 80, "The name"),
  body("business.grievanceEmail").optional({ values: "falsy" }).trim().isEmail().withMessage("Enter a valid email address"),
  body("business.grievancePhone").optional({ values: "falsy" }).trim().matches(/^[0-9+\-\s]{8,20}$/).withMessage("Enter a valid phone number"),
];

export const pageSlugRule = [param("slug").isIn(PAGE_SLUGS).withMessage("Unknown page")];

export const pageBodyRules = [
  ...pageSlugRule,
  body("title").trim().isLength({ min: 2, max: 120 }).withMessage("The title must be 2 to 120 characters"),
  body("body").isString().withMessage("Write the page text").isLength({ max: 20000 }).withMessage("The page is too long (20,000 characters at most)"),
  body("isPublished").isBoolean().withMessage("Choose publish or draft").toBoolean(),
];

export const adminEmailRules = [
  body("email").trim().toLowerCase().isEmail().withMessage("Enter a valid email address").isLength({ max: 254 }).withMessage("The email is too long"),
  body("currentPassword").isString().notEmpty().withMessage("Enter your current password"),
];

export const adminPasswordRules = [
  body("currentPassword").isString().notEmpty().withMessage("Enter your current password"),
  body("newPassword")
    .isString()
    .isLength({ min: 12, max: 72 }).withMessage("Use 12 to 72 characters")
    .matches(/[a-z]/).withMessage("Include a lowercase letter")
    .matches(/[A-Z]/).withMessage("Include an uppercase letter")
    .matches(/\d/).withMessage("Include a number")
    .matches(/[^A-Za-z0-9]/).withMessage("Include a symbol"),
];
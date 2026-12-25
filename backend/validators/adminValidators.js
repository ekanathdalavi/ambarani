import { body, param, query } from "express-validator";
import { PRODUCT_STATUSES } from "../models/Product.js";
import { UPLOAD_KINDS } from "../services/mediaService.js";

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
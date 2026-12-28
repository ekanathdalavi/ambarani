import { body, param } from "express-validator";

export const itemsBodyRules = [body("items").isArray({ max: 100 }).withMessage("items must be a list")];

export const addItemRules = [
  body("productId").isMongoId().withMessage("Invalid product"),
  body("quantity").optional().isInt({ min: 1, max: 10 }).withMessage("Quantity must be 1 to 10").toInt(),
];

export const quantityRules = [
  param("productId").isMongoId().withMessage("Invalid product"),
  body("quantity").isInt({ min: 1, max: 10 }).withMessage("Quantity must be 1 to 10").toInt(),
];

export const productParamRule = [param("productId").isMongoId().withMessage("Invalid product")];

export const wishlistMergeRules = [body("ids").isArray({ max: 100 }).withMessage("ids must be a list")];
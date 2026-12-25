import { param, query } from "express-validator";

export const listProductsRules = [
  query("page").optional().isInt({ min: 1 }).withMessage("page must be 1 or more").toInt(),
  query("limit").optional().isInt({ min: 1, max: 50 }).withMessage("limit must be 1 to 50").toInt(),
  query("sort")
    .optional()
    .isIn(["newest", "popular", "price-asc", "price-desc"])
    .withMessage("invalid sort option"),
  query("category").optional().isSlug().withMessage("invalid category"),
  query("collection").optional().isSlug().withMessage("invalid collection"),
  query("search").optional().isString().trim().isLength({ max: 100 }).withMessage("search is too long"),
  query("minPrice").optional().isFloat({ min: 0 }).withMessage("minPrice must be 0 or more").toFloat(),
  query("maxPrice").optional().isFloat({ min: 0 }).withMessage("maxPrice must be 0 or more").toFloat(),
  query("availability").optional().isIn(["in-stock"]).withMessage("availability must be in-stock"),
  query("featured").optional().isBoolean().withMessage("featured must be true or false").toBoolean(),
  query("newArrival").optional().isBoolean().withMessage("newArrival must be true or false").toBoolean(),
];

export const slugRule = [param("slug").isSlug().withMessage("invalid product slug")];
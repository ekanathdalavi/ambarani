import { body } from "express-validator";

export const summaryRules = [
  body("buyNow").optional().isObject().withMessage("Invalid Buy Now request"),
  body("buyNow.productId").if(body("buyNow").exists()).isMongoId().withMessage("Invalid product"),
  body("buyNow.quantity")
    .if(body("buyNow").exists())
    .isInt({ min: 1, max: 10 })
    .withMessage("Quantity must be 1 to 10")
    .toInt(),
  body("couponCode").optional({ values: "falsy" }).isString().trim().isLength({ max: 30 }).withMessage("Invalid coupon code"),
  body("paymentMethod").optional().isIn(["online", "cod"]).withMessage("Invalid payment method"),
];
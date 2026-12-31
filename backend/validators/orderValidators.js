import { body, param, query } from "express-validator";

export const orderRules = [
  body("addressId").isMongoId().withMessage("Please choose a delivery address"),
  body("buyNow").optional().isObject().withMessage("Invalid Buy Now request"),
  body("buyNow.productId").if(body("buyNow").exists()).isMongoId().withMessage("Invalid product"),
  body("buyNow.quantity")
    .if(body("buyNow").exists())
    .isInt({ min: 1, max: 10 })
    .withMessage("Quantity must be 1 to 10")
    .toInt(),
  body("couponCode").optional({ values: "falsy" }).isString().trim().isLength({ max: 30 }).withMessage("Invalid coupon code"),
  body("paymentMethod")
    .optional()
    .equals("online")
    .withMessage("Only online payment is available right now"),
];

export const verifyRules = [
  param("id").isMongoId().withMessage("Invalid order"),
  body("razorpay_order_id").isString().matches(/^order_[A-Za-z0-9]{6,40}$/).withMessage("Invalid payment details"),
  body("razorpay_payment_id").isString().matches(/^pay_[A-Za-z0-9]{6,40}$/).withMessage("Invalid payment details"),
  body("razorpay_signature").isString().matches(/^[a-f0-9]{64}$/).withMessage("Invalid payment details"),
];

export const orderListRules = [
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 20 }).toInt(),
];

export const cancelRules = [
  param("id").isMongoId().withMessage("Invalid order"),
  body("reason").optional({ values: "falsy" }).isString().trim().isLength({ max: 200 }).withMessage("The reason is too long"),
];
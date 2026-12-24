import { body, param } from "express-validator";

const passwordRule = (field) =>
  body(field)
    .isString().withMessage("Password is required")
    .isLength({ min: 8, max: 72 }).withMessage("Password must be 8 to 72 characters")
    .matches(/[A-Za-z]/).withMessage("Password must include a letter")
    .matches(/\d/).withMessage("Password must include a number");

const emailRule = body("email")
  .trim()
  .toLowerCase()
  .isEmail().withMessage("Enter a valid email address")
  .isLength({ max: 254 }).withMessage("Email is too long");

// Only fields listed here ever reach the controllers. A "role" field is simply dropped.
export const registerRules = [
  body("name").trim().isLength({ min: 2, max: 80 }).withMessage("Name must be 2 to 80 characters"),
  emailRule,
  body("phone")
    .optional({ values: "falsy" })
    .trim()
    .matches(/^[6-9]\d{9}$/).withMessage("Enter a valid 10-digit mobile number"),
  passwordRule("password"),
];

export const loginRules = [
  emailRule,
  body("password").isString().notEmpty().withMessage("Password is required").isLength({ max: 72 }),
];

export const forgotPasswordRules = [emailRule];

export const resetPasswordRules = [
  param("token").isHexadecimal().isLength({ min: 64, max: 64 }).withMessage("Invalid reset link"),
  passwordRule("password"),
];

export const changePasswordRules = [
  body("currentPassword").isString().notEmpty().withMessage("Current password is required"),
  passwordRule("newPassword"),
];
import { body } from "express-validator";
import { INDIAN_STATES } from "../utils/indianStates.js";

// Accepts "98765 43210", "+91 9876543210" and so on, and keeps the 10 digits
const cleanPhone = (v) => String(v ?? "").replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, "");

const maybe = (chain, required) => (required ? chain : chain.optional());

export const profileRules = [
  body("name").optional().trim().isLength({ min: 2, max: 80 }).withMessage("Name must be 2 to 80 characters"),
  body("phone")
    .optional({ values: "falsy" })
    .customSanitizer(cleanPhone)
    .matches(/^[6-9]\d{9}$/)
    .withMessage("Enter a valid 10-digit mobile number"),
];

export const addressRules = (required) => [
  maybe(body("fullName").trim().isLength({ min: 2, max: 80 }).withMessage("Enter the full name"), required),
  maybe(
    body("phone").customSanitizer(cleanPhone).matches(/^[6-9]\d{9}$/).withMessage("Enter a valid 10-digit mobile number"),
    required
  ),
  maybe(body("line1").trim().isLength({ min: 3, max: 150 }).withMessage("Enter house number and street"), required),
  body("line2").optional().isString().trim().isLength({ max: 150 }).withMessage("Address line 2 is too long"),
  maybe(body("city").trim().isLength({ min: 2, max: 60 }).withMessage("Enter the city"), required),
  maybe(body("state").isIn(INDIAN_STATES).withMessage("Choose a state"), required),
  maybe(body("pincode").trim().matches(/^[1-9]\d{5}$/).withMessage("Enter a valid 6-digit pincode"), required),
  body("isDefault").optional().isBoolean().toBoolean(),
];
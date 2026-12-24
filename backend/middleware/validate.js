import { validationResult } from "express-validator";
import ApiError from "../utils/ApiError.js";

// Place after the validation rules. Stops the request if any rule failed.
export const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array().map((e) => ({ field: e.path, message: e.msg }));
  throw new ApiError(400, "Validation failed", errors);
};
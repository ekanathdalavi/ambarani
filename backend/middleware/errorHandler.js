import { env } from "../config/env.js";
import ApiError from "../utils/ApiError.js";

// Runs when no route matched
export const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// Every error in the app ends up here
export const errorHandler = (err, req, res, _next) => {
  const statusCode = err.statusCode || err.status || 500;
  const isServerError = statusCode >= 500;
  const isProduction = env.NODE_ENV === "production";

  if (isServerError) console.error(err);

  res.status(statusCode).json({
    success: false,
    // In production, never reveal internal error messages for server errors
    message: isServerError && isProduction ? "Something went wrong" : err.message,
    ...(err.details && { errors: err.details }),
    ...(isServerError && !isProduction && { stack: err.stack }),
  });
};
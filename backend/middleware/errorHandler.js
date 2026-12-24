import { env } from "../config/env.js";
import ApiError from "../utils/ApiError.js";

export const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

export const errorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message;
  let details = err.details;

  if (err.name === "ValidationError" && err.errors) {
    statusCode = 400;
    message = "Validation failed";
    details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyPattern || {})[0];
    message = field ? `That ${field} is already in use` : "Duplicate value";
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid value for ${err.path}`;
  } else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON in request body";
  }

  const isServerError = statusCode >= 500;
  const isProduction = env.NODE_ENV === "production";
  if (isServerError) console.error(err);

  res.status(statusCode).json({
    success: false,
    message: isServerError && isProduction ? "Something went wrong" : message,
    ...(details && { errors: details }),
    ...(isServerError && !isProduction && { stack: err.stack }),
  });
};
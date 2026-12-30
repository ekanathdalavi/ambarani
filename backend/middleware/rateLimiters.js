import { rateLimit } from "express-rate-limit";

// Time constants
const FIFTEEN_MIN = 15 * 60 * 1000;
const ONE_HOUR = 60 * 60 * 1000;

// Common rate limiter function
const make = (windowMs, limit, message, extra = {}) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { success: false, message },
    ...extra,
  });

// Login rate limiter
// Only failed login attempts count
export const loginLimiter = make(
  FIFTEEN_MIN,
  10,
  "Too many login attempts. Please try again in 15 minutes.",
  {
    skipSuccessfulRequests: true,
  }
);

// Admin login rate limiter
export const adminLoginLimiter = make(
  FIFTEEN_MIN,
  5,
  "Too many login attempts. Please try again later.",
  {
    skipSuccessfulRequests: true,
  }
);

// Registration rate limiter
export const registerLimiter = make(
  ONE_HOUR,
  10,
  "Too many sign-ups from this network. Please try again later."
);

// Password reset rate limiter
export const passwordResetLimiter = make(
  ONE_HOUR,
  5,
  "Too many requests. Please try again later."
);

// Newsletter subscription rate limiter
export const newsletterLimiter = make(
  ONE_HOUR,
  5,
  "Too many newsletter subscription requests. Please try again later."
);


export const couponLimiter = make(FIFTEEN_MIN, 10, "Too many coupon attempts. Please try again in a few minutes.", {
  skipSuccessfulRequests: true,
});


export const orderLimiter = make(ONE_HOUR, 60, "Too many checkout attempts. Please try again later.");
export const verifyLimiter = make(FIFTEEN_MIN, 60, "Too many requests. Please try again shortly.");
import { rateLimit } from "express-rate-limit";

const make = (windowMs, limit, message, extra = {}) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { success: false, message },
    ...extra,
  });

const FIFTEEN_MIN = 15 * 60 * 1000;
const ONE_HOUR = 60 * 60 * 1000;

// Only failed attempts count towards the login limits
export const loginLimiter = make(FIFTEEN_MIN, 10, "Too many login attempts. Please try again in 15 minutes.", {
  skipSuccessfulRequests: true,
});
export const adminLoginLimiter = make(FIFTEEN_MIN, 5, "Too many login attempts. Please try again later.", {
  skipSuccessfulRequests: true,
});
export const registerLimiter = make(ONE_HOUR, 10, "Too many sign-ups from this network. Please try again later.");
export const passwordResetLimiter = make(ONE_HOUR, 5, "Too many requests. Please try again later.");
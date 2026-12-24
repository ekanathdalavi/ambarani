import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { COOKIE_NAME, verifyToken } from "../utils/authToken.js";

// Requires a valid login
export const protect = async (req, res, next) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) throw new ApiError(401, "Please log in to continue");

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw new ApiError(401, "Your session has expired. Please log in again.");
  }

  // Always read the current user from the database
  const user = await User.findById(payload.sub);
  if (!user || !user.isActive) throw new ApiError(401, "Please log in to continue");

  // A password change ends every older session
  if (user.passwordChangedAt && payload.iat < Math.floor(user.passwordChangedAt.getTime() / 1000)) {
    throw new ApiError(401, "Your session has expired. Please log in again.");
  }

  req.user = user;
  next();
};

// Requires one of the listed roles. Always use after protect.
export const authorizeRoles =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new ApiError(403, "You do not have permission to do this");
    }
    next();
  };
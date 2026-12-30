import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const COOKIE_NAME = "ambarani_token";

// Admin sessions are deliberately short
const LIFETIME_SECONDS = { customer: 7 * 24 * 60 * 60, admin: 8 * 60 * 60 };
const lifetime = (role) => LIFETIME_SECONDS[role] ?? LIFETIME_SECONDS.customer;

// const cookieOptions = () => ({
//   httpOnly: true, // JavaScript in the browser cannot read this cookie
//   secure: env.NODE_ENV === "production", // HTTPS only when live
//   sameSite: "lax",
//   path: "/",
//   ...(env.COOKIE_DOMAIN && { domain: env.COOKIE_DOMAIN }),
// });



const cookieOptions = () => ({
  httpOnly: true,
  secure: true,
  sameSite: "none",
  path: "/",
  ...(env.COOKIE_DOMAIN && { domain: env.COOKIE_DOMAIN }),
});


// The token holds only the user id. The role is always read from the database.
function signToken(user) {
  return jwt.sign({ sub: user._id.toString() }, env.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: lifetime(user.role),
  });
}

export const verifyToken = (token) =>
  jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] });

export function setAuthCookie(res, user) {
  res.cookie(COOKIE_NAME, signToken(user), {
    ...cookieOptions(),
    maxAge: lifetime(user.role) * 1000,
  });
}

export const clearAuthCookie = (res) => res.clearCookie(COOKIE_NAME, cookieOptions());
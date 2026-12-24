import { matchedData } from "express-validator";
import * as authService from "../services/authService.js";
import { clearAuthCookie, setAuthCookie } from "../utils/authToken.js";

const body = (req) => matchedData(req, { locations: ["body", "params"] });

export const register = async (req, res) => {
  const user = await authService.register(body(req));
  setAuthCookie(res, user);
  res.status(201).json({ success: true, message: "Account created", data: { user } });
};

export const login = async (req, res) => {
  const user = await authService.login({ ...body(req), adminOnly: false });
  setAuthCookie(res, user);
  res.json({ success: true, message: "Logged in", data: { user } });
};

export const adminLogin = async (req, res) => {
  const user = await authService.login({ ...body(req), adminOnly: true });
  setAuthCookie(res, user);
  res.json({ success: true, message: "Logged in", data: { user } });
};

export const logout = (req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: "Logged out" });
};

export const me = (req, res) => {
  res.json({ success: true, data: { user: req.user } });
};

export const forgotPassword = async (req, res) => {
  await authService.requestPasswordReset(body(req).email);
  res.json({
    success: true,
    message: "If an account exists for that email, a password reset link has been sent.",
  });
};

export const resetPassword = async (req, res) => {
  const { token, password } = body(req);
  await authService.resetPassword(token, password);
  res.json({ success: true, message: "Password updated. You can now log in." });
};

export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = body(req);
  const user = await authService.changePassword(req.user._id, currentPassword, newPassword);
  setAuthCookie(res, user); // old sessions end, so give this browser a fresh one
  res.json({ success: true, message: "Password changed", data: { user } });
};
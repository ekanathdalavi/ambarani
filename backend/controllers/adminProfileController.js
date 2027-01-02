import { matchedData } from "express-validator";
import * as auth from "../services/authService.js";
import * as profile from "../services/adminProfileService.js";
import { setAuthCookie } from "../utils/authToken.js";

export const changeEmail = async (req, res) => {
  const { email, currentPassword } = matchedData(req, { locations: ["body"] });
  const user = await profile.changeEmail(req.user._id, email, currentPassword);
  res.json({ success: true, message: "Email updated. Use it the next time you log in.", data: { user } });
};

export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = matchedData(req, { locations: ["body"] });
  const user = await auth.changePassword(req.user._id, currentPassword, newPassword);
  setAuthCookie(res, user); // other devices are logged out, this one stays logged in
  res.json({ success: true, message: "Password changed. Other devices have been logged out.", data: { user } });
};
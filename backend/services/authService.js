import crypto from "crypto";
import bcrypt from "bcryptjs";
import { env } from "../config/env.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { sendPasswordResetEmail } from "./emailService.js";

const ROUNDS = 12;
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
const RESET_MINUTES = 30;
const INVALID_LOGIN = "Invalid email or password";

// A missing account should take as long to reject as a wrong password
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", ROUNDS);

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

export async function register({ name, email, phone, password }) {
  if (await User.exists({ email })) {
    throw new ApiError(409, "An account with this email already exists");
  }
  const passwordHash = await bcrypt.hash(password, ROUNDS);
  // The role is set here and never read from the request: new accounts are always customers
  return User.create({ name, email, phone, passwordHash, role: "customer" });
}

async function recordFailedAttempt(userId) {
  const updated = await User.findByIdAndUpdate(
    userId,
    { $inc: { failedLoginAttempts: 1 } },
    { returnDocument: "after" }
  ).select("+failedLoginAttempts");

  if (updated.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
    await User.updateOne(
      { _id: userId },
      {
        $set: { lockUntil: new Date(Date.now() + LOCK_MINUTES * 60 * 1000), failedLoginAttempts: 0 },
      }
    );
  }
}

export async function login({ email, password, adminOnly = false }) {
  const user = await User.findOne({ email }).select("+passwordHash +failedLoginAttempts +lockUntil");

  if (!user) {
    await bcrypt.compare(password, DUMMY_HASH);
    throw new ApiError(401, INVALID_LOGIN);
  }

  if (user.lockUntil && user.lockUntil > Date.now()) {
    throw new ApiError(429, "Too many failed attempts. Please try again in a few minutes.");
  }

  const passwordOk = await bcrypt.compare(password, user.passwordHash);
  if (!passwordOk) {
    await recordFailedAttempt(user._id);
    throw new ApiError(401, INVALID_LOGIN);
  }

  if (!user.isActive) {
    throw new ApiError(403, "This account has been disabled. Please contact support.");
  }

  // The admin login gives customers the same generic answer as a wrong password
  if (adminOnly && user.role !== "admin") {
    throw new ApiError(401, INVALID_LOGIN);
  }

  if (user.failedLoginAttempts > 0 || user.lockUntil) {
    await User.updateOne({ _id: user._id }, { $set: { failedLoginAttempts: 0 }, $unset: { lockUntil: 1 } });
  }
  return user;
}

export async function requestPasswordReset(email) {
  const user = await User.findOne({ email, isActive: true });
  if (!user) return; // same response either way, so nobody can test which emails exist

  const token = crypto.randomBytes(32).toString("hex");
  await User.updateOne(
    { _id: user._id },
    {
      $set: {
        resetPasswordToken: hashToken(token), // only the hash is stored
        resetPasswordExpires: new Date(Date.now() + RESET_MINUTES * 60 * 1000),
      },
    }
  );

  const resetUrl = `${env.CLIENT_URLS[0]}/reset-password/${token}`;
  sendPasswordResetEmail({ to: user.email, name: user.name, resetUrl, minutes: RESET_MINUTES }).catch(
    async (err) => {
      console.error("Could not send reset email:", err.message);
      await User.updateOne(
        { _id: user._id },
        { $unset: { resetPasswordToken: 1, resetPasswordExpires: 1 } }
      );
    }
  );
}

export async function resetPassword(token, newPassword) {
  const user = await User.findOne({
    resetPasswordToken: hashToken(token),
    resetPasswordExpires: { $gt: new Date() },
    isActive: true,
  });
  if (!user) throw new ApiError(400, "This reset link is invalid or has expired");

  const passwordHash = await bcrypt.hash(newPassword, ROUNDS);
  await User.updateOne(
    { _id: user._id },
    {
      $set: { passwordHash, passwordChangedAt: new Date(), failedLoginAttempts: 0 },
      $unset: { resetPasswordToken: 1, resetPasswordExpires: 1, lockUntil: 1 },
    }
  );
}

export async function changePassword(userId, currentPassword, newPassword) {
  const user = await User.findById(userId).select("+passwordHash");
  if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new ApiError(400, "Current password is incorrect");
  }
  if (currentPassword === newPassword) {
    throw new ApiError(400, "New password must be different from the current one");
  }
  const passwordHash = await bcrypt.hash(newPassword, ROUNDS);
  await User.updateOne({ _id: userId }, { $set: { passwordHash, passwordChangedAt: new Date() } });
  return User.findById(userId);
}
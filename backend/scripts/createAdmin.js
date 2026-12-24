import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { env } from "../config/env.js";
import User from "../models/User.js";

const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = env;

function stop(message) {
  console.error(message);
  process.exit(1);
}

if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
  stop("Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env first.");
}
if (!/^\S+@\S+\.\S+$/.test(ADMIN_EMAIL)) stop("ADMIN_EMAIL is not a valid email address.");

const strong =
  ADMIN_PASSWORD.length >= 12 &&
  /[a-z]/.test(ADMIN_PASSWORD) &&
  /[A-Z]/.test(ADMIN_PASSWORD) &&
  /\d/.test(ADMIN_PASSWORD) &&
  /[^A-Za-z0-9]/.test(ADMIN_PASSWORD);
if (!strong) {
  stop("ADMIN_PASSWORD needs 12+ characters with upper and lower case, a number and a symbol.");
}

try {
  await connectDB();

  if (await User.exists({ role: "admin" })) {
    throw new Error("An admin account already exists. This script will not create another one.");
  }
  if (await User.exists({ email: ADMIN_EMAIL.toLowerCase() })) {
    throw new Error("That email is already registered as a customer. Use a different email for the admin.");
  }

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await User.create({ name: ADMIN_NAME, email: ADMIN_EMAIL, passwordHash, role: "admin" });

  console.log(`Admin account created for ${ADMIN_EMAIL}`);
  console.log("IMPORTANT: now delete the ADMIN_PASSWORD line from backend/.env");
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
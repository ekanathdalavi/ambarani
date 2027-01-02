import bcrypt from "bcryptjs";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

export async function changeEmail(userId, email, currentPassword) {
  const user = await User.findById(userId).select("+passwordHash");
  if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new ApiError(400, "Your current password is not correct");
  }
  if (email === user.email) throw new ApiError(400, "That is already your email address");
  if (await User.exists({ email, _id: { $ne: userId } })) throw new ApiError(409, "That email is already in use");

  user.email = email;
  await user.save(); // a duplicate that sneaks in at the same moment is caught by the unique index
  return user;
}
import User from "../models/User.js";

// phone: undefined = unchanged, "" = remove
export async function updateProfile(userId, { name, phone }) {
  const $set = {};
  const $unset = {};
  if (name !== undefined) $set.name = name;
  if (phone !== undefined) {
    if (phone) $set.phone = phone;
    else $unset.phone = 1;
  }

  const update = {};
  if (Object.keys($set).length) update.$set = $set;
  if (Object.keys($unset).length) update.$unset = $unset;
  if (!Object.keys(update).length) return User.findById(userId);

  return User.findByIdAndUpdate(userId, update, { returnDocument: "after", runValidators: true });
}
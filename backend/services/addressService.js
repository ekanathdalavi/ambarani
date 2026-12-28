import Address from "../models/Address.js";
import ApiError from "../utils/ApiError.js";

const MAX_ADDRESSES = 10;

export const listAddresses = (userId) => Address.find({ user: userId }).sort({ isDefault: -1, updatedAt: -1 });

export async function createAddress(userId, data) {
  const count = await Address.countDocuments({ user: userId });
  if (count >= MAX_ADDRESSES) throw new ApiError(400, `You can save up to ${MAX_ADDRESSES} addresses`);

  const makeDefault = Boolean(data.isDefault) || count === 0; // the first address is always the default
  if (makeDefault) await Address.updateMany({ user: userId }, { $set: { isDefault: false } });
  return Address.create({ ...data, user: userId, isDefault: makeDefault });
}

async function findOwn(userId, id) {
  const address = await Address.findOne({ _id: id, user: userId }); // another customer's address is simply "not found"
  if (!address) throw new ApiError(404, "Address not found");
  return address;
}

export async function updateAddress(userId, id, data) {
  const address = await findOwn(userId, id);
  const { isDefault, ...fields } = data;
  address.set(fields);
  if (isDefault === true && !address.isDefault) {
    await Address.updateMany({ user: userId, _id: { $ne: id } }, { $set: { isDefault: false } });
    address.isDefault = true;
  }
  await address.save();
  return address;
}

export async function setDefaultAddress(userId, id) {
  const address = await findOwn(userId, id);
  await Address.updateMany({ user: userId, _id: { $ne: id } }, { $set: { isDefault: false } });
  address.isDefault = true;
  await address.save();
}

// Old orders keep their own copy of the address, so deleting one is always safe
export async function deleteAddress(userId, id) {
  const address = await findOwn(userId, id);
  await address.deleteOne();
  if (address.isDefault) {
    const next = await Address.findOne({ user: userId }).sort({ updatedAt: -1 });
    if (next) {
      next.isDefault = true;
      await next.save();
    }
  }
}
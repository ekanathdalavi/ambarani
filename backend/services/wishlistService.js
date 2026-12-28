import Product from "../models/Product.js";
import Wishlist from "../models/Wishlist.js";
import ApiError from "../utils/ApiError.js";

export const MAX_WISHLIST = 50;
const OBJECT_ID = /^[a-f\d]{24}$/i;
const visible = { isDeleted: false, status: { $in: ["available", "out_of_stock"] } };

const idsOf = (doc) => (doc?.products ?? []).map(String);

export async function getIds(userId) {
  return idsOf(await Wishlist.findOne({ user: userId }));
}

export async function addProduct(userId, productId) {
  if (!(await Product.exists({ _id: productId, ...visible }))) throw new ApiError(404, "Product not found");

  const current = await getIds(userId);
  if (!current.includes(productId) && current.length >= MAX_WISHLIST) {
    throw new ApiError(400, `Your wishlist can hold up to ${MAX_WISHLIST} pieces`);
  }

  const doc = await Wishlist.findOneAndUpdate(
    { user: userId },
    { $addToSet: { products: productId } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  );
  return idsOf(doc);
}

export async function removeProduct(userId, productId) {
  const doc = await Wishlist.findOneAndUpdate(
    { user: userId },
    { $pull: { products: productId } },
    { returnDocument: "after" }
  );
  return idsOf(doc);
}

// Adds the pieces a visitor saved before logging in
export async function mergeIds(userId, raw) {
  const wanted = [
    ...new Set(
      (Array.isArray(raw) ? raw : [])
        .map((id) => String(id).toLowerCase())
        .filter((id) => OBJECT_ID.test(id))
    ),
  ].slice(0, 100);

  const current = await getIds(userId);
  if (!wanted.length) return current;

  const existing = await Product.find({ _id: { $in: wanted }, ...visible }).select("_id").lean();
  const room = Math.max(0, MAX_WISHLIST - current.length);
  const toAdd = existing
    .map((p) => String(p._id))
    .filter((id) => !current.includes(id))
    .slice(0, room);

  if (!toAdd.length) return current;

  const doc = await Wishlist.findOneAndUpdate(
    { user: userId },
    { $addToSet: { products: { $each: toAdd } } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  );
  return idsOf(doc);
}
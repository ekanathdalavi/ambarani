import Collection from "../models/Collection.js";
import ApiError from "../utils/ApiError.js";

export const listActiveCollections = () => Collection.find({ isActive: true }).sort({ name: 1 });

export async function getActiveCollection(slug) {
  const collection = await Collection.findOne({ slug, isActive: true });
  if (!collection) throw new ApiError(404, "Collection not found");
  return collection;
}
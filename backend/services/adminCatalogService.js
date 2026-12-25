import Category from "../models/Category.js";
import Collection from "../models/Collection.js";
import Product from "../models/Product.js";
import ApiError from "../utils/ApiError.js";
import { normalizeIds } from "../utils/ids.js";
import { uniqueSlug } from "../utils/slugify.js";
import { deleteAssets } from "./mediaService.js";

// Categories and collections work the same way, so one factory builds both
function catalogService({ Model, mediaField, label }) {
  return {
    async create({ name, description, isActive, media }) {
      const slug = await uniqueSlug(Model, name);
      return Model.create({
        name,
        slug,
        description,
        isActive,
        ...(media && { [mediaField]: media }),
      });
    },

    async update(id, { media, ...fields }) {
      const doc = await Model.findById(id);
      if (!doc) throw new ApiError(404, `${label} not found`);

      const oldPublicId = doc[mediaField]?.publicId;
      doc.set(fields);
      if (media !== undefined) doc.set(mediaField, media === null ? undefined : media);
      await doc.save();

      const newPublicId = doc[mediaField]?.publicId;
      if (oldPublicId && oldPublicId !== newPublicId) {
        await deleteAssets([{ publicId: oldPublicId, resourceType: "image" }]);
      }
      return doc;
    },

    async get(id) {
      const doc = await Model.findById(id);
      if (!doc) throw new ApiError(404, `${label} not found`);
      return doc;
    },
  };
}

export const categories = catalogService({ Model: Category, mediaField: "image", label: "Category" });
export const collections = catalogService({ Model: Collection, mediaField: "banner", label: "Collection" });

export async function listCategoriesWithCounts() {
  const [items, counts] = await Promise.all([
    Category.find().sort({ name: 1 }),
    Product.aggregate([
      { $match: { isDeleted: false } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]),
  ]);
  const map = new Map(counts.map((c) => [String(c._id), c.count]));
  return items.map((c) => ({ ...c.toJSON(), productCount: map.get(String(c._id)) ?? 0 }));
}

export async function listCollectionsWithCounts() {
  const [items, counts] = await Promise.all([
    Collection.find().sort({ name: 1 }),
    Product.aggregate([
      { $match: { isDeleted: false } },
      { $unwind: "$collections" },
      { $group: { _id: "$collections", count: { $sum: 1 } } },
    ]),
  ]);
  const map = new Map(counts.map((c) => [String(c._id), c.count]));
  return items.map((c) => ({ ...c.toJSON(), productCount: map.get(String(c._id)) ?? 0 }));
}

export async function deleteCategory(id) {
  const category = await categories.get(id);
  // Counts every product, including soft-deleted ones, so a restored product never loses its category
  const inUse = await Product.countDocuments({ category: id });
  if (inUse > 0) {
    throw new ApiError(
      409,
      `This category still has ${inUse} product(s). Move them to another category first, or deactivate the category instead.`
    );
  }
  await category.deleteOne();
  if (category.image?.publicId) {
    await deleteAssets([{ publicId: category.image.publicId, resourceType: "image" }]);
  }
}

export async function deleteCollection(id) {
  const collection = await collections.get(id);
  await Product.updateMany({ collections: id }, { $pull: { collections: id } });
  await collection.deleteOne();
  if (collection.banner?.publicId) {
    await deleteAssets([{ publicId: collection.banner.publicId, resourceType: "image" }]);
  }
}

// Replaces the full list of products inside a collection
export async function setCollectionProducts(id, productIds) {
  await collections.get(id);
  const ids = normalizeIds(productIds, "productIds", 500) ?? [];

  if (ids.length) {
    const found = await Product.countDocuments({ _id: { $in: ids }, isDeleted: false });
    if (found !== ids.length) throw new ApiError(400, "One of the products does not exist");
  }

  await Product.updateMany({ collections: id }, { $pull: { collections: id } });
  if (ids.length) {
    await Product.updateMany({ _id: { $in: ids } }, { $addToSet: { collections: id } });
  }
  return ids.length;
}
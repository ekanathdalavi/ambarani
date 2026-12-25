import Category from "../models/Category.js";
import Collection from "../models/Collection.js";
import Product from "../models/Product.js";
import ApiError from "../utils/ApiError.js";
import { normalizeIds } from "../utils/ids.js";
import { uniqueSlug } from "../utils/slugify.js";
import { deleteAssets, normalizeImages, normalizeVideos } from "./mediaService.js";

const POPULATE = [
  { path: "category", select: "name slug" },
  { path: "collections", select: "name slug" },
];

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function normalizeSpecs(items) {
  if (items === undefined) return undefined;
  if (!Array.isArray(items) || items.length > 20) throw new ApiError(400, "Up to 20 specifications are allowed");
  return items
    .map((s) => ({
      label: String(s?.label ?? "").trim().slice(0, 50),
      value: String(s?.value ?? "").trim().slice(0, 200),
    }))
    .filter((s) => s.label && s.value);
}

// matched = fields that passed validation. Anything else in the request is ignored,
// so nobody can set soldCount, isDeleted, ratings and similar fields.
export function buildProductPayload(body, matched) {
  const data = { ...matched };
  const images = normalizeImages(body.images);
  const videos = normalizeVideos(body.videos);
  const specifications = normalizeSpecs(body.specifications);
  const collections = normalizeIds(body.collections, "collections");
  if (images !== undefined) data.images = images;
  if (videos !== undefined) data.videos = videos;
  if (specifications !== undefined) data.specifications = specifications;
  if (collections !== undefined) data.collections = collections;
  return data;
}

async function assertReferences(data) {
  if (data.category && !(await Category.exists({ _id: data.category }))) {
    throw new ApiError(400, "That category does not exist");
  }
  if (data.collections?.length) {
    const found = await Collection.countDocuments({ _id: { $in: data.collections } });
    if (found !== data.collections.length) throw new ApiError(400, "One of the collections does not exist");
  }
}

export async function listAdminProducts({ search, category, status, deleted, page = 1, limit = 20 }) {
  const filter = { isDeleted: Boolean(deleted) };
  if (category) filter.category = category;
  if (status) filter.status = status;
  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: rx }, { slug: rx }, { material: rx }];
  }

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate(POPULATE),
    Product.countDocuments(filter),
  ]);

  return {
    products,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function getAdminProduct(id) {
  const product = await Product.findById(id).populate(POPULATE);
  if (!product) throw new ApiError(404, "Product not found");
  return product;
}

export async function createProduct(data) {
  await assertReferences(data);
  const slug = await uniqueSlug(Product, data.name);
  const product = await Product.create({ ...data, slug });
  return product.populate(POPULATE);
}

export async function updateProduct(id, data) {
  const product = await Product.findById(id);
  if (!product) throw new ApiError(404, "Product not found");
  await assertReferences(data);

  const before = [
    ...product.images.map((i) => ({ publicId: i.publicId, resourceType: "image" })),
    ...product.videos.map((v) => ({ publicId: v.publicId, resourceType: "video" })),
  ];

  product.set(data); // keeps the slug stable, so product links never break
  await product.save(); // runs every model rule, including "price cannot exceed MRP"

  // Media removed in this edit is deleted from Cloudinary to save space
  const kept = new Set([...product.images.map((i) => i.publicId), ...product.videos.map((v) => v.publicId)]);
  await deleteAssets(before.filter((m) => !kept.has(m.publicId)));

  return product.populate(POPULATE);
}

// Soft delete: hidden from customers, but old orders and the files stay intact
export async function softDeleteProduct(id) {
  const product = await Product.findByIdAndUpdate(
    id,
    { $set: { isDeleted: true, deletedAt: new Date(), isFeatured: false } },
    { returnDocument: "after" }
  );
  if (!product) throw new ApiError(404, "Product not found");
  return product;
}

export async function restoreProduct(id) {
  const product = await Product.findByIdAndUpdate(
    id,
    { $set: { isDeleted: false }, $unset: { deletedAt: 1 } },
    { returnDocument: "after" }
  );
  if (!product) throw new ApiError(404, "Product not found");
  return product;
}
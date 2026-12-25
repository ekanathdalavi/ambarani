import { matchedData } from "express-validator";
import * as catalog from "../services/adminCatalogService.js";
import { normalizeSingleImage } from "../services/mediaService.js";

const fields = (req) => matchedData(req, { locations: ["body"] });

// ---- Categories ----
export const listCategories = async (req, res) => {
  res.json({ success: true, data: { categories: await catalog.listCategoriesWithCounts() } });
};

export const createCategory = async (req, res) => {
  const category = await catalog.categories.create({
    ...fields(req),
    media: normalizeSingleImage(req.body.image) ?? undefined,
  });
  res.status(201).json({ success: true, message: "Category created", data: { category } });
};

export const updateCategory = async (req, res) => {
  const category = await catalog.categories.update(req.params.id, {
    ...fields(req),
    media: normalizeSingleImage(req.body.image),
  });
  res.json({ success: true, message: "Category updated", data: { category } });
};

export const deleteCategory = async (req, res) => {
  await catalog.deleteCategory(req.params.id);
  res.json({ success: true, message: "Category deleted" });
};

// ---- Collections ----
export const listCollections = async (req, res) => {
  res.json({ success: true, data: { collections: await catalog.listCollectionsWithCounts() } });
};

export const createCollection = async (req, res) => {
  const collection = await catalog.collections.create({
    ...fields(req),
    media: normalizeSingleImage(req.body.banner) ?? undefined,
  });
  res.status(201).json({ success: true, message: "Collection created", data: { collection } });
};

export const updateCollection = async (req, res) => {
  const collection = await catalog.collections.update(req.params.id, {
    ...fields(req),
    media: normalizeSingleImage(req.body.banner),
  });
  res.json({ success: true, message: "Collection updated", data: { collection } });
};

export const deleteCollection = async (req, res) => {
  await catalog.deleteCollection(req.params.id);
  res.json({ success: true, message: "Collection deleted" });
};

export const setCollectionProducts = async (req, res) => {
  const count = await catalog.setCollectionProducts(req.params.id, req.body.productIds);
  res.json({ success: true, message: `Collection now has ${count} product(s)` });
};
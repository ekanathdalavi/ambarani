import { matchedData } from "express-validator";
import ApiError from "../utils/ApiError.js";
import * as productService from "../services/productService.js";

// GET /api/products
export const getProducts = async (req, res) => {
  const filters = matchedData(req, { locations: ["query"] });
  const data = await productService.listProducts(filters);
  res.json({ success: true, data });
};

// GET /api/products/:slug
export const getProduct = async (req, res) => {
  const { slug } = matchedData(req, { locations: ["params"] });
  const product = await productService.getProductBySlug(slug);
  if (!product) throw new ApiError(404, "Product not found");
  res.json({ success: true, data: { product } });
};

// GET /api/products/:slug/related
export const getRelated = async (req, res) => {
  const { slug } = matchedData(req, { locations: ["params"] });
  const product = await productService.getProductBySlug(slug);
  if (!product) throw new ApiError(404, "Product not found");
  const products = await productService.getRelatedProducts(product);
  res.json({ success: true, data: { products } });
};
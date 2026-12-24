import * as productService from "../services/productService.js";

// GET /api/categories
export const getCategories = async (req, res) => {
  const categories = await productService.listCategories();
  res.json({ success: true, data: { categories } });
};
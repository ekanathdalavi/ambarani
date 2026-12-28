import Category from "../models/Category.js";
import Collection from "../models/Collection.js";
import Product from "../models/Product.js";

const sortMap = {
  newest: { createdAt: -1 },
  popular: { soldCount: -1, createdAt: -1 },
  "price-asc": { price: 1 },
  "price-desc": { price: -1 },
};

// Customers never see deleted, hidden or discontinued products
const publicFilter = { isDeleted: false, status: { $in: ["available", "out_of_stock"] } };

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function listProducts({
  search,
  category,
  collection,
  minPrice,
  maxPrice,
  availability,
  featured,
  newArrival,
  ids = [],
  sort = "newest",
  page = 1,
  limit = 12,
}) {
  const filter = { ...publicFilter };
  const empty = { products: [], pagination: { page, limit, total: 0, totalPages: 1 } };

  if (category) {
    const cat = await Category.findOne({ slug: category, isActive: true }).select("_id");
    if (!cat) return empty;
    filter.category = cat._id;
  }

  if (collection) {
    const col = await Collection.findOne({ slug: collection, isActive: true }).select("_id");
    if (!col) return empty;
    filter.collections = col._id;
  }

  if (availability === "in-stock") {
    filter.status = "available";
    filter.stock = { $gt: 0 };
  }

  if (ids?.length) filter._id = { $in: ids };

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }

  if (featured) filter.isFeatured = true;
  if (newArrival) filter.isNewArrival = true;

  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: rx }, { material: rx }, { description: rx }];
  }

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort(sortMap[sort] ?? sortMap.newest)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("category", "name slug"),
    Product.countDocuments(filter),
  ]);

  return {
    products,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function getProductBySlug(slug) {
  return Product.findOne({ slug, ...publicFilter })
    .populate("category", "name slug")
    .populate("collections", "name slug");
}

export async function getRelatedProducts(product, count = 4) {
  const categoryId = product.category?._id ?? product.category;

  const sameCategory = await Product.find({
    ...publicFilter,
    _id: { $ne: product._id },
    category: categoryId,
  })
    .sort({ soldCount: -1 })
    .limit(count)
    .populate("category", "name slug");

  if (sameCategory.length >= count) return sameCategory;

  const exclude = [product._id, ...sameCategory.map((p) => p._id)];
  const others = await Product.find({ ...publicFilter, _id: { $nin: exclude } })
    .sort({ soldCount: -1 })
    .limit(count - sameCategory.length)
    .populate("category", "name slug");

  return [...sameCategory, ...others];
}

export async function listCategories() {
  return Category.find({ isActive: true }).sort({ name: 1 });
}
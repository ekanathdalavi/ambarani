import { categories, products } from "../data/sampleData.js";

const categoryName = (slug) => categories.find((c) => c.slug === slug)?.name ?? slug;

const sorters = {
  newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  popular: (a, b) => b.soldCount - a.soldCount,
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
};

// These are async on purpose: in Phase 7 they will query MongoDB
export async function listProducts({
  search,
  category,
  minPrice,
  maxPrice,
  availability,
  sort = "newest",
  page = 1,
  limit = 12,
}) {
  const term = search?.toLowerCase();

  const list = products.filter((p) => {
    if (category && p.category !== category) return false;
    if (availability === "in-stock" && p.stock <= 0) return false;
    if (minPrice !== undefined && p.price < minPrice) return false;
    if (maxPrice !== undefined && p.price > maxPrice) return false;
    if (term) {
      const text = `${p.name} ${p.material} ${categoryName(p.category)}`.toLowerCase();
      if (!text.includes(term)) return false;
    }
    return true;
  });

  list.sort(sorters[sort] ?? sorters.newest);

  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;

  return {
    products: list.slice(start, start + limit),
    pagination: { page, limit, total, totalPages },
  };
}

export async function getProductBySlug(slug) {
  return products.find((p) => p.slug === slug) ?? null;
}

export async function getRelatedProducts(product, count = 4) {
  const others = products.filter((p) => p.id !== product.id);
  const sameCategory = others.filter((p) => p.category === product.category);
  const rest = others.filter((p) => p.category !== product.category);
  return [...sameCategory, ...rest].slice(0, count);
}

export async function listCategories() {
  return categories;
}
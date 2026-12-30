// Slugs must match the categories in your database (the seed script in Step 8 creates them)
export const NAV_CATEGORIES = [
  { label: "Necklaces", slug: "necklaces" },
  { label: "Chokers", slug: "chokers" },
  { label: "Bangles", slug: "bangles" },
  { label: "Earrings", slug: "earrings" },
  { label: "Nath", slug: "nath" },
  { label: "Mangalsutra", slug: "mangalsutra" },
];

// No overlaps: ₹1,000 belongs to "₹1,000 – ₹2,500" and ₹2,500 belongs to it too, so "Above ₹2,500" starts just after
export const PRICE_RANGES = [
  { label: "Under ₹500", min: "", max: "499.99" },
  { label: "₹500 – ₹1,000", min: "500", max: "999.99" },
  { label: "₹1,000 – ₹2,500", min: "1000", max: "2500" },
  { label: "Above ₹2,500", min: "2500.01", max: "" },
];

export const categoryLink = (slug) => `/shop?category=${slug}`;

export const priceLink = (range) => {
  const params = new URLSearchParams();
  if (range.min) params.set("minPrice", range.min);
  if (range.max) params.set("maxPrice", range.max);
  return `/shop?${params}`;
};
// ============================================================
// AMBARANI sample data (temporary, replaced by the database in Phase 6+)
// ============================================================

// ---------- Images ----------
// Loads every image directly inside src/assets
const files = import.meta.glob("../assets/*.{jpg,jpeg,png,webp}", {
  eager: true,
  import: "default",
});

const img = (name) => {
  const file = files[`../assets/${name}`];
  if (!file) console.warn(`Photo not found in src/assets: ${name}`);
  return file;
};

// ---------- Videos ----------
// Put .mp4 files in src/assets/videos/ and use vid("file-name.mp4")
const videoFiles = import.meta.glob("../assets/videos/*.{mp4,mov,webm}", {
  eager: true,
  import: "default",
});
export const vid = (name) => videoFiles[`../assets/videos/${name}`];

// ✏️ YOUR PHOTOS (first photo = main photo).
// Each name must appear ONCE. To give a product more photos, put them in the same list,
// e.g. templeHaram: ["ambarani_2.jpeg", "ambarani_3.jpeg"],
const photos = {
  templeHaram:   ["ambarani_2.jpeg"],
  lakshmiChoker: ["ambarani_4.jpeg", "ambarani_5.jpeg", "ambarani_6.jpeg"],
  rubyPearl:     ["ambarani_7.jpeg"],
  pearlHaar:     ["ambarani_8.jpeg", "ambarani_9.jpeg", "ambarani_10.jpeg"],
  floralCz:      ["ambarani_9.jpeg"],
  layeredBead:   ["ambarani_12.jpeg", "ambarani_14.jpeg"],
  lakshmiCoin:   ["ambarani_15.jpeg"],
  templeCombo:   ["ambarani_17.jpeg", "ambarani_18.jpeg"],
  peacockCoral:  ["ambarani_19.jpeg"],
  kundanSet:     ["ambarani_10.jpeg"],
};

const pick = (names) => names.map(img).filter(Boolean);

// ---------- Categories ----------
export const categories = [
  { name: "Necklace Sets", slug: "necklace-sets", image: img(photos.lakshmiChoker[0]) },
  { name: "Earrings", slug: "earrings", image: img(photos.peacockCoral[0]) },
  { name: "Bridal Jewellery", slug: "bridal-jewellery", image: img(photos.templeCombo[0]) },
  { name: "Traditional Jewellery", slug: "traditional-jewellery", image: img(photos.templeHaram[0]) },
  { name: "Party Wear", slug: "party-wear-jewellery", image: img(photos.rubyPearl[0]) },
  { name: "Daily Wear", slug: "daily-wear-jewellery", image: img(photos.floralCz[0]) },
  { name: "Kundan Sets", slug: "kundan-sets", image: img(photos.kundanSet[0]) },
];

// ---------- Products ----------
// SAMPLE DATA: prices are placeholders. Replaced by the real database in Phase 6+.
const baseProducts = [
  {
    id: "p1", slug: "antique-temple-haram-set", name: "Antique Temple Haram Set",
    category: "traditional-jewellery", price: 1499, mrp: 2199, stock: 10,
    material: "Antique gold-tone with kemp stones",
    images: pick(photos.templeHaram),
    // Sample video for testing the gallery. Later use: url: vid("my-video.mp4")
    videos: [
      {
        title: "Showcase video",
        url: vid("my-video.mp4"),
      },
    ],
    isFeatured: true, isNew: false, isBestSeller: true,
  },
  {
    id: "p2", slug: "lakshmi-temple-choker-set", name: "Lakshmi Temple Choker Set",
    category: "necklace-sets", price: 1299, mrp: 1899, stock: 8,
    material: "Antique gold-tone with kemp stones",
    images: pick(photos.lakshmiChoker),
    isFeatured: true, isNew: false, isBestSeller: true,
  },
  {
    id: "p3", slug: "ruby-pearl-drop-choker", name: "Ruby Pearl Drop Choker",
    category: "party-wear-jewellery", price: 899, mrp: 1299, stock: 12,
    material: "Gold-tone with ruby stones and pearls",
    images: pick(photos.rubyPearl),
    isFeatured: false, isNew: true, isBestSeller: false,
  },
  {
    id: "p4", slug: "maharashtrian-pearl-haar-set", name: "Maharashtrian Pearl Haar Set",
    category: "bridal-jewellery", price: 1799, mrp: 2499, stock: 5,
    material: "Gold-tone with pearls and kemp stones",
    images: pick(photos.pearlHaar),
    isFeatured: true, isNew: false, isBestSeller: false,
  },
  {
    id: "p5", slug: "floral-cz-pearl-necklace", name: "Floral CZ Pearl Necklace",
    category: "daily-wear-jewellery", price: 749, mrp: 1099, stock: 20,
    material: "Gold-tone with CZ, coloured stones and pearls",
    images: pick(photos.floralCz),
    isFeatured: false, isNew: true, isBestSeller: false,
  },
  {
    id: "p6", slug: "three-layer-antique-bead-necklace", name: "Three-Layer Antique Bead Necklace",
    category: "necklace-sets", price: 1099, mrp: 1599, stock: 7,
    material: "Antique gold-tone beads",
    images: pick(photos.layeredBead),
    isFeatured: false, isNew: true, isBestSeller: false,
  },
  {
    id: "p7", slug: "lakshmi-kasu-coin-choker", name: "Lakshmi Kasu Coin Choker",
    category: "traditional-jewellery", price: 1199, mrp: 1699, stock: 15,
    material: "Antique gold-tone",
    images: pick(photos.lakshmiCoin),
    isFeatured: false, isNew: false, isBestSeller: true,
  },
  {
    id: "p8", slug: "temple-haram-choker-combo", name: "Temple Haram & Choker Combo",
    category: "bridal-jewellery", price: 2499, mrp: 3499, stock: 3,
    material: "Antique gold-tone with kemp stones",
    images: pick(photos.templeCombo),
    isFeatured: true, isNew: false, isBestSeller: true,
  },
  {
    id: "p9", slug: "peacock-coral-pendant-set", name: "Peacock Coral Pendant Set",
    category: "earrings", price: 999, mrp: 1499, stock: 6,
    material: "Gold-tone with CZ, coral and green stones",
    images: pick(photos.peacockCoral),
    isFeatured: false, isNew: true, isBestSeller: false,
  },
  {
    id: "p10", slug: "kundan-sets", name: "Kundan Sets",
    category: "traditional-jewellery", price: 1999, mrp: 2999, stock: 8,
    material: "Antique gold-tone with emerald and ruby stones",
    images: pick(photos.kundanSet),
    isFeatured: true, isNew: false, isBestSeller: true,
  },
  {
    id: "p11", slug: "floral-cz-earrings", name: "Floral CZ Earrings",
    category: "daily-wear-jewellery", price: 499, mrp: 799, stock: 25,
    material: "Gold-tone with CZ and coloured stones",
    images: pick(photos.floralCz),
    isFeatured: false, isNew: true, isBestSeller: false,
  },
  {
    id: "p12", slug: "kundan-necklace-set", name: "Kundan Necklace Set",
    category: "necklace-sets", price: 1599, mrp: 2399, stock: 10,
    material: "Antique gold-tone with kundan stones",
    images: pick(photos.kundanSet),
    isFeatured: false, isNew: true, isBestSeller: false,
  },
  {
    id: "p13", slug: "temple-haram-necklace-set", name: "Temple Haram Necklace Set",
    category: "bridal-jewellery", price: 2199, mrp: 3199, stock: 5,
    material: "Antique gold-tone with kemp stones",
    images: pick(photos.templeHaram),
    isFeatured: true, isNew: false, isBestSeller: true,
  },
  {
    id: "p14", slug: "lakshmi-temple-choker-set-2", name: "Lakshmi Temple Choker Set 2",
    category: "necklace-sets", price: 1399, mrp: 2099, stock: 8,
    material: "Antique gold-tone with kemp stones",
    images: pick(photos.lakshmiChoker),
    isFeatured: true, isNew: false, isBestSeller: true,
  },
];

// Fills in extra fields every product needs (any of them can be overridden per product)
export const products = baseProducts.map((p, index) => ({
  description: `${p.name} from the AMBARANI collection. Crafted in ${p.material.toLowerCase()}, designed to be worn with traditional and festive outfits.`,
  specifications: [],
  videos: [],
  soldCount: p.isBestSeller ? 100 - index * 5 : 20 - index,
  createdAt: new Date(2026, 10, 1 + index + (p.isNew ? 30 : 0)).toISOString(),
  ...p,
}));

// ---------- Testimonials ----------
// SAMPLE: replace with real customer feedback before launch
export const testimonials = [
  { name: "Customer name", city: "City", text: "Replace this with a real review from your customers." },
  { name: "Customer name", city: "City", text: "Replace this with a real review from your customers." },
  { name: "Customer name", city: "City", text: "Replace this with a real review from your customers." },
];

// ---------- Homepage slider ----------
// Photos shown in the slider (must stay AFTER `products` above)
const slideProductSlugs = [
  "temple-haram-choker-combo",
  "lakshmi-temple-choker-set",
  "maharashtrian-pearl-haar-set",
  "antique-temple-haram-set",
  "three-layer-antique-bead-necklace",
];

export const heroSlides = [
  {
    image: img("ambarani_13.jpeg"),
    alt: "Traditional jewellery worn with a Paithani saree",
    to: "/shop",
  },
  ...slideProductSlugs
    .map((slug) => products.find((p) => p.slug === slug))
    .filter((p) => p && p.images[0])
    .map((p) => ({ image: p.images[0], alt: p.name, to: `/product/${p.slug}` })),
].filter((s) => s.image);

// ---------- Helpers ----------
export const getCategoryName = (slug) =>
  categories.find((c) => c.slug === slug)?.name ?? slug;

export const getProductBySlug = (slug) => products.find((p) => p.slug === slug);
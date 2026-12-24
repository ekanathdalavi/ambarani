// TEMPORARY: moves into MongoDB in Phase 7.
// Images are file names only. Real image URLs come with Cloudinary in Phase 9.

export const categories = [
  { name: "Necklace Sets", slug: "necklace-sets" },
  { name: "Earrings", slug: "earrings" },
  { name: "Bridal Jewellery", slug: "bridal-jewellery" },
  { name: "Traditional Jewellery", slug: "traditional-jewellery" },
  { name: "Party Wear Jewellery", slug: "party-wear-jewellery" },
  { name: "Daily Wear Jewellery", slug: "daily-wear-jewellery" },
  { name: "Kundan Sets", slug: "kundan-sets" },
];

const base = [
  { id: "p1", slug: "antique-temple-haram-set", name: "Antique Temple Haram Set", category: "traditional-jewellery", price: 1499, mrp: 2199, stock: 10, material: "Antique gold-tone with kemp stones", images: ["ambarani_2.jpeg"], isFeatured: true, isNew: false, isBestSeller: true },
  { id: "p2", slug: "lakshmi-temple-choker-set", name: "Lakshmi Temple Choker Set", category: "necklace-sets", price: 1299, mrp: 1899, stock: 8, material: "Antique gold-tone with kemp stones", images: ["ambarani_4.jpeg", "ambarani_5.jpeg", "ambarani_6.jpeg"], isFeatured: true, isNew: false, isBestSeller: true },
  { id: "p3", slug: "ruby-pearl-drop-choker", name: "Ruby Pearl Drop Choker", category: "party-wear-jewellery", price: 899, mrp: 1299, stock: 12, material: "Gold-tone with ruby stones and pearls", images: ["ambarani_7.jpeg"], isFeatured: false, isNew: true, isBestSeller: false },
  { id: "p4", slug: "maharashtrian-pearl-haar-set", name: "Maharashtrian Pearl Haar Set", category: "bridal-jewellery", price: 1799, mrp: 2499, stock: 5, material: "Gold-tone with pearls and kemp stones", images: ["ambarani_8.jpeg", "ambarani_9.jpeg", "ambarani_10.jpeg"], isFeatured: true, isNew: false, isBestSeller: false },
  { id: "p5", slug: "floral-cz-pearl-necklace", name: "Floral CZ Pearl Necklace", category: "daily-wear-jewellery", price: 749, mrp: 1099, stock: 20, material: "Gold-tone with CZ, coloured stones and pearls", images: ["ambarani_9.jpeg"], isFeatured: false, isNew: true, isBestSeller: false },
  { id: "p6", slug: "three-layer-antique-bead-necklace", name: "Three-Layer Antique Bead Necklace", category: "necklace-sets", price: 1099, mrp: 1599, stock: 7, material: "Antique gold-tone beads", images: ["ambarani_12.jpeg", "ambarani_14.jpeg"], isFeatured: false, isNew: true, isBestSeller: false },
  { id: "p7", slug: "lakshmi-kasu-coin-choker", name: "Lakshmi Kasu Coin Choker", category: "traditional-jewellery", price: 1199, mrp: 1699, stock: 15, material: "Antique gold-tone", images: ["ambarani_15.jpeg"], isFeatured: false, isNew: false, isBestSeller: true },
  { id: "p8", slug: "temple-haram-choker-combo", name: "Temple Haram & Choker Combo", category: "bridal-jewellery", price: 2499, mrp: 3499, stock: 3, material: "Antique gold-tone with kemp stones", images: ["ambarani_17.jpeg", "ambarani_18.jpeg"], isFeatured: true, isNew: false, isBestSeller: true },
  { id: "p9", slug: "peacock-coral-pendant-set", name: "Peacock Coral Pendant Set", category: "earrings", price: 999, mrp: 1499, stock: 6, material: "Gold-tone with CZ, coral and green stones", images: ["ambarani_19.jpeg"], isFeatured: false, isNew: true, isBestSeller: false },
  { id: "p10", slug: "kundan-sets", name: "Kundan Sets", category: "kundan-sets", price: 1999, mrp: 2999, stock: 8, material: "Antique gold-tone with emerald and ruby stones", images: ["ambarani_10.jpeg"], isFeatured: true, isNew: false, isBestSeller: true },
  { id: "p11", slug: "floral-cz-earrings", name: "Floral CZ Earrings", category: "daily-wear-jewellery", price: 499, mrp: 799, stock: 25, material: "Gold-tone with CZ and coloured stones", images: ["ambarani_9.jpeg"], isFeatured: false, isNew: true, isBestSeller: false },
  { id: "p12", slug: "kundan-necklace-set", name: "Kundan Necklace Set", category: "necklace-sets", price: 1599, mrp: 2399, stock: 10, material: "Antique gold-tone with kundan stones", images: ["ambarani_10.jpeg"], isFeatured: false, isNew: true, isBestSeller: false },
  { id: "p13", slug: "temple-haram-necklace-set", name: "Temple Haram Necklace Set", category: "bridal-jewellery", price: 2199, mrp: 3199, stock: 5, material: "Antique gold-tone with kemp stones", images: ["ambarani_2.jpeg"], isFeatured: true, isNew: false, isBestSeller: true },
  { id: "p14", slug: "lakshmi-temple-choker-set-2", name: "Lakshmi Temple Choker Set 2", category: "necklace-sets", price: 1399, mrp: 2099, stock: 8, material: "Antique gold-tone with kemp stones", images: ["ambarani_4.jpeg", "ambarani_5.jpeg", "ambarani_6.jpeg"], isFeatured: true, isNew: false, isBestSeller: true },
];

export const products = base.map((p, index) => ({
  description: `${p.name} from the AMBARANI collection. Crafted in ${p.material.toLowerCase()}, designed to be worn with traditional and festive outfits.`,
  specifications: [],
  videos: [],
  soldCount: p.isBestSeller ? 100 - index * 5 : 20 - index,
  createdAt: new Date(2026, 10, 1 + index + (p.isNew ? 30 : 0)).toISOString(),
  ...p,
}));
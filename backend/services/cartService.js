import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import ApiError from "../utils/ApiError.js";

export const MAX_QTY = 10; // per item
export const MAX_LINES = 30; // different items per cart
const OBJECT_ID = /^[a-f\d]{24}$/i;

// Accepts anything from the browser, keeps only valid { productId, quantity } pairs
export function cleanItems(raw) {
  if (!Array.isArray(raw)) return [];
  const merged = new Map();
  for (const item of raw.slice(0, 100)) {
    const id = typeof item?.productId === "string" ? item.productId.toLowerCase() : "";
    const qty = Number(item?.quantity);
    if (!OBJECT_ID.test(id) || !Number.isInteger(qty) || qty < 1) continue;
    merged.set(id, Math.min((merged.get(id) ?? 0) + qty, MAX_QTY));
  }
  return [...merged].slice(0, MAX_LINES).map(([productId, quantity]) => ({ productId, quantity }));
}

function primaryImage(images = []) {
  const sorted = [...images].sort((a, b) => a.order - b.order);
  return (sorted.find((i) => i.isPrimary) ?? sorted[0])?.url ?? null;
}

// Turns [{productId, quantity}] into priced lines. Prices and stock come ONLY from the database.
export async function priceItems(rawItems) {
  const items = cleanItems(rawItems);
  const products = await Product.find({ _id: { $in: items.map((i) => i.productId) } })
    .select("name slug price mrp stock status isDeleted images")
    .lean();
  const byId = new Map(products.map((p) => [String(p._id), p]));

  const lines = [];
  for (const { productId, quantity } of items) {
    const p = byId.get(productId);
    if (!p) continue; // the product no longer exists at all

    const hidden = p.isDeleted || ["hidden", "discontinued"].includes(p.status);
    const available = !hidden && p.status === "available" && p.stock > 0;
    const maxQuantity = available ? Math.min(p.stock, MAX_QTY) : 0;
    const qty = available ? Math.min(quantity, maxQuantity) : quantity;

    let issue = null;
    if (hidden) issue = "No longer available";
    else if (!available) issue = "Sold out";
    else if (quantity > maxQuantity) issue = `Quantity reduced to ${maxQuantity} (all we have in stock)`;

    lines.push({
      productId,
      slug: p.slug,
      name: p.name,
      image: primaryImage(p.images),
      price: p.price,
      mrp: p.mrp,
      stock: p.stock,
      quantity: qty,
      maxQuantity,
      available,
      issue,
      lineTotal: available ? p.price * qty : 0,
    });
  }

  const live = lines.filter((l) => l.available);
  return {
    items: lines,
    itemCount: live.reduce((s, l) => s + l.quantity, 0),
    subtotal: live.reduce((s, l) => s + l.lineTotal, 0),
    savings: live.reduce((s, l) => s + Math.max(0, l.mrp - l.price) * l.quantity, 0),
    hasUnavailable: lines.some((l) => !l.available),
  };
}

// Prices a saved cart, and tidies it: removes deleted products, lowers quantities to the stock limit
async function pricedFromCart(cart) {
  const priced = await priceItems(cart.items.map((i) => ({ productId: String(i.product), quantity: i.quantity })));
  const lineById = new Map(priced.items.map((l) => [l.productId, l]));

  let changed = false;
  const next = [];
  for (const item of cart.items) {
    const line = lineById.get(String(item.product));
    if (!line) {
      changed = true;
      continue;
    }
    if (line.quantity !== item.quantity) changed = true;
    next.push({ product: item.product, quantity: line.quantity });
  }
  if (changed) {
    cart.items = next;
    await cart.save().catch(() => {}); // tidying is best effort
  }
  return priced;
}

// Loads the cart, applies a change, saves. Retries if two requests edit the cart at the same moment.
async function mutateCart(userId, mutator) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const cart = (await Cart.findOne({ user: userId })) ?? new Cart({ user: userId, items: [] });
      await mutator(cart);
      await cart.save();
      return await pricedFromCart(cart);
    } catch (err) {
      if (err.name === "VersionError" || err.code === 11000) continue;
      throw err;
    }
  }
  throw new ApiError(409, "Your cart changed while updating. Please try again.");
}

async function findAvailable(productId) {
  const product = await Product.findOne({
    _id: productId,
    isDeleted: false,
    status: "available",
    stock: { $gt: 0 },
  }).select("stock");
  if (!product) throw new ApiError(409, "Sorry, this piece is sold out or no longer available");
  return product;
}

export async function getCart(userId) {
  const cart = await Cart.findOne({ user: userId });
  return cart ? pricedFromCart(cart) : priceItems([]);
}

export const addItem = (userId, productId, quantity = 1) =>
  mutateCart(userId, async (cart) => {
    const product = await findAvailable(productId);
    const limit = Math.min(product.stock, MAX_QTY);
    const existing = cart.items.find((i) => String(i.product) === productId);
    const current = existing?.quantity ?? 0;

    if (current >= limit) {
      throw new ApiError(409, `You already have the maximum available (${limit}) in your cart`);
    }
    if (!existing && cart.items.length >= MAX_LINES) {
      throw new ApiError(400, "Your cart is full. Please check out or remove an item first.");
    }

    const next = Math.min(current + quantity, limit);
    if (existing) existing.quantity = next;
    else cart.items.push({ product: productId, quantity: next });
  });

export const setItemQuantity = (userId, productId, quantity) =>
  mutateCart(userId, async (cart) => {
    const item = cart.items.find((i) => String(i.product) === productId);
    if (!item) throw new ApiError(404, "That item is not in your cart");
    const product = await findAvailable(productId);
    item.quantity = Math.min(quantity, product.stock, MAX_QTY);
  });

export const removeItem = (userId, productId) =>
  mutateCart(userId, async (cart) => {
    cart.items = cart.items.filter((i) => String(i.product) !== productId);
  });

export const clearCart = (userId) =>
  mutateCart(userId, async (cart) => {
    cart.items = [];
  });

// Adds the items a visitor collected before logging in
export const mergeItems = (userId, raw) => {
  const guest = cleanItems(raw);
  return mutateCart(userId, async (cart) => {
    if (!guest.length) return;
    const products = await Product.find({
      _id: { $in: guest.map((g) => g.productId) },
      isDeleted: false,
      status: "available",
      stock: { $gt: 0 },
    })
      .select("stock")
      .lean();
    const stockOf = new Map(products.map((p) => [String(p._id), p.stock]));

    for (const { productId, quantity } of guest) {
      const stock = stockOf.get(productId);
      if (!stock) continue;
      const limit = Math.min(stock, MAX_QTY);
      const existing = cart.items.find((i) => String(i.product) === productId);
      if (existing) existing.quantity = Math.min(existing.quantity + quantity, limit);
      else if (cart.items.length < MAX_LINES) cart.items.push({ product: productId, quantity: Math.min(quantity, limit) });
    }
  });
};
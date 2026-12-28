export const MAX_QTY = 10; // keep in step with the backend
export const MAX_LINES = 30;
export const MAX_WISHLIST = 50;

export const EMPTY_CART = { items: [], itemCount: 0, subtotal: 0, savings: 0, hasUnavailable: false };

// Re-adds up a cart after a local change, so guests see totals update instantly
export function recalc(cart) {
  const items = cart.items.map((l) => ({ ...l, lineTotal: l.available ? l.price * l.quantity : 0 }));
  const live = items.filter((l) => l.available);
  return {
    ...cart,
    items,
    itemCount: live.reduce((s, l) => s + l.quantity, 0),
    subtotal: live.reduce((s, l) => s + l.lineTotal, 0),
    savings: live.reduce((s, l) => s + Math.max(0, l.mrp - l.price) * l.quantity, 0),
    hasUnavailable: items.some((l) => !l.available),
  };
}
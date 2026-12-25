import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const KEY = "ambarani_cart";
const OBJECT_ID = /^[a-f\d]{24}$/i;

function load() {
  try {
    const items = JSON.parse(localStorage.getItem(KEY)) || [];
    // Drops entries left over from the old sample data
    return items.filter((i) => OBJECT_ID.test(i.productId) && i.quantity > 0);
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  // Only productId + quantity are stored, never prices. Prices always come from the server.
  const [items, setItems] = useState(load);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = (product, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === product._id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product._id
            ? { ...i, quantity: Math.min(i.quantity + quantity, product.stock) }
            : i
        );
      }
      return [...prev, { productId: product._id, quantity: Math.min(quantity, product.stock) }];
    });
  };

  const count = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);

  return <CartContext.Provider value={{ items, count, addToCart }}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
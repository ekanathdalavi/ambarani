import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import * as cartApi from "../services/cartService";
import { EMPTY_CART, MAX_LINES, MAX_QTY, recalc } from "../utils/cart";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);
const KEY = "ambarani_cart";
const OBJECT_ID = /^[a-f\d]{24}$/i;

// The cart a visitor builds before logging in. Only ids and quantities are stored, never prices.
function loadGuest() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY)) || [];
    return raw
      .filter((i) => OBJECT_ID.test(i?.productId) && Number.isInteger(i.quantity) && i.quantity > 0)
      .map((i) => ({ productId: i.productId, quantity: Math.min(i.quantity, MAX_QTY) }));
  } catch {
    return [];
  }
}

const itemsOf = (cart) => cart.items.map((l) => ({ productId: l.productId, quantity: l.quantity }));

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const userId = user?._id ?? null;

  const [items, setItems] = useState(loadGuest); // [{ productId, quantity }]
  const [cart, setCart] = useState(null); // priced cart from the server
  const [cartLoading, setCartLoading] = useState(false);
  const [cartError, setCartError] = useState("");
  const [syncedUser, setSyncedUser] = useState(null);
  const syncRef = useRef(null);
  const requestRef = useRef(0);

  const ready = !authLoading && (!userId || syncedUser === userId);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  const itemsKey = userId ? "" : JSON.stringify(items);

  // Guests: keep the browser copy up to date
  useEffect(() => {
    if (!authLoading && !userId) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, userId, authLoading]);

  const applyServerCart = useCallback((serverCart) => {
    setCart(serverCart);
    setItems(itemsOf(serverCart));
    setCartError("");
  }, []);

  // On login: merge the guest cart into the account cart. On logout: start empty.
  useEffect(() => {
    if (authLoading) return;

    if (userId) {
      if (syncRef.current === userId) return;
      syncRef.current = userId;
      (async () => {
        try {
          const guest = loadGuest();
          const serverCart = guest.length ? await cartApi.mergeCart(guest) : await cartApi.fetchCart();
          localStorage.removeItem(KEY);
          applyServerCart(serverCart);
        } catch (err) {
          setCartError(err.userMessage || "Could not load your cart");
        } finally {
          setSyncedUser(userId);
        }
      })();
    } else if (syncRef.current) {
      syncRef.current = null;
      localStorage.removeItem(KEY);
      setItems([]);
      setCart(null);
      setSyncedUser(null);
    }
  }, [userId, authLoading, applyServerCart]);

  // Loads fresh prices and stock. Guests pass their items in, logged-in customers use the server copy.
  const refreshCart = useCallback(
    async (guestItems = []) => {
      const request = ++requestRef.current;
      setCartLoading(true);
      try {
        if (userId) {
          const serverCart = await cartApi.fetchCart();
          if (request === requestRef.current) applyServerCart(serverCart);
        } else if (guestItems.length === 0) {
          if (request === requestRef.current) {
            setCart(EMPTY_CART);
            setCartError("");
          }
        } else {
          const priced = await cartApi.priceCart(guestItems);
          if (request !== requestRef.current) return; // a newer request replaced this one
          setCart(priced);
          setCartError("");
          const next = itemsOf(priced); // drops deleted products and applies stock limits
          setItems((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
        }
      } catch (err) {
        if (request === requestRef.current) setCartError(err.userMessage || "Could not load your cart");
      } finally {
        if (request === requestRef.current) setCartLoading(false);
      }
    },
    [userId, applyServerCart]
  );

  const addToCart = useCallback(
    async (product, quantity = 1) => {
      if (!product || product.stock <= 0 || product.status === "out_of_stock") {
        throw new Error("This piece is sold out");
      }
      if (userId) {
        applyServerCart(await cartApi.addCartItem(product._id, quantity));
        return;
      }
      const limit = Math.min(product.stock, MAX_QTY);
      const existing = items.find((i) => i.productId === product._id);
      const current = existing?.quantity ?? 0;
      if (current >= limit) throw new Error(`You already have the maximum available (${limit}) in your cart`);
      if (!existing && items.length >= MAX_LINES) {
        throw new Error("Your cart is full. Please check out or remove an item first.");
      }
      const next = Math.min(current + quantity, limit);
      setItems((prev) =>
        existing
          ? prev.map((i) => (i.productId === product._id ? { ...i, quantity: next } : i))
          : [...prev, { productId: product._id, quantity: next }]
      );
    },
    [userId, items, applyServerCart]
  );

  const setQuantity = useCallback(
    async (productId, quantity) => {
      if (userId) {
        applyServerCart(await cartApi.updateCartItem(productId, quantity));
        return;
      }
      const line = cart?.items.find((l) => l.productId === productId);
      const next = Math.max(1, Math.min(quantity, line?.maxQuantity || MAX_QTY));
      setItems((prev) => prev.map((i) => (i.productId === productId ? { ...i, quantity: next } : i)));
      setCart((prev) =>
        prev
          ? recalc({ ...prev, items: prev.items.map((l) => (l.productId === productId ? { ...l, quantity: next } : l)) })
          : prev
      );
    },
    [userId, cart, applyServerCart]
  );

  const removeItem = useCallback(
    async (productId) => {
      if (userId) {
        applyServerCart(await cartApi.removeCartItem(productId));
        return;
      }
      setItems((prev) => prev.filter((i) => i.productId !== productId));
      setCart((prev) => (prev ? recalc({ ...prev, items: prev.items.filter((l) => l.productId !== productId) }) : prev));
    },
    [userId, applyServerCart]
  );

  // Used after an order is placed (Phase 13)
  const clearCart = useCallback(async () => {
    if (userId) {
      applyServerCart(await cartApi.clearServerCart());
      return;
    }
    setItems([]);
    setCart(EMPTY_CART);
  }, [userId, applyServerCart]);

  const value = {
    items,
    itemsKey,
    count,
    ready,
    cart,
    cartLoading,
    cartError,
    refreshCart,
    addToCart,
    setQuantity,
    removeItem,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
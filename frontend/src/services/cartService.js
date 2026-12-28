import api from "./api";

const cart = (res) => res.data.data.cart;

export const fetchCart = async () => cart(await api.get("/cart"));
export const priceCart = async (items) => cart(await api.post("/cart/price", { items }));
export const mergeCart = async (items) => cart(await api.post("/cart/merge", { items }));
export const addCartItem = async (productId, quantity = 1) =>
  cart(await api.post("/cart/items", { productId, quantity }));
export const updateCartItem = async (productId, quantity) =>
  cart(await api.patch(`/cart/items/${productId}`, { quantity }));
export const removeCartItem = async (productId) => cart(await api.delete(`/cart/items/${productId}`));
export const clearServerCart = async () => cart(await api.delete("/cart"));
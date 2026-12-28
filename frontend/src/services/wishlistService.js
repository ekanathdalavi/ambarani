import api from "./api";

const ids = (res) => res.data.data.ids;

export const fetchWishlist = async () => ids(await api.get("/wishlist"));
export const mergeWishlist = async (list) => ids(await api.post("/wishlist/merge", { ids: list }));
export const addWishlistItem = async (productId) => ids(await api.post(`/wishlist/items/${productId}`));
export const removeWishlistItem = async (productId) => ids(await api.delete(`/wishlist/items/${productId}`));
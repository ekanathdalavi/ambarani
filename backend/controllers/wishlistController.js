import * as wishlist from "../services/wishlistService.js";

const send = (res, ids) => res.json({ success: true, data: { ids } });

export const getWishlist = async (req, res) => send(res, await wishlist.getIds(req.user._id));

export const addToWishlist = async (req, res) =>
  send(res, await wishlist.addProduct(req.user._id, req.params.productId.toLowerCase()));

export const removeFromWishlist = async (req, res) =>
  send(res, await wishlist.removeProduct(req.user._id, req.params.productId.toLowerCase()));

export const mergeWishlist = async (req, res) => send(res, await wishlist.mergeIds(req.user._id, req.body.ids));
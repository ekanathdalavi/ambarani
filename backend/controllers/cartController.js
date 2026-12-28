import { matchedData } from "express-validator";
import * as cart from "../services/cartService.js";

const send = (res, data, status = 200) => res.status(status).json({ success: true, data: { cart: data } });
const input = (req) => matchedData(req, { locations: ["body", "params"] });
const pid = (req) => input(req).productId.toLowerCase();

// Public: prices a guest's cart
export const priceCart = async (req, res) => send(res, await cart.priceItems(req.body.items));

export const getCart = async (req, res) => send(res, await cart.getCart(req.user._id));

export const addItem = async (req, res) =>
  send(res, await cart.addItem(req.user._id, pid(req), input(req).quantity ?? 1));

export const setQuantity = async (req, res) =>
  send(res, await cart.setItemQuantity(req.user._id, pid(req), input(req).quantity));

export const removeItem = async (req, res) => send(res, await cart.removeItem(req.user._id, pid(req)));

export const clearCart = async (req, res) => send(res, await cart.clearCart(req.user._id));

export const mergeCart = async (req, res) => send(res, await cart.mergeItems(req.user._id, req.body.items));
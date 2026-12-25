import { matchedData } from "express-validator";
import * as media from "../services/mediaService.js";
import * as service from "../services/adminProductService.js";

const fields = (req) => matchedData(req, { locations: ["body"] });

export const signUpload = (req, res) => {
  res.set("Cache-Control", "no-store");
  res.json({ success: true, data: media.signUpload(req.query.kind) });
};

export const listProducts = async (req, res) => {
  const data = await service.listAdminProducts(matchedData(req, { locations: ["query"] }));
  res.json({ success: true, data });
};

export const getProduct = async (req, res) => {
  const product = await service.getAdminProduct(req.params.id);
  res.json({ success: true, data: { product } });
};

export const createProduct = async (req, res) => {
  const product = await service.createProduct(service.buildProductPayload(req.body, fields(req)));
  res.status(201).json({ success: true, message: "Product created", data: { product } });
};

export const updateProduct = async (req, res) => {
  const product = await service.updateProduct(req.params.id, service.buildProductPayload(req.body, fields(req)));
  res.json({ success: true, message: "Product updated", data: { product } });
};

export const deleteProduct = async (req, res) => {
  await service.softDeleteProduct(req.params.id);
  res.json({ success: true, message: "Product removed from the shop" });
};

export const restoreProduct = async (req, res) => {
  const product = await service.restoreProduct(req.params.id);
  res.json({ success: true, message: "Product restored", data: { product } });
};
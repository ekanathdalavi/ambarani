import { matchedData } from "express-validator";
import * as coupons from "../services/adminStoreService.js";
import * as settings from "../services/settingsService.js";

const NULLABLE = ["maxDiscount", "expiresAt", "usageLimit"];

// Sending null clears a limit
function couponData(req) {
  const data = matchedData(req, { locations: ["body"] });
  for (const key of NULLABLE) if (req.body[key] === null) data[key] = null;
  return data;
}

export const getSettings = async (req, res) => {
  res.json({ success: true, data: { settings: await settings.getSettings() } });
};

export const updateSettings = async (req, res) => {
  const data = matchedData(req, { locations: ["body"] });
  if (req.body.freeShippingThreshold === null) data.freeShippingThreshold = null;
  res.json({ success: true, message: "Settings saved", data: { settings: await settings.updateSettings(data) } });
};

export const listCoupons = async (req, res) => {
  res.json({ success: true, data: { coupons: await coupons.listCoupons() } });
};

export const createCoupon = async (req, res) => {
  const coupon = await coupons.createCoupon(couponData(req));
  res.status(201).json({ success: true, message: "Coupon created", data: { coupon } });
};

export const updateCoupon = async (req, res) => {
  const coupon = await coupons.updateCoupon(req.params.id, couponData(req));
  res.json({ success: true, message: "Coupon updated", data: { coupon } });
};

export const deleteCoupon = async (req, res) => {
  await coupons.deleteCoupon(req.params.id);
  res.json({ success: true, message: "Coupon deleted" });
};
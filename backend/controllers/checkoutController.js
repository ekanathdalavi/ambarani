import { matchedData } from "express-validator";
import { buildSummary } from "../services/checkoutService.js";

export const summary = async (req, res) => {
  const { couponCode, paymentMethod } = matchedData(req, { locations: ["body"] });
  const buyNow = req.body.buyNow
    ? { productId: String(req.body.buyNow.productId), quantity: Number(req.body.buyNow.quantity) }
    : null;

  const data = await buildSummary({ userId: req.user._id, buyNow, couponCode, paymentMethod });
  res.json({ success: true, data: { summary: data } });
};
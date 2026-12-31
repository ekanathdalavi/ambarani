import { matchedData } from "express-validator";
import * as orders from "../services/orderService.js";
import * as payments from "../services/paymentService.js";

export const createOrder = async (req, res) => {
  const { addressId, couponCode } = matchedData(req, { locations: ["body"] });
  const buyNow = req.body.buyNow
    ? { productId: String(req.body.buyNow.productId), quantity: Number(req.body.buyNow.quantity) }
    : null;

  const data = await payments.createOrder({ user: req.user, addressId, buyNow, couponCode });
  res.status(201).json({ success: true, data });
};

export const verifyPayment = async (req, res) => {
  const result = await payments.verifyPayment(req.user._id, req.params.id, req.body);
  res.json({
    success: true,
    data: { settled: result.settled, order: payments.publicOrder(result.order) },
  });
};

export const getOrder = async (req, res) => {
  const order = await payments.getOrderForUser(req.user._id, req.params.id);
  res.json({ success: true, data: { order: payments.publicOrder(order) } });
};

export const listOrders = async (req, res) => {
  const { page, limit } = matchedData(req, { locations: ["query"] });
  res.json({ success: true, data: await orders.listMyOrders(req.user._id, { page, limit }) });
};

export const cancelOrder = async (req, res) => {
  const { reason } = matchedData(req, { locations: ["body"] });
  const result = await orders.customerCancel(req.user._id, req.params.id, reason);
  res.json({
    success: true,
    message: result.refundFailed
      ? "Your order is cancelled. We will send your refund manually and email you."
      : "Your order is cancelled and your refund has been started.",
    data: { order: payments.publicOrder(result.order) },
  });
};
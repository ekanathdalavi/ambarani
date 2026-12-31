import { matchedData } from "express-validator";
import * as orders from "../services/orderService.js";

const text = (v) => (typeof v === "string" ? v.trim() : undefined);
// Only the tracking fields that were sent. An empty string means "clear it".
const shipmentFields = (b) => {
  const out = { courier: text(b.courier), trackingNumber: text(b.trackingNumber), trackingUrl: text(b.trackingUrl) };
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v !== undefined));
};

export const getSummary = async (req, res) => {
  res.json({ success: true, data: { summary: await orders.orderSummary() } });
};

export const listOrders = async (req, res) => {
  res.json({ success: true, data: await orders.listAdminOrders(matchedData(req, { locations: ["query"] })) });
};

export const getOrder = async (req, res) => {
  res.json({ success: true, data: { order: await orders.getAdminOrder(req.params.id) } });
};

export const updateStatus = async (req, res) => {
  const { status, note } = matchedData(req, { locations: ["body"] });
  const order = await orders.updateStatus(req.params.id, { status, note, ...shipmentFields(req.body) });
  res.json({ success: true, message: "Order updated", data: { order } });
};

export const updateShipment = async (req, res) => {
  const order = await orders.updateShipment(req.params.id, shipmentFields(req.body));
  res.json({ success: true, message: "Tracking details updated", data: { order } });
};

export const cancelOrder = async (req, res) => {
  const { reason } = matchedData(req, { locations: ["body"] });
  const { order, refundFailed } = await orders.adminCancel(req.params.id, reason);
  res.json({
    success: true,
    message: refundFailed
      ? "Order cancelled, but the refund could not be sent. It is flagged on this order, so retry it."
      : "Order cancelled and the refund has been started",
    data: { order },
  });
};

export const refundOrder = async (req, res) => {
  const { reason } = matchedData(req, { locations: ["body"] });
  res.json({ success: true, message: "Refund started", data: { order: await orders.adminRefund(req.params.id, reason) } });
};

export const resolveReview = async (req, res) => {
  res.json({ success: true, message: "Marked as handled", data: { order: await orders.resolveReview(req.params.id) } });
};
import Coupon from "../models/Coupon.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { adminCanCancel, adminCanRefund, allowedNext, customerCanCancel } from "../utils/orderRules.js";
import { sendCancelledEmail, sendDeliveredEmail, sendRefundEmail, sendShippedEmail } from "./emailService.js";
import { publicOrder } from "./paymentService.js";
import { issueRefund } from "./refundService.js";
import { releaseOrderStock } from "./stockService.js";

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const LABEL = {
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

// Emails never block or break an order action
async function emailCustomer(userId, send) {
  try {
    const user = await User.findById(userId).select("name email");
    if (user) await send(user);
  } catch (err) {
    console.error("Customer email failed:", err.message);
  }
}

// ---------------------------------------------------------------------------
// Customer
// ---------------------------------------------------------------------------

export async function listMyOrders(userId, { page = 1, limit = 10 }) {
  // Only orders that were actually paid. Abandoned checkouts are not "orders".
  const filter = { user: userId, paidAt: { $exists: true } };
  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Order.countDocuments(filter),
  ]);
  return {
    orders: orders.map(publicOrder),
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

// Cancels a PAID order, puts the stock back, reverses the sales counts and refunds the customer
export async function cancelPaidOrder(orderId, { by, reason }) {
  const before = await Order.findOneAndUpdate(
    {
      _id: orderId,
      paymentStatus: "paid",
      // The expected status is part of the claim, so a cancel and a shipment can never both win
      orderStatus: by === "customer" ? "confirmed" : { $in: ["confirmed", "processing"] },
    },
    {
      $set: { orderStatus: "cancelled", cancelledAt: new Date(), cancelledBy: by, cancellationReason: reason },
      $push: { statusHistory: { status: "cancelled", note: by === "customer" ? "Cancelled by you" : "Cancelled by AMBARANI" } },
    },
    { returnDocument: "before" }
  );
  if (!before) throw new ApiError(409, "This order can no longer be cancelled.");

  await releaseOrderStock(orderId);
  await Product.bulkWrite(
    before.items.map((i) => ({
      updateOne: {
        filter: { _id: i.product, soldCount: { $gte: i.quantity } },
        update: { $inc: { soldCount: -i.quantity } },
      },
    }))
  ).catch((err) => console.error("Sales count reversal failed:", err.message));
  if (before.couponCode) {
    await Coupon.updateOne({ code: before.couponCode, usedCount: { $gt: 0 } }, { $inc: { usedCount: -1 } }).catch(() => {});
  }

  let refundFailed = false;
  try {
    await issueRefund(orderId, { reason: `Order cancelled: ${reason}`, requestedBy: by });
  } catch {
    refundFailed = true; // the order stays cancelled and is flagged for you to retry
  }

  const order = await Order.findById(orderId);
  await emailCustomer(order.user, (user) =>
    sendCancelledEmail({ to: user.email, name: user.name, order, refundStarted: !refundFailed })
  );
  return { order, refundFailed };
}

export async function customerCancel(userId, orderId, reason) {
  const order = await Order.findOne({ _id: orderId, user: userId });
  if (!order) throw new ApiError(404, "Order not found");

  if (!customerCanCancel(order)) {
    throw new ApiError(
      409,
      order.orderStatus === "cancelled"
        ? "This order is already cancelled."
        : "We have already started preparing this order, so it can no longer be cancelled here. Please message us on WhatsApp and we will help."
    );
  }
  return cancelPaidOrder(orderId, { by: "customer", reason: reason || "Cancelled by the customer" });
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export function adminOrderView(doc) {
  const o = doc.toObject();
  return {
    ...publicOrder(doc),
    customer: o.user ? { id: String(o.user._id), name: o.user.name, email: o.user.email, phone: o.user.phone } : null,
    razorpayOrderId: o.razorpayOrderId,
    needsReview: o.needsReview,
    reviewNote: o.reviewNote,
    cancelledBy: o.cancelledBy,
    refundDetail: o.refund?.status ? o.refund : null,
    allowedNext: allowedNext(o),
    canAdminCancel: adminCanCancel(o),
    canRefund: adminCanRefund(o),
  };
}

const attentionFilter = () => ({
  $or: [
    { needsReview: true },
    { "refund.status": "failed" },
    { "refund.status": "creating", updatedAt: { $lt: new Date(Date.now() - 10 * 60 * 1000) } },
  ],
});

export async function listAdminOrders({ search, status, attention, page = 1, limit = 20 }) {
  const and = [];

  // Orders that were never paid are not real orders, except in the "Awaiting payment" view
  if (status === "pending") and.push({ orderStatus: "pending", paymentStatus: "pending" });
  else and.push({ paidAt: { $exists: true } });
  if (status && status !== "pending") and.push({ orderStatus: status });
  if (attention) and.push(attentionFilter());

  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    const users = await User.find({ $or: [{ name: rx }, { email: rx }, { phone: rx }] })
      .select("_id")
      .limit(50)
      .lean();
    and.push({
      $or: [
        { orderNumber: rx },
        { "shippingAddress.fullName": rx },
        { "shippingAddress.phone": rx },
        { user: { $in: users.map((u) => u._id) } },
      ],
    });
  }

  const filter = { $and: and };
  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("user", "name email phone")
      .lean(),
    Order.countDocuments(filter),
  ]);

  return {
    orders: orders.map((o) => ({
      id: String(o._id),
      orderNumber: o.orderNumber,
      createdAt: o.createdAt,
      customer: {
        name: o.user?.name ?? o.shippingAddress.fullName,
        email: o.user?.email,
        phone: o.shippingAddress.phone,
      },
      itemCount: o.items.reduce((sum, i) => sum + i.quantity, 0),
      firstImage: o.items[0]?.image ?? null,
      firstName: o.items[0]?.name,
      total: o.total,
      orderStatus: o.orderStatus,
      paymentStatus: o.paymentStatus,
      refundStatus: o.refund?.status ?? null,
      needsReview: Boolean(o.needsReview || o.refund?.status === "failed"),
    })),
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function getAdminOrder(orderId) {
  const order = await Order.findById(orderId).populate("user", "name email phone");
  if (!order) throw new ApiError(404, "Order not found");
  return adminOrderView(order);
}

export async function orderSummary() {
  const paid = { paidAt: { $exists: true } };
  const [fresh, processing, shipped, attention] = await Promise.all([
    Order.countDocuments({ ...paid, orderStatus: "confirmed" }),
    Order.countDocuments({ ...paid, orderStatus: "processing" }),
    Order.countDocuments({ ...paid, orderStatus: "shipped" }),
    Order.countDocuments({ $and: [paid, attentionFilter()] }),
  ]);
  return { new: fresh, processing, shipped, attention };
}

export async function updateStatus(orderId, { status, courier, trackingNumber, trackingUrl, note }) {
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, "Order not found");

  if (!allowedNext(order).includes(status)) {
    throw new ApiError(
      409,
      `This order is "${LABEL[order.orderStatus] ?? order.orderStatus}", so it cannot be changed to "${LABEL[status] ?? status}".`
    );
  }
  if (status === "shipped" && !courier) throw new ApiError(400, "Enter the courier name before marking the order as shipped");

  const now = new Date();
  const $set = { orderStatus: status };
  if (status === "shipped") {
    $set["shipment.courier"] = courier;
    if (trackingNumber) $set["shipment.trackingNumber"] = trackingNumber;
    if (trackingUrl) $set["shipment.trackingUrl"] = trackingUrl;
    $set["shipment.shippedAt"] = now;
  }
  if (status === "delivered") $set["shipment.deliveredAt"] = now;

  const defaultNote = {
    processing: "We are preparing your order",
    shipped: `Shipped${courier ? ` with ${courier}` : ""}${trackingNumber ? `, tracking ${trackingNumber}` : ""}`,
    out_for_delivery: "Your order is out for delivery",
    delivered: "Delivered",
  }[status];

  const updated = await Order.findOneAndUpdate(
    { _id: orderId, orderStatus: order.orderStatus, paymentStatus: "paid" }, // still in the state we checked
    { $set, $push: { statusHistory: { status, note: note || defaultNote } } },
    { returnDocument: "after" }
  );
  if (!updated) {
    throw new ApiError(409, "This order was just changed by someone else (or the customer). Please refresh and try again.");
  }

  if (status === "shipped") {
    await emailCustomer(updated.user, (user) => sendShippedEmail({ to: user.email, name: user.name, order: updated }));
  } else if (status === "delivered") {
    await emailCustomer(updated.user, (user) => sendDeliveredEmail({ to: user.email, name: user.name, order: updated }));
  }
  return getAdminOrder(orderId);
}

export async function updateShipment(orderId, { courier, trackingNumber, trackingUrl }) {
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, "Order not found");
  if (!["shipped", "out_for_delivery"].includes(order.orderStatus)) {
    throw new ApiError(409, "Tracking can only be edited while the order is shipped or out for delivery");
  }
  if (courier === "") throw new ApiError(400, "The courier name cannot be empty");

  const $set = {};
  const $unset = {};
  const apply = (key, value) => {
    if (value === undefined) return;
    if (value) $set[`shipment.${key}`] = value;
    else $unset[`shipment.${key}`] = 1;
  };
  apply("courier", courier);
  apply("trackingNumber", trackingNumber);
  apply("trackingUrl", trackingUrl);

  const update = {};
  if (Object.keys($set).length) update.$set = $set;
  if (Object.keys($unset).length) update.$unset = $unset;
  if (Object.keys(update).length) await Order.updateOne({ _id: orderId }, update);
  return getAdminOrder(orderId);
}

export async function adminCancel(orderId, reason) {
  const result = await cancelPaidOrder(orderId, { by: "admin", reason: reason || "Cancelled by AMBARANI" });
  return { order: await getAdminOrder(orderId), refundFailed: result.refundFailed };
}

export async function adminRefund(orderId, reason) {
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, "Order not found");
  if (!adminCanRefund(order)) {
    throw new ApiError(409, "This order has no paid payment to refund, or a refund has already been started.");
  }

  const updated = await issueRefund(orderId, { reason: reason || "Refund issued by AMBARANI", requestedBy: "admin" });
  // A cancelled order already told the customer about its refund
  if (updated.orderStatus !== "cancelled") {
    await emailCustomer(updated.user, (user) => sendRefundEmail({ to: user.email, name: user.name, order: updated }));
  }
  // The refund worked, so any earlier "needs attention" flag about it is resolved
  await Order.updateOne({ _id: orderId }, { $set: { needsReview: false }, $unset: { reviewNote: 1 } });
  return getAdminOrder(orderId);
}

export async function resolveReview(orderId) {
  const result = await Order.updateOne({ _id: orderId }, { $set: { needsReview: false }, $unset: { reviewNote: 1 } });
  if (result.matchedCount === 0) throw new ApiError(404, "Order not found");
  return getAdminOrder(orderId);
}
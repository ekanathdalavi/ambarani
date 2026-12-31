import Order from "../models/Order.js";
import Payment from "../models/Payment.js";
import ApiError from "../utils/ApiError.js";
import { getRazorpay, toPaise } from "./paymentService.js";

const rzpMessage = (err) => err?.error?.description || err?.message || "Payment service error";

// Refunds the full amount of a paid order. Safe to call twice: only one call can win.
export async function issueRefund(orderId, { reason = "", requestedBy = "admin" } = {}) {
  const rzp = getRazorpay();

  // Claim first: only one request can turn a paid order into "refunding"
  const order = await Order.findOneAndUpdate(
    { _id: orderId, paymentStatus: "paid", razorpayPaymentId: { $exists: true } },
    {
      $set: {
        paymentStatus: "refunded",
        refund: { status: "creating", reason, requestedAt: new Date(), requestedBy },
      },
    },
    { returnDocument: "after" }
  );
  if (!order) {
    throw new ApiError(409, "This order has no paid payment to refund, or a refund has already been started.");
  }

  const paymentId = order.razorpayPaymentId;
  const amount = toPaise(order.total);

  try {
    // If a refund already exists at Razorpay (a retry after a timeout), reuse it instead of paying twice
    let existing = null;
    try {
      existing = await rzp.payments.fetchMultipleRefund(paymentId);
    } catch {
      // not found or unavailable: carry on and create one
    }
    let refund = existing?.items?.find((r) => r.status !== "failed" && r.amount >= amount);

    if (!refund) {
      refund = await rzp.payments.refund(paymentId, {
        amount,
        speed: "normal",
        notes: { order: order.orderNumber, reason: String(reason).slice(0, 200) },
      });
    }

    const processed = refund.status === "processed";
    await Order.updateOne(
      { _id: orderId },
      {
        $set: {
          "refund.status": processed ? "processed" : "initiated",
          "refund.razorpayRefundId": refund.id,
          "refund.amount": order.total,
          ...(processed && { "refund.processedAt": new Date() }),
        },
      }
    );
    await Payment.updateOne(
      { razorpayOrderId: order.razorpayOrderId },
      { $set: { status: "refunded", refundId: refund.id }, $push: { events: { type: "refund_requested", note: refund.id } } }
    );
    return Order.findById(orderId);
  } catch (err) {
    // Put the order back so the refund can be tried again, and make sure a human notices
    await Order.updateOne(
      { _id: orderId },
      {
        $set: {
          paymentStatus: "paid",
          "refund.status": "failed",
          needsReview: true,
          reviewNote: `The refund could not be sent: ${rzpMessage(err)}. Use "Issue refund" on this order to retry, or refund it in the Razorpay dashboard.`,
        },
      }
    );
    console.error(`REFUND FAILED for order ${order.orderNumber}:`, rzpMessage(err));
    throw new ApiError(502, `The refund could not be sent: ${rzpMessage(err)}`);
  }
}
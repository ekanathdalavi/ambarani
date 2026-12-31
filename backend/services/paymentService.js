import crypto from "crypto";
import { env } from "../config/env.js";
import { razorpay, razorpayMode, razorpayReady } from "../config/razorpay.js";
import Address from "../models/Address.js";
import Cart from "../models/Cart.js";
import Coupon from "../models/Coupon.js";
import Order from "../models/Order.js";
import Payment from "../models/Payment.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { buildSummary } from "./checkoutService.js";
import { customerCanCancel } from "../utils/orderRules.js";
import { sendNewOrderAlertEmail, sendOrderConfirmationEmail } from "./emailService.js";
import { releaseOrderStock, releaseStock, reserveStock } from "./stockService.js";

export const RESERVATION_MINUTES = 20;
const RESERVATION_MS = RESERVATION_MINUTES * 60 * 1000;

export const toPaise = (rupees) => Math.round(rupees * 100);
const toReserveItem = (i) => ({ productId: String(i.product), quantity: i.quantity, name: i.name });
const logError = (label) => (err) => console.error(label, err?.message ?? err);

// Razorpay SDK errors look like { statusCode, error: { description } }
const rzpMessage = (err) => err?.error?.description || err?.message || "Payment service error";

export function getRazorpay() {
  if (!razorpayReady) {
    throw new ApiError(503, "Online payments are not available right now. Please try again later.");
  }
  return razorpay;
}

function safeEqual(a, b) {
  const x = Buffer.from(String(a), "utf8");
  const y = Buffer.from(String(b), "utf8");
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

export function isValidCheckoutSignature({ orderId, paymentId, signature }) {
  const expected = crypto
    .createHmac("sha256", env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  return safeEqual(expected, signature);
}

export function isValidWebhookSignature(rawBody, signature) {
  if (!env.RAZORPAY_WEBHOOK_SECRET || !signature) return false;
  const expected = crypto.createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET).update(rawBody).digest("hex");
  return safeEqual(expected, signature);
}

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // no 0/O or 1/I, so they are easy to read out on a call
function makeOrderNumber() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Array.from({ length: 5 }, () => ALPHABET[crypto.randomInt(ALPHABET.length)]).join("");
  return `AMB-${ymd}-${rand}`;
}

// What a customer is allowed to see about an order
export function publicOrder(doc) {
  const o = doc.toObject ? doc.toObject() : doc;
  return {
    id: String(o._id),
    orderNumber: o.orderNumber,
    source: o.source,
    items: o.items.map((i) => ({
      productId: String(i.product),
      name: i.name,
      slug: i.slug,
      image: i.image,
      price: i.price,
      quantity: i.quantity,
    })),
    shippingAddress: o.shippingAddress,
    subtotal: o.subtotal,
    discount: o.discount,
    shippingCharge: o.shippingCharge,
    codFee: o.codFee,
    total: o.total,
    couponCode: o.couponCode,
    paymentStatus: o.paymentStatus,
    paymentMethod: o.paymentMethod,
    orderStatus: o.orderStatus,
    paymentReference: o.razorpayPaymentId,
    statusHistory: (o.statusHistory ?? []).map((h) => ({ status: h.status, note: h.note, changedAt: h.changedAt })),
    shipment: o.shipment && Object.keys(o.shipment).length ? o.shipment : null,
    refund: o.refund?.status
      ? { status: o.refund.status, amount: o.refund.amount, processedAt: o.refund.processedAt }
      : null,
    cancelledAt: o.cancelledAt,
    cancellationReason: o.cancellationReason,
    canCancel: customerCanCancel(o),
    createdAt: o.createdAt,
    paidAt: o.paidAt,
    reservationExpiresAt: o.reservationExpiresAt,
  };
}

// ---------------------------------------------------------------------------
// Starting a payment
// ---------------------------------------------------------------------------

export async function cancelUnpaidOrder(order, reason) {
  // Only one caller can win this atomic switch, so a payment and a cancellation never both succeed
  const claimed = await Order.findOneAndUpdate(
    { _id: order._id, paymentStatus: "pending", orderStatus: "pending" },
    {
      $set: { orderStatus: "cancelled", paymentStatus: "failed", cancelledAt: new Date(), cancellationReason: reason },
      $unset: { reservationExpiresAt: 1 },
      $push: { statusHistory: { status: "cancelled", note: reason } },
    },
    { returnDocument: "after" }
  );
  if (!claimed) return false;
  await releaseOrderStock(order._id);
  await Payment.updateOne({ order: order._id }, { $set: { status: "failed", failureReason: reason } });
  return true;
}

async function cancelOpenOrders(userId, reason) {
  const open = await Order.find({
    user: userId,
    paymentStatus: "pending",
    orderStatus: "pending",
    paymentMethod: "online",
  });
  for (const order of open) await cancelUnpaidOrder(order, reason);
}

export async function createOrder({ user, addressId, buyNow, couponCode }) {
  const rzp = getRazorpay();

  // Free the stock held by abandoned checkouts before looking at availability
  await expireStaleOrders().catch(logError("Order cleanup failed:"));

  const address = await Address.findOne({ _id: addressId, user: user._id });
  if (!address) throw new ApiError(400, "Please choose a delivery address");

  // Every amount is worked out here, from the database. Nothing the browser says about money is used.
  const summary = await buildSummary({ userId: user._id, buyNow, couponCode, paymentMethod: "online" });
  if (!summary.canCheckout) {
    throw new ApiError(409, "Some pieces in your order are no longer available. Please review your items.");
  }
  const total = Math.round(summary.total * 100) / 100;
  if (toPaise(total) < 100) throw new ApiError(400, "This order total is too low for online payment");

  // One open checkout per customer, so abandoned attempts never hold stock
  await cancelOpenOrders(user._id, "Replaced by a newer checkout");

  const reserveItems = summary.items.map((l) => ({ productId: l.productId, quantity: l.quantity, name: l.name }));
  await reserveStock(reserveItems);

  let order;
  try {
    const data = {
      user: user._id,
      source: summary.source,
      items: summary.items.map((l) => ({
        product: l.productId,
        name: l.name,
        slug: l.slug,
        image: l.image,
        price: l.price,
        mrp: l.mrp,
        quantity: l.quantity,
      })),
      shippingAddress: {
        fullName: address.fullName,
        phone: address.phone,
        line1: address.line1,
        line2: address.line2,
        city: address.city,
        state: address.state,
        pincode: address.pincode,
      },
      subtotal: summary.subtotal,
      discount: summary.discount,
      shippingCharge: summary.shippingCharge,
      codFee: summary.codFee,
      total,
      couponCode: summary.coupon?.code,
      paymentStatus: "pending",
      paymentMethod: "online",
      orderStatus: "pending",
      statusHistory: [{ status: "pending", note: "Order placed, waiting for payment" }],
      stockDeducted: true,
      reservationExpiresAt: new Date(Date.now() + RESERVATION_MS),
    };

    for (let attempt = 0; !order; attempt += 1) {
      try {
        order = await Order.create({ ...data, orderNumber: makeOrderNumber() });
      } catch (err) {
        if (err.code !== 11000 || attempt >= 3) throw err; // an order number collided: try another
      }
    }

    let rzpOrder;
    try {
      rzpOrder = await rzp.orders.create({
        amount: toPaise(order.total),
        currency: "INR",
        receipt: order.orderNumber,
        notes: { orderId: String(order._id), orderNumber: order.orderNumber },
      });
    } catch (err) {
      console.error("Razorpay order creation failed:", rzpMessage(err));
      throw new ApiError(502, "We could not start the payment. Please try again in a moment.");
    }

    order.razorpayOrderId = rzpOrder.id;
    await order.save();
    await Payment.create({
      order: order._id,
      user: user._id,
      razorpayOrderId: rzpOrder.id,
      amount: order.total,
    });

    return {
      order: publicOrder(order),
      checkout: {
        keyId: env.RAZORPAY_KEY_ID,
        razorpayOrderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        expiresAt: order.reservationExpiresAt,
        mode: razorpayMode,
      },
    };
  } catch (err) {
    // Anything went wrong after reserving: put the stock back
    if (order) await cancelUnpaidOrder(order, "Could not start the payment");
    else await releaseStock(reserveItems);
    throw err;
  }
}

// ---------------------------------------------------------------------------
// Confirming a payment (used by the browser callback, the webhook and the cleanup job)
// ---------------------------------------------------------------------------

async function afterConfirmed(order) {
  await Product.bulkWrite(
    order.items.map((i) => ({
      updateOne: { filter: { _id: i.product }, update: { $inc: { soldCount: i.quantity } } },
    }))
  ).catch(logError("Could not update sales counts:"));

  if (order.couponCode) {
    await Coupon.updateOne({ code: order.couponCode }, { $inc: { usedCount: 1 } }).catch(logError("Coupon count failed:"));
  }

  // Only a cart order empties the cart. "Buy Now" leaves it alone.
  if (order.source === "cart") {
    await Cart.updateOne(
      { user: order.user },
      { $pull: { items: { product: { $in: order.items.map((i) => i.product) } } } }
    ).catch(logError("Could not clear the cart:"));
  }

    User.findById(order.user)
    .select("name email phone")
    .then((user) => {
      if (!user) return;
      sendOrderConfirmationEmail({ to: user.email, name: user.name, order }).catch(logError("Order confirmation email failed:"));
      sendNewOrderAlertEmail({ order, customer: user }).catch(logError("New order alert failed:"));
    })
    .catch(logError("Order emails failed:"));
}

async function refundUnfulfillable(order, payment) {
  let refunded = false;
  let refundId;
  try {
    const refund = await getRazorpay().payments.refund(payment.id, {
      amount: toPaise(order.total),
      speed: "normal",
      notes: { reason: "Piece sold out before a late payment arrived", order: order.orderNumber },
    });
    refunded = true;
    refundId = refund.id;
  } catch (err) {
    console.error(`REFUND FAILED for order ${order.orderNumber}:`, rzpMessage(err));
  }

  const updated = await Order.findOneAndUpdate(
    { _id: order._id },
    {
      $set: refunded
        ? { paymentStatus: "refunded" }
        : {
            needsReview: true,
            reviewNote: "Paid after the reservation expired and the piece sold out. REFUND THIS PAYMENT in the Razorpay dashboard.",
          },
      $push: {
        statusHistory: {
          status: "cancelled",
          note: refunded
            ? "Payment arrived after the reservation expired and the piece had sold out. Refunded automatically."
            : "Payment arrived after the piece sold out. Refund needed.",
        },
      },
    },
    { returnDocument: "after" }
  );
  await Payment.updateOne(
    { razorpayOrderId: order.razorpayOrderId },
    {
      $set: { status: refunded ? "refunded" : "captured", ...(refundId && { refundId }) },
      $push: { events: { type: refunded ? "auto_refunded" : "refund_failed" } },
    }
  );
  return updated;
}

// Safe to call any number of times, from anywhere, at the same moment
async function confirmPaidOrder(orderId, payment) {
  const before = await Order.findOneAndUpdate(
    { _id: orderId, paymentStatus: { $in: ["pending", "failed"] } },
    {
      $set: {
        paymentStatus: "paid",
        paidAt: new Date(),
        razorpayPaymentId: payment.id,
        paymentMethod: "online",
      },
    },
    { returnDocument: "before" }
  );
  if (!before) return Order.findById(orderId); // somebody else already confirmed it

  await Payment.updateOne(
    { razorpayOrderId: before.razorpayOrderId },
    {
      $set: { razorpayPaymentId: payment.id, method: payment.method, status: "captured", amount: before.total },
      $push: { events: { type: "captured" } },
    }
  );

  const stillReserved = before.orderStatus === "pending" && before.stockDeducted;
  let order;

  if (stillReserved) {
    order = await Order.findOneAndUpdate(
      { _id: orderId },
      {
        $set: { orderStatus: "confirmed" },
        $unset: { reservationExpiresAt: 1 },
        $push: { statusHistory: { status: "confirmed", note: "Payment received" } },
      },
      { returnDocument: "after" }
    );
  } else {
    // A late payment: the reservation ran out and the stock went back on sale. Try to take it again.
    try {
      await reserveStock(before.items.map(toReserveItem));
    } catch {
      return refundUnfulfillable(before, payment);
    }
    order = await Order.findOneAndUpdate(
      { _id: orderId },
      {
        $set: { orderStatus: "confirmed", stockDeducted: true },
        $unset: { reservationExpiresAt: 1, cancelledAt: 1, cancellationReason: 1 },
        $push: {
          statusHistory: { status: "confirmed", note: "Payment received after the reservation expired. Stock reserved again." },
        },
      },
      { returnDocument: "after" }
    );
  }

  await afterConfirmed(order);
  return order;
}

async function flagForReview(orderId, note) {
  await Order.updateOne({ _id: orderId }, { $set: { needsReview: true, reviewNote: note } });
}

export async function settlePayment(order, paymentId) {
  const rzp = getRazorpay();
  const expected = toPaise(order.total);

  // Ask Razorpay directly. We believe only what Razorpay's own records say.
  let payment;
  try {
    payment = await rzp.payments.fetch(paymentId);
  } catch (err) {
    throw new ApiError(502, `Could not confirm the payment: ${rzpMessage(err)}`);
  }

  if (payment.order_id !== order.razorpayOrderId) {
    throw new ApiError(400, "This payment does not belong to this order");
  }
  if (payment.amount !== expected || payment.currency !== "INR") {
    await flagForReview(order._id, `Payment ${paymentId} amount does not match the order total`);
    throw new ApiError(400, "The payment amount does not match this order");
  }

  if (payment.status === "authorized") {
    try {
      payment = await rzp.payments.capture(paymentId, expected, "INR");
    } catch (err) {
      payment = await rzp.payments.fetch(paymentId); // it may have been captured at the same moment
      if (payment.status !== "captured") {
        throw new ApiError(502, `Could not capture the payment: ${rzpMessage(err)}`);
      }
    }
  }

  if (payment.status !== "captured") {
    return { settled: false, order: await Order.findById(order._id) };
  }
  return { settled: true, order: await confirmPaidOrder(order._id, payment) };
}

export async function verifyPayment(userId, orderId, body) {
  getRazorpay();
  const order = await Order.findOne({ _id: orderId, user: userId });
  if (!order) throw new ApiError(404, "Order not found");

  if (body.razorpay_order_id !== order.razorpayOrderId) {
    throw new ApiError(400, "Payment details do not match this order");
  }

  const valid = isValidCheckoutSignature({
    orderId: order.razorpayOrderId,
    paymentId: body.razorpay_payment_id,
    signature: body.razorpay_signature,
  });
  if (!valid) {
    await Payment.updateOne({ razorpayOrderId: order.razorpayOrderId }, { $push: { events: { type: "bad_signature" } } });
    throw new ApiError(
      400,
      "We could not verify this payment. If money was deducted, please contact us with your order number."
    );
  }

  await Payment.updateOne(
    { razorpayOrderId: order.razorpayOrderId },
    { $set: { razorpaySignature: body.razorpay_signature } }
  );
  return settlePayment(order, body.razorpay_payment_id);
}

export async function getOrderForUser(userId, orderId) {
  const order = await Order.findOne({ _id: orderId, user: userId });
  if (!order) throw new ApiError(404, "Order not found");
  return order;
}

// ---------------------------------------------------------------------------
// Cleanup: release the stock of orders nobody paid for
// ---------------------------------------------------------------------------

export async function expireStaleOrders() {
  if (!razorpayReady) return 0;

  const stale = await Order.find({
    paymentStatus: "pending",
    orderStatus: "pending",
    paymentMethod: "online",
    reservationExpiresAt: { $lt: new Date() },
  }).limit(50);

  let expired = 0;
  for (const order of stale) {
    if (order.razorpayOrderId) {
      try {
        // The customer may have paid and the confirmation is only late. Ask Razorpay before cancelling.
        const list = await razorpay.orders.fetchPayments(order.razorpayOrderId);
        const paid = list.items?.find((p) => ["captured", "authorized"].includes(p.status));
        if (paid) {
          await settlePayment(order, paid.id);
          continue;
        }
      } catch (err) {
        console.error(`Could not check payments for ${order.orderNumber}:`, rzpMessage(err));
        continue; // when unsure, keep the stock held and look again next time
      }
    }
    if (await cancelUnpaidOrder(order, "Payment was not completed in time")) expired += 1;
  }
  return expired;
}

// ---------------------------------------------------------------------------
// Razorpay webhook
// ---------------------------------------------------------------------------

async function handleRefund(refund) {
  if (!refund?.payment_id) return;
  const order = await Order.findOne({ razorpayPaymentId: refund.payment_id });
  if (!order) return;

  const full = refund.amount >= toPaise(order.total);
  const set = {
    "refund.status": "processed",
    "refund.razorpayRefundId": refund.id,
    "refund.amount": refund.amount / 100,
    "refund.processedAt": new Date(),
  };
  if (full) set.paymentStatus = "refunded";

  await Order.updateOne({ _id: order._id }, { $set: set });
  await Payment.updateOne(
    { order: order._id },
    {
      ...(full && { $set: { status: "refunded", refundId: refund.id } }),
      $push: { events: { type: "refund_processed", note: refund.id } },
    }
  );
}

export async function handleWebhook(rawBody, signature, eventId) {
  if (!env.RAZORPAY_WEBHOOK_SECRET) throw new ApiError(503, "Webhook secret is not configured");
  if (!isValidWebhookSignature(rawBody, signature)) throw new ApiError(400, "Invalid signature");

  let event;
  try {
    event = JSON.parse(rawBody.toString("utf8"));
  } catch {
    throw new ApiError(400, "Invalid payload");
  }

  try {
    if (event.event === "refund.processed") {
      await handleRefund(event.payload?.refund?.entity);
      return;
    }

    const paymentEntity = event.payload?.payment?.entity;
    const razorpayOrderId = paymentEntity?.order_id ?? event.payload?.order?.entity?.id;
    if (!razorpayOrderId) return;

    const order = await Order.findOne({ razorpayOrderId });
    if (!order) return; // not one of ours (for example another site on the same Razorpay account)

    if (eventId && (await Payment.exists({ razorpayOrderId, "events.eventId": eventId }))) return; // already handled

    switch (event.event) {
      case "payment.authorized":
      case "payment.captured":
      case "order.paid":
        if (paymentEntity?.id) await settlePayment(order, paymentEntity.id);
        break;
      case "payment.failed":
        // A failed attempt is not final: the customer can retry in the same payment window
        await Payment.updateOne(
          { razorpayOrderId },
          { $set: { failureReason: paymentEntity?.error_description || "Payment failed" } }
        );
        break;
      default:
        break;
    }

    await Payment.updateOne(
      { razorpayOrderId },
      { $push: { events: { type: event.event, eventId, note: paymentEntity?.id } } }
    );
  } catch (err) {
    // A problem retrying cannot fix (wrong amount and so on) must not make Razorpay retry for a day
    if (err instanceof ApiError && err.statusCode < 500) {
      console.error("Webhook ignored:", err.message);
      return;
    }
    throw err;
  }
}
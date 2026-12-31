export const STATUS_LABELS = {
  pending: "Awaiting payment",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const STATUS_STYLES = {
  pending: "bg-gray-200 text-gray-700",
  confirmed: "bg-gold/30 text-maroon-dark",
  processing: "bg-amber-100 text-amber-800",
  shipped: "bg-blue-100 text-blue-800",
  out_for_delivery: "bg-indigo-100 text-indigo-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export const TIMELINE = [
  { status: "confirmed", label: "Order confirmed" },
  { status: "processing", label: "Being prepared" },
  { status: "shipped", label: "Shipped" },
  { status: "out_for_delivery", label: "Out for delivery" },
  { status: "delivered", label: "Delivered" },
];

export const formatDateTime = (value) =>
  value ? new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "";

export const formatDate = (value) => (value ? new Date(value).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "");

// Steps in order, with when each happened. A skipped step (for example going straight to Shipped) still counts as done.
export function buildTimeline(order) {
  const history = order.statusHistory ?? [];
  const current = TIMELINE.findIndex((s) => s.status === order.orderStatus);
  return TIMELINE.map((step, i) => {
    const entry = [...history].reverse().find((h) => h.status === step.status);
    return { ...step, done: current >= i, current: current === i, at: entry?.changedAt ?? null, note: entry?.note };
  });
}

// What to tell the customer about the money
export function paymentSummary(order) {
  if (order.orderStatus === "cancelled" && order.paymentStatus === "paid") {
    return { label: "Refund pending", tone: "wait" };
  }
  if (order.paymentStatus === "refunded") {
    return order.refund?.status === "processed" || !order.refund
      ? { label: "Refunded", tone: "neutral" }
      : { label: "Refund started", tone: "wait" };
  }
  if (order.paymentStatus === "paid") return { label: "Paid", tone: "good" };
  if (order.paymentStatus === "failed") return { label: "Payment failed", tone: "bad" };
  return { label: "Awaiting payment", tone: "wait" };
}

export const PAYMENT_TONES = {
  good: "bg-green-100 text-green-800",
  neutral: "bg-gray-200 text-gray-700",
  wait: "bg-amber-100 text-amber-800",
  bad: "bg-red-100 text-red-800",
};
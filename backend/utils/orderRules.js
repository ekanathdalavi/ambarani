export const FLOW = ["confirmed", "processing", "shipped", "out_for_delivery", "delivered"];

const paid = (o) => o.paymentStatus === "paid";

// Statuses an order can move to: any later step, never backwards
export function allowedNext(o) {
  const i = FLOW.indexOf(o.orderStatus);
  return paid(o) && i !== -1 ? FLOW.slice(i + 1) : [];
}

export const customerCanCancel = (o) => paid(o) && o.orderStatus === "confirmed";
export const adminCanCancel = (o) => paid(o) && ["confirmed", "processing"].includes(o.orderStatus);
// Also true for a cancelled order whose refund failed, which is what "retry refund" uses
export const adminCanRefund = (o) => paid(o);
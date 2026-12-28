import Coupon from "../models/Coupon.js";
import Order from "../models/Order.js";
import ApiError from "../utils/ApiError.js";

const CODE_FORMAT = /^[A-Z0-9_-]{3,30}$/;
const rupees = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

export function calculateDiscount(coupon, subtotal) {
  let discount = coupon.type === "percent" ? Math.floor((subtotal * coupon.value) / 100) : coupon.value;
  if (coupon.type === "percent" && coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  return Math.max(0, Math.min(discount, subtotal)); // a coupon can never make an order negative
}

export async function applyCoupon(rawCode, subtotal, userId) {
  const code = String(rawCode ?? "").trim().toUpperCase();
  const invalid = () => new ApiError(400, "This coupon code is not valid");

  if (!CODE_FORMAT.test(code)) throw invalid();
  const coupon = await Coupon.findOne({ code });
  if (!coupon || !coupon.isActive) throw invalid();
  if (coupon.expiresAt && coupon.expiresAt < new Date()) throw new ApiError(400, "This coupon has expired");
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    throw new ApiError(400, "This coupon is no longer available");
  }
  if (subtotal < coupon.minPurchase) {
    throw new ApiError(400, `Add ${rupees(coupon.minPurchase - subtotal)} more to use this coupon`);
  }

  if (coupon.perUserLimit) {
    const used = await Order.countDocuments({
      user: userId,
      couponCode: coupon.code,
      paymentStatus: "paid",
      orderStatus: { $ne: "cancelled" },
    });
    if (used >= coupon.perUserLimit) throw new ApiError(400, "You have already used this coupon");
  }

  const discount = calculateDiscount(coupon, subtotal);
  if (discount <= 0) throw invalid();
  return { coupon, discount };
}
import Cart from "../models/Cart.js";
import ApiError from "../utils/ApiError.js";
import { priceItems } from "./cartService.js";
import { applyCoupon } from "./couponService.js";
import { availableMethods, computeShipping, getSettings } from "./settingsService.js";

// Works for both the cart and "Buy Now". The result is the only source of truth for amounts.
export async function buildSummary({ userId, buyNow, couponCode, paymentMethod = "online" }) {
  let rawItems;
  if (buyNow) {
    rawItems = [{ productId: buyNow.productId, quantity: buyNow.quantity }];
  } else {
    const cart = await Cart.findOne({ user: userId });
    rawItems = (cart?.items ?? []).map((i) => ({ productId: String(i.product), quantity: i.quantity }));
  }
  if (rawItems.length === 0) throw new ApiError(400, "Your cart is empty");

  const priced = await priceItems(rawItems);
  if (priced.items.length === 0) {
    throw new ApiError(400, buyNow ? "This piece is no longer available" : "Your cart is empty");
  }

  const settings = await getSettings();
  const paymentMethods = availableMethods(settings);
  const method = paymentMethods.find((m) => m.id === paymentMethod);
  if (!method) throw new ApiError(400, "This payment method is not available");

  let coupon = null;
  let discount = 0;
  if (couponCode) {
    const applied = await applyCoupon(couponCode, priced.subtotal, userId);
    discount = applied.discount;
    coupon = { code: applied.coupon.code, type: applied.coupon.type, value: applied.coupon.value, discount };
  }

  const afterDiscount = priced.subtotal - discount;
  const shippingCharge = computeShipping(afterDiscount, settings);
  const codFee = method.id === "cod" ? method.fee : 0;

  return {
    source: buyNow ? "buyNow" : "cart",
    items: priced.items,
    itemCount: priced.itemCount,
    subtotal: priced.subtotal,
    savings: priced.savings,
    coupon,
    discount,
    shippingCharge,
    codFee,
    total: afterDiscount + shippingCharge + codFee,
    paymentMethod: method.id,
    paymentMethods,
    hasUnavailable: priced.hasUnavailable,
    canCheckout: priced.itemCount > 0 && !priced.hasUnavailable,
  };
}
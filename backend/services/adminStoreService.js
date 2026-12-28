import Coupon from "../models/Coupon.js";
import ApiError from "../utils/ApiError.js";

export const listCoupons = () => Coupon.find().sort({ createdAt: -1 });

export const createCoupon = (data) => Coupon.create(data);

export async function updateCoupon(id, data) {
  const coupon = await Coupon.findById(id);
  if (!coupon) throw new ApiError(404, "Coupon not found");
  coupon.set(data);
  await coupon.save();
  return coupon;
}

export async function deleteCoupon(id) {
  const coupon = await Coupon.findById(id);
  if (!coupon) throw new ApiError(404, "Coupon not found");
  if (coupon.usedCount > 0) throw new ApiError(409, "This coupon has been used. Disable it instead of deleting it.");
  await coupon.deleteOne();
}
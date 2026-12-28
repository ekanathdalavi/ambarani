import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: [true, "Coupon code is required"], unique: true, uppercase: true, trim: true, maxlength: 30 },
    type: { type: String, enum: ["percent", "fixed"], required: true },
    value: {
      type: Number,
      required: true,
      min: [1, "Value must be at least 1"],
      validate: {
        validator(v) {
          return this.type !== "percent" || v <= 100;
        },
        message: "A percentage discount cannot be more than 100",
      },
    },
    minPurchase: { type: Number, default: 0, min: 0 },
    maxDiscount: { type: Number, min: 0 }, // cap for percentage coupons
    expiresAt: Date,
    usageLimit: { type: Number, min: 1 }, // total uses across all customers
    perUserLimit: { type: Number, default: 1, min: 1 }, // uses per customer
    usedCount: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Coupon", couponSchema);
import mongoose from "mongoose";

const settingSchema = new mongoose.Schema(
  {
    key: { type: String, default: "store", unique: true, immutable: true },
    shippingCharge: { type: Number, default: 0, min: 0, max: 5000 },
    // Delivery is free once the order (after any coupon) reaches this amount. Not set = no free-delivery limit.
    freeShippingThreshold: { type: Number, min: 0 },
    codEnabled: { type: Boolean, default: false },
    codFee: { type: Number, default: 0, min: 0, max: 500 },
  },
  { timestamps: true }
);

export default mongoose.model("Setting", settingSchema);
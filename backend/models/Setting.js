import mongoose from "mongoose";

const text = (max) => ({ type: String, trim: true, maxlength: max });

const settingSchema = new mongoose.Schema(
  {
    key: { type: String, default: "store", unique: true, immutable: true },
    shippingCharge: { type: Number, default: 0, min: 0, max: 5000 },
    // Delivery is free once the order (after any coupon) reaches this amount. Not set = no free-delivery limit.
    freeShippingThreshold: { type: Number, min: 0 },
    codEnabled: { type: Boolean, default: false },
    codFee: { type: Number, default: 0, min: 0, max: 500 },

    business: {
      legalName: text(120),
      addressLine1: text(150),
      addressLine2: text(150),
      city: text(60),
      state: text(60),
      pincode: { type: String, trim: true, match: [/^[1-9]\d{5}$/, "Enter a valid 6-digit pincode"] },
      gstin: {
        type: String,
        trim: true,
        uppercase: true,
        match: [/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, "Enter a valid 15-character GSTIN"],
      },
      grievanceName: text(80),
      grievanceEmail: { type: String, trim: true, lowercase: true, match: [/^\S+@\S+\.\S+$/, "Enter a valid email address"] },
      grievancePhone: text(20),
    },
  },
  { timestamps: true }
);

export default mongoose.model("Setting", settingSchema);
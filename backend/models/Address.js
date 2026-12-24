import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    fullName: { type: String, required: [true, "Full name is required"], trim: true, maxlength: 80 },
    phone: {
      type: String,
      required: [true, "Phone is required"],
      match: [/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"],
    },
    line1: { type: String, required: [true, "Address line 1 is required"], trim: true, maxlength: 150 },
    line2: { type: String, trim: true, maxlength: 150 },
    city: { type: String, required: [true, "City is required"], trim: true },
    state: { type: String, required: [true, "State is required"], trim: true },
    pincode: {
      type: String,
      required: [true, "Pincode is required"],
      match: [/^[1-9]\d{5}$/, "Enter a valid 6-digit pincode"],
    },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Address", addressSchema);
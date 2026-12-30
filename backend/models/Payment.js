import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    razorpayOrderId: { type: String, required: true, unique: true },
    razorpayPaymentId: { type: String, index: { unique: true, sparse: true } },
    razorpaySignature: String,
    amount: { type: Number, required: true, min: 0 }, // whole rupees
    currency: { type: String, default: "INR" },
    method: String, // upi, card, netbanking, wallet...
    status: {
      type: String,
      enum: ["created", "authorized", "captured", "failed", "refunded"],
      default: "created",
    },
    failureReason: String,
    refundId: String,
    events: [
      {
        type: { type: String },
        eventId: String,
        note: String,
        at: { type: Date, default: Date.now },
        _id: false,
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model("Payment", paymentSchema);
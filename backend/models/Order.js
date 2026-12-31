import mongoose from "mongoose";

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
];
export const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"];

// A copy of the product at purchase time, so later edits never change old orders
const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    slug: String,
    image: String,
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    orderNumber: { type: String, required: true, unique: true },
    source: { type: String, enum: ["cart", "buyNow"], default: "cart" },
    items: {
      type: [orderItemSchema],
      validate: [(v) => v.length > 0, "An order must have at least one item"],
    },
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      line1: { type: String, required: true },
      line2: String,
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
    },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    shippingCharge: { type: Number, default: 0, min: 0 },
    codFee: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    couponCode: String,

    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: "pending" },
    paymentMethod: { type: String, enum: ["online", "cod"], default: "online" },
    razorpayOrderId: String,
    razorpayPaymentId: String,
    paidAt: Date,

    orderStatus: { type: String, enum: ORDER_STATUSES, default: "pending" },
    statusHistory: [
      {
        status: { type: String, enum: ORDER_STATUSES, required: true },
        note: String,
        changedAt: { type: Date, default: Date.now },
        _id: false,
      },
    ],

    shipment: {
      courier: { type: String, trim: true, maxlength: 60 },
      trackingNumber: { type: String, trim: true, maxlength: 60 },
      trackingUrl: { type: String, trim: true, maxlength: 500 },
      shippedAt: Date,
      deliveredAt: Date,
    },

    cancelledAt: Date,
    cancelledBy: { type: String, enum: ["customer", "admin", "system"] },
    cancellationReason: String,

    refund: {
      status: { type: String, enum: ["creating", "initiated", "processed", "failed"] },
      razorpayRefundId: String,
      amount: Number,
      reason: String,
      requestedAt: Date,
      requestedBy: { type: String, enum: ["customer", "admin", "system"] },
      processedAt: Date,
    },

    // True while this order's stock is taken out of the shop (from checkout until cancellation)
    stockDeducted: { type: Boolean, default: false },
    reservationExpiresAt: Date,

    // Raised when something needs a human, for example a refund that could not be sent
    needsReview: { type: Boolean, default: false },
    reviewNote: String,
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1, createdAt: -1 });
orderSchema.index({ paymentStatus: 1, orderStatus: 1, reservationExpiresAt: 1 });
orderSchema.index({ razorpayOrderId: 1 }, { unique: true, sparse: true });
orderSchema.index({ paidAt: -1 });

export default mongoose.model("Order", orderSchema);
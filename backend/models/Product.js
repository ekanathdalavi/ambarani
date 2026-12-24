import mongoose from "mongoose";

export const PRODUCT_STATUSES = ["available", "out_of_stock", "discontinued", "hidden"];

const imageSchema = new mongoose.Schema({
  url: { type: String, required: true },
  publicId: { type: String, required: true }, // Cloudinary id, needed to delete/replace later
  isPrimary: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
});

const videoSchema = new mongoose.Schema({
  url: { type: String, required: true },
  publicId: { type: String, required: true },
  title: { type: String, trim: true, maxlength: 100 },
  thumbnailUrl: String,
  duration: Number, // seconds
  format: String, // mp4, mov...
  order: { type: Number, default: 0 },
});

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Product name is required"], trim: true, maxlength: 150 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug can only have lowercase letters, numbers and hyphens"],
    },
    description: { type: String, trim: true, maxlength: 3000 },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    collections: [{ type: mongoose.Schema.Types.ObjectId, ref: "Collection" }],

    mrp: { type: Number, required: [true, "Original price is required"], min: [1, "Price must be at least 1"] },
    price: {
      type: Number,
      required: [true, "Selling price is required"],
      min: [1, "Price must be at least 1"],
      validate: {
        validator(value) {
          return this.mrp === undefined || value <= this.mrp;
        },
        message: "Selling price cannot be higher than the original price",
      },
    },
    stock: { type: Number, required: true, min: [0, "Stock cannot be negative"], default: 0 },
    status: { type: String, enum: PRODUCT_STATUSES, default: "available" },

    material: { type: String, trim: true, maxlength: 200 },
    specifications: [{ label: { type: String, trim: true }, value: { type: String, trim: true }, _id: false }],

    images: [imageSchema],
    videos: [videoSchema],

    isFeatured: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    soldCount: { type: Number, default: 0, min: 0 },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },

    // Soft delete: hidden from customers, but old orders keep working
    isDeleted: { type: Boolean, default: false },
    deletedAt: Date,
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        delete ret.__v;
        delete ret.id;
        return ret;
      },
    },
  }
);

productSchema.virtual("discountPercent").get(function () {
  return this.mrp > this.price ? Math.round(((this.mrp - this.price) / this.mrp) * 100) : 0;
});

productSchema.virtual("primaryImage").get(function () {
  const primary = this.images.find((i) => i.isPrimary) ?? this.images[0];
  return primary?.url;
});

// Keep availability in step with stock (discontinued/hidden are never changed automatically)
productSchema.pre("save", async function () {
  if (this.stock <= 0 && this.status === "available") this.status = "out_of_stock";
  else if (this.stock > 0 && this.status === "out_of_stock") this.status = "available";
});

// Indexes make shop filtering and sorting fast
productSchema.index({ isDeleted: 1, status: 1, category: 1, price: 1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ soldCount: -1 });

export default mongoose.model("Product", productSchema);
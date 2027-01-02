import mongoose from "mongoose";

export const PAGE_INFO = {
  about: { title: "About Us", path: "/about" },
  faq: { title: "FAQ", path: "/faq" },
  "shipping-policy": { title: "Shipping Policy", path: "/shipping-policy" },
  "return-policy": { title: "Return & Refund Policy", path: "/return-policy" },
  "privacy-policy": { title: "Privacy Policy", path: "/privacy-policy" },
  terms: { title: "Terms & Conditions", path: "/terms" },
};
export const PAGE_SLUGS = Object.keys(PAGE_INFO);

const pageSchema = new mongoose.Schema(
  {
    slug: { type: String, enum: PAGE_SLUGS, required: true, unique: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    body: { type: String, default: "", maxlength: 20000 },
    isPublished: { type: Boolean, default: false },
    publishedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model("Page", pageSchema);
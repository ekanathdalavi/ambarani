import mongoose from "mongoose";
import { isRealDate } from "../utils/dates.js";

const dateField = {
  type: String,
  validate: { validator: isRealDate, message: "Use a valid date" },
};

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Event title is required"], trim: true, maxlength: 120 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug can only have lowercase letters, numbers and hyphens"],
    },
    description: { type: String, trim: true, maxlength: 1000 },

    // Calendar dates as "YYYY-MM-DD". A one-day event has the same start and end.
    startDate: { ...dateField, required: [true, "Start date is required"] },
    endDate: {
      ...dateField,
      required: true,
      validate: [
        dateField.validate,
        {
          validator(value) {
            return !this.startDate || value >= this.startDate;
          },
          message: "The end date cannot be before the start date",
        },
      ],
    },
    timings: { type: String, trim: true, maxlength: 100 },

    venue: { type: String, required: [true, "Venue is required"], trim: true, maxlength: 120 },
    address: { type: String, trim: true, maxlength: 200 },
    city: { type: String, required: [true, "City is required"], trim: true, maxlength: 60 },
    mapUrl: {
      type: String,
      trim: true,
      maxlength: 500,
      validate: {
        validator: (v) => !v || /^https:\/\/\S+$/i.test(v),
        message: "The map link must start with https://",
      },
    },

    image: { url: String, publicId: String },
    isPublished: { type: Boolean, default: true },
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

// A one-day event only needs a start date
eventSchema.pre("validate", async function () {
  if (!this.endDate) this.endDate = this.startDate;
});

eventSchema.index({ isPublished: 1, endDate: 1 });

export default mongoose.model("Event", eventSchema);
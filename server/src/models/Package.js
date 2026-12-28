import mongoose from "mongoose";

const itineraryItemSchema = new mongoose.Schema(
  {
    day: { type: Number, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    meals: { type: String, default: "Breakfast" },
    stay: { type: String, default: "" },
  },
  { _id: false }
);

const packageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Destination",
      required: true,
    },
    locationLabel: { type: String, required: true },
    category: {
      type: String,
      enum: ["adventure", "honeymoon", "family", "luxury", "cultural", "beach"],
      required: true,
    },
    region: {
      type: String,
      enum: ["domestic", "international"],
      required: true,
    },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, min: 0 },
    durationDays: { type: Number, required: true, min: 1 },
    durationNights: { type: Number, required: true, min: 0 },
    difficulty: {
      type: String,
      enum: ["easy", "moderate", "challenging"],
      default: "easy",
    },
    maxGroupSize: { type: Number, default: 16 },
    availableSpots: { type: Number, default: 12 },
    rating: { type: Number, default: 4.8, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0 },
    coverImage: { type: String, required: true },
    gallery: [{ type: String }],
    summary: { type: String, required: true },
    overview: { type: String, required: true },
    itinerary: [itineraryItemSchema],
    included: [{ type: String }],
    excluded: [{ type: String }],
    hotelInfo: {
      name: { type: String, default: "" },
      stars: { type: Number, default: 4 },
      description: { type: String, default: "" },
    },
    departureDates: [{ type: String }],
    featured: { type: Boolean, default: false },
    bestSeller: { type: Boolean, default: false },
  },
  { timestamps: true }
);

packageSchema.index({ title: "text", locationLabel: "text", summary: "text" });

export default mongoose.model("Package", packageSchema);

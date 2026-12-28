import mongoose from "mongoose";

const destinationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    country: { type: String, required: true, trim: true },
    city: { type: String, default: "", trim: true },
    region: {
      type: String,
      enum: ["domestic", "international"],
      required: true,
    },
    tagline: { type: String, default: "" },
    description: { type: String, required: true },
    image: { type: String, required: true },
    gallery: [{ type: String }],
    startingPrice: { type: Number, required: true, min: 0 },
    popularity: { type: Number, default: 80, min: 0, max: 100 },
    bestSeason: { type: String, default: "Oct – Mar" },
    highlights: [{ type: String }],
    featured: { type: Boolean, default: false },
    packagesCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

destinationSchema.index({ name: "text", country: "text", city: "text" });

export default mongoose.model("Destination", destinationSchema);

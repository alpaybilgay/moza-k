import mongoose from "mongoose";

const ExperienceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    description: { type: String, required: true },
    duration: { type: String, required: true },
    capacity: { type: String, required: true },
    image: { type: String, required: true },
    images: [{ type: String }], // additional gallery images
    tags: [{ type: String }],
    features: [{ type: String }],
    price: { type: String, default: "Fiyat Sorunuz" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.Experience || mongoose.model("Experience", ExperienceSchema);

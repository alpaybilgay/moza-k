import mongoose from "mongoose";

const TestimonialSchema = new mongoose.Schema(
  {
    author: { type: String, required: true },
    role: { type: String, default: "Ziyaretçi" },
    comment: { type: String, required: true },
    rating: { type: Number, default: null },
    date: { type: String, required: true },
    location: { type: String },
    image: { type: String, default: "" },
    source: { type: String, default: "site", enum: ["site", "old_site", "admin"] },
    approved: { type: Boolean, default: false },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.models.Testimonial || mongoose.model("Testimonial", TestimonialSchema);

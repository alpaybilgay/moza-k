import mongoose from "mongoose";

const TestimonialSchema = new mongoose.Schema(
  {
    author: { type: String, default: "Ziyaretçi" },
    role: { type: String, default: "Ziyaretçi" },
    comment: { type: String, default: "" },
    rating: { type: Number, default: null },
    date: { type: String, required: true },
    location: { type: String },
    image: { type: String, default: "" },
    source: { type: String, default: "site", enum: ["site", "old_site", "admin"] },
    approved: { type: Boolean, default: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "approved" },
    featured: { type: Boolean, default: false },
    replies: [
      {
        author: { type: String, required: true },
        text: { type: String, required: true },
        date: { type: String, required: true },
      }
    ],
  },
  { timestamps: true }
);

if (mongoose.models && mongoose.models.Testimonial) {
  delete mongoose.models.Testimonial;
}

export default mongoose.model("Testimonial", TestimonialSchema);

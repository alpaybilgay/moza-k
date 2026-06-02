import mongoose from "mongoose";

const PressItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    source: { type: String, required: true },
    date: { type: String, required: true },
    excerpt: { type: String, required: true },
    image: { type: String, required: true },
    url: { type: String, default: "#" },
  },
  { timestamps: true }
);

export default mongoose.models.PressItem || mongoose.model("PressItem", PressItemSchema);

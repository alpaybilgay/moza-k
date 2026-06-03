import mongoose from "mongoose";

const VisitSchema = new mongoose.Schema(
  {
    path: { type: String, required: true },
    visitedAt: { type: Date, default: Date.now },
    anonymizedIp: { type: String, required: true },
    userAgent: { type: String },
    deviceType: { type: String },
    browser: { type: String },
    referrer: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.Visit || mongoose.model("Visit", VisitSchema);

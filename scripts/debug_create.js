const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const MONGODB_URI = "mongodb://127.0.0.1:27017/rhapsodos";

// Model definition matching src/models/Testimonial.js
const ReplySchema = new mongoose.Schema({
  author: { type: String, required: true },
  text: { type: String, required: true },
  date: { type: String, required: true },
});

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
    approved: { type: Boolean, default: false },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    featured: { type: Boolean, default: false },
    replies: [ReplySchema],
  },
  { timestamps: true }
);

const Testimonial = mongoose.models.Testimonial || mongoose.model("Testimonial", TestimonialSchema);

async function test() {
  try {
    console.log("Connecting...");
    await mongoose.connect(MONGODB_URI);
    console.log("Connected.");

    const months = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
    const now = new Date();
    const dateStr = `${months[now.getMonth()]} ${now.getFullYear()}`;

    console.log("Attempting to create Testimonial...");
    const doc = await Testimonial.create({
      author: "Ziyaretçi Görseli",
      role: "Ziyaretçi",
      comment: "",
      rating: null,
      date: dateStr,
      location: "",
      image: "/uploads/mock-test.jpg",
      approved: true,
      status: "approved",
      featured: false
    });

    console.log("Success! Created document ID:", doc._id);
    // Delete it afterwards to keep clean
    await Testimonial.findByIdAndDelete(doc._id);
    console.log("Cleaned up document.");

  } catch (err) {
    console.error("ERROR CAPTURED DURING CREATE:");
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

test();

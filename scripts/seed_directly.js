const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const MONGODB_URI = "mongodb://127.0.0.1:27017/rhapsodos";

// Define the Testimonial schema locally to avoid ES modules / next config import issues
const ReplySchema = new mongoose.Schema({
  author: { type: String, required: true },
  text: { type: String, required: true },
  date: { type: String, required: true },
});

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
    replies: [ReplySchema],
  },
  { timestamps: true }
);

const Testimonial = mongoose.models.Testimonial || mongoose.model("Testimonial", TestimonialSchema);

// Mock testimonials
const mockTestimonials = [
  {
    author: "Elif S. Yılmaz",
    role: "Sanat Tarihçisi & Akademisyen",
    comment: "Troya Müzesi'ni gezdikten sonra Rhapsodos Mozaik'e gelmek harika bir bütünlük sağladı. Emine Hanım'ın mozaikleri ve mitolojik anlatımı o kadar derin ki, taşların dile geldiğine şahit oluyorsunuz. Muhteşem bir butik deneyim.",
    rating: 5,
    date: "Mayıs 2026",
    location: "İstanbul"
  },
  {
    author: "Murat Özcan",
    role: "Mimar / Atölye Katılımcısı",
    comment: "Geleneksel mozaik atölyesine eşimle katıldık. Çekiç ve örsle mermer kırmayı deneyimlemek, o antik tekniği hissetmek inanılmazdı. Çanakkale'de yapılacak en özel, en sanatsal etkinlik. Kesinlikle tavsiye ederim.",
    rating: 5,
    date: "Nisan 2026",
    location: "Ankara"
  },
  {
    author: "Charlotte Dubois",
    role: "Kültür Gezgini",
    comment: "An extraordinary place in the heart of Çanakkale! The mosaic art depicting Homer's Iliad is stunning. The artist is incredibly talented and welcoming. A must-visit boutique art experience.",
    rating: 5,
    date: "Ekim 2025",
    location: "Paris, Fransa"
  },
  {
    author: "Zeynep Aslan",
    role: "Seramik Sanatçısı",
    comment: "Atölyenin mistik kokusu ve mozaik taşlarının asil dizilimi beni büyüledi. Sadece bir sergi değil, Çanakkale'nin tarihine, Troya topraklarına yapılan felsefi bir yolculuk. Emeğinize sağlık.",
    rating: 5,
    date: "Şubat 2026",
    location: "İzmir"
  }
];

async function seed() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGODB_URI);
    console.log("Connected successfully!");

    // Clear testimonials
    console.log("Clearing existing testimonials...");
    await Testimonial.deleteMany({});
    console.log("Cleared!");

    // Load old site reviews
    let oldSiteReviews = [];
    const filePath = path.join(__dirname, "old_site_reviews_full.json");
    if (fs.existsSync(filePath)) {
      console.log("Loading old_site_reviews_full.json...");
      const fileContent = fs.readFileSync(filePath, "utf8");
      oldSiteReviews = JSON.parse(fileContent);
    } else {
      console.log("Warning: old_site_reviews_full.json not found!");
    }

    const allReviews = [];

    // Add mock reviews
    mockTestimonials.forEach(t => {
      allReviews.push({
        author: t.author,
        role: t.role || "Ziyaretçi",
        comment: t.comment,
        rating: Number(t.rating) || 5,
        date: t.date || "Haziran 2026",
        location: t.location || "",
        image: t.image || "",
        source: "site",
        approved: true,
        status: "approved",
        featured: false,
        replies: []
      });
    });

    // Add old site reviews
    oldSiteReviews.forEach(t => {
      allReviews.push({
        author: t.author,
        role: "Ziyaretçi",
        comment: t.comment,
        rating: t.rating || null,
        date: t.date,
        location: t.location || "",
        image: t.image || "",
        source: "old_site",
        approved: true,
        status: "approved",
        featured: t.featured || false,
        replies: t.replies || []
      });
    });

    if (allReviews.length > 0) {
      console.log(`Inserting ${allReviews.length} reviews...`);
      await Testimonial.insertMany(allReviews);
      console.log("Seeding complete!");
    }

  } catch (error) {
    console.error("Seeding failed:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
  }
}

seed();

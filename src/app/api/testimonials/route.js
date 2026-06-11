import { NextResponse } from "next/server";
import dbConnect from "../../../lib/db";
import Testimonial from "../../../models/Testimonial";
import { mockTestimonials } from "../../../data/mockTestimonials";

// Convert mock data to full schema
const initialMockTestimonials = mockTestimonials.map(t => {
  let replies = [];
  if (t.id === "1") {
    replies.push({
      id: "r1",
      author: "Emine Özkaya",
      text: "Değerli yorumunuz için çok teşekkür ederim Elif Hanım. Sergi evimizdeki mitolojik anlatıyı hissetmeniz benim için çok kıymetli.",
      date: "Mayıs 2026"
    });
  } else if (t.id === "2") {
    replies.push({
      id: "r2",
      author: "Emine Özkaya",
      text: "Harika yorumunuz için teşekkürler Burak Bey! Sizleri atölyemizde ağırlamak ve geleneksel yöntemleri paylaşmak çok güzeldi.",
      date: "Mayıs 2026"
    });
  }
  return {
    _id: `testimonial-${t.id}`,
    author: t.author,
    role: t.role || "Ziyaretçi",
    comment: t.comment,
    rating: Number(t.rating) || 5,
    date: t.date || "Haziran 2026",
    location: t.location || "",
    approved: true,
    status: "approved",
    featured: false,
    replies,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
});

if (!global.mockTestimonialsStore) {
  global.mockTestimonialsStore = [...initialMockTestimonials];
}

export async function GET() {
  try {
    const { mock } = await dbConnect();

    if (mock) {
      const approved = global.mockTestimonialsStore
        .filter(t => t.status === "approved" || t.approved)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return NextResponse.json({ success: true, testimonials: approved });
    }

    const testimonials = await Testimonial.find({
      $or: [{ status: "approved" }, { approved: true }]
    }).sort({ createdAt: -1 });

    return NextResponse.json({ success: true, testimonials });
  } catch (error) {
    console.error("GET /api/testimonials error:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { author, role, comment, rating, location, image } = body;

    if (!author || !comment) {
      return NextResponse.json({ success: false, error: "Eksik bilgi girdiniz." }, { status: 400 });
    }

    const { mock } = await dbConnect();
    const months = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
    const now = new Date();
    const dateStr = `${months[now.getMonth()]} ${now.getFullYear()}`;

    if (mock) {
      const newTestimonial = {
        _id: `testimonial-${Date.now()}`,
        author,
        role: role || "Ziyaretçi",
        comment,
        rating: Number(rating) || 5,
        date: dateStr,
        location: location || "",
        image: image || "",
        approved: true,
        status: "approved",
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      global.mockTestimonialsStore.push(newTestimonial);
      return NextResponse.json({ success: true, testimonial: newTestimonial });
    }

    const testimonial = await Testimonial.create({
      author,
      role: role || "Ziyaretçi",
      comment,
      rating: Number(rating) || 5,
      date: dateStr,
      location: location || "",
      image: image || "",
      approved: true,
      status: "approved",
      featured: false
    });

    return NextResponse.json({ success: true, testimonial });
  } catch (error) {
    console.error("POST /api/testimonials error:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

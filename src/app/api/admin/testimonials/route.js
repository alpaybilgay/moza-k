import { NextResponse } from "next/server";
import dbConnect from "../../../../lib/db";
import Testimonial from "../../../../models/Testimonial";
import { verifyAdmin } from "../../../../lib/auth";

export async function GET(req) {
  try {
    if (!verifyAdmin(req)) {
      return NextResponse.json({ success: false, error: "Yetkisiz erişim." }, { status: 401 });
    }

    const { mock } = await dbConnect();

    if (mock) {
      const sorted = [...global.mockTestimonialsStore]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return NextResponse.json({ success: true, testimonials: sorted });
    }

    const testimonials = await Testimonial.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, testimonials });
  } catch (error) {
    console.error("GET /api/admin/testimonials error:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    if (!verifyAdmin(req)) {
      return NextResponse.json({ success: false, error: "Yetkisiz erişim." }, { status: 401 });
    }

    const { mock } = await dbConnect();
    const body = await req.json();
    const { image } = body;

    if (!image) {
      return NextResponse.json({ success: false, error: "Görsel belirtilmedi." }, { status: 400 });
    }

    const months = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
    const now = new Date();
    const dateStr = `${months[now.getMonth()]} ${now.getFullYear()}`;

    if (mock) {
      const newTestimonial = {
        _id: `testimonial-${Date.now()}`,
        author: "Ziyaretçi Görseli",
        role: "Ziyaretçi",
        comment: "",
        rating: null,
        date: dateStr,
        location: "",
        image,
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
      author: "Ziyaretçi Görseli",
      role: "Ziyaretçi",
      comment: "",
      rating: null,
      date: dateStr,
      location: "",
      image,
      approved: true,
      status: "approved",
      featured: false
    });

    return NextResponse.json({ success: true, testimonial });
  } catch (error) {
    console.error("POST /api/admin/testimonials error:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

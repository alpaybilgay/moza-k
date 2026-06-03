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

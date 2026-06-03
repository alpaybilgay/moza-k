import { NextResponse } from "next/server";
import dbConnect from "../../../../../lib/db";
import Testimonial from "../../../../../models/Testimonial";
import { verifyAdmin } from "../../../../../lib/auth";

export async function PATCH(req, { params }) {
  try {
    if (!verifyAdmin(req)) {
      return NextResponse.json({ success: false, error: "Yetkisiz erişim." }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { status, featured } = body;

    const { mock } = await dbConnect();

    if (mock) {
      const index = global.mockTestimonialsStore.findIndex(t => t._id === id);
      if (index === -1) {
        return NextResponse.json({ success: false, error: "Yorum bulunamadı." }, { status: 404 });
      }

      const existing = global.mockTestimonialsStore[index];
      const updated = {
        ...existing,
        status: status !== undefined ? status : existing.status,
        approved: status !== undefined ? status === "approved" : existing.approved,
        featured: featured !== undefined ? featured : existing.featured,
        updatedAt: new Date().toISOString()
      };

      global.mockTestimonialsStore[index] = updated;
      return NextResponse.json({ success: true, testimonial: updated });
    }

    const testimonial = await Testimonial.findById(id);
    if (!testimonial) {
      return NextResponse.json({ success: false, error: "Yorum bulunamadı." }, { status: 404 });
    }

    if (status !== undefined) {
      testimonial.status = status;
      testimonial.approved = status === "approved";
    }
    if (featured !== undefined) {
      testimonial.featured = featured;
    }

    await testimonial.save();
    return NextResponse.json({ success: true, testimonial });
  } catch (error) {
    console.error("PATCH /api/admin/testimonials/:id error:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    if (!verifyAdmin(req)) {
      return NextResponse.json({ success: false, error: "Yetkisiz erişim." }, { status: 401 });
    }

    const { id } = await params;
    const { mock } = await dbConnect();

    if (mock) {
      const index = global.mockTestimonialsStore.findIndex(t => t._id === id);
      if (index === -1) {
        return NextResponse.json({ success: false, error: "Yorum bulunamadı." }, { status: 404 });
      }
      global.mockTestimonialsStore.splice(index, 1);
      return NextResponse.json({ success: true, message: "Yorum silindi." });
    }

    const testimonial = await Testimonial.findByIdAndDelete(id);
    if (!testimonial) {
      return NextResponse.json({ success: false, error: "Yorum bulunamadı." }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Yorum silindi." });
  } catch (error) {
    console.error("DELETE /api/admin/testimonials/:id error:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

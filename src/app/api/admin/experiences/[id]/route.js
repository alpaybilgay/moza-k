import { NextResponse } from "next/server";
import dbConnect from "../../../../../lib/db";
import Experience from "../../../../../models/Experience";
import { verifyAdmin } from "../../../../../lib/auth";

export async function PATCH(req, { params }) {
  try {
    if (!verifyAdmin(req)) {
      return NextResponse.json({ success: false, error: "Yetkisiz erişim." }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();

    const { mock } = await dbConnect();

    if (mock) {
      const idx = global.mockExperiencesStore.findIndex(e => e._id === id || e.id === id);
      if (idx === -1) {
        return NextResponse.json({ success: false, error: "Deneyim bulunamadı." }, { status: 404 });
      }

      global.mockExperiencesStore[idx] = {
        ...global.mockExperiencesStore[idx],
        ...body,
        updatedAt: new Date().toISOString()
      };
      return NextResponse.json({ success: true, experience: global.mockExperiencesStore[idx] });
    }

    const experience = await Experience.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true }
    );

    if (!experience) {
      return NextResponse.json({ success: false, error: "Deneyim bulunamadı." }, { status: 404 });
    }

    return NextResponse.json({ success: true, experience });
  } catch (error) {
    console.error("PATCH /api/admin/experiences/[id] error:", error);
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
      const initialLength = global.mockExperiencesStore.length;
      global.mockExperiencesStore = global.mockExperiencesStore.filter(e => e._id !== id && e.id !== id);
      if (global.mockExperiencesStore.length === initialLength) {
        return NextResponse.json({ success: false, error: "Deneyim bulunamadı." }, { status: 404 });
      }
      return NextResponse.json({ success: true });
    }

    const experience = await Experience.findByIdAndDelete(id);
    if (!experience) {
      return NextResponse.json({ success: false, error: "Deneyim bulunamadı." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/admin/experiences/[id] error:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

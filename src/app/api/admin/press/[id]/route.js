import { NextResponse } from "next/server";
import dbConnect from "../../../../../lib/db";
import PressItem from "../../../../../models/PressItem";
import { verifyAdmin } from "../../../../../lib/auth";

export async function PATCH(req, { params }) {
  try {
    if (!verifyAdmin(req)) {
      return NextResponse.json({ success: false, error: "Yetkisiz erişim." }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { title, source, date, excerpt, image, url, isPublished, featured } = body;

    const { mock } = await dbConnect();

    if (mock) {
      const index = global.mockPressStore.findIndex(p => p._id === id);
      if (index === -1) {
        return NextResponse.json({ success: false, error: "Haber bulunamadı." }, { status: 404 });
      }

      const existing = global.mockPressStore[index];
      const updated = {
        ...existing,
        title: title !== undefined ? title : existing.title,
        source: source !== undefined ? source : existing.source,
        date: date !== undefined ? date : existing.date,
        excerpt: excerpt !== undefined ? excerpt : existing.excerpt,
        image: image !== undefined ? image : existing.image,
        url: url !== undefined ? url : existing.url,
        isPublished: isPublished !== undefined ? isPublished : existing.isPublished,
        featured: featured !== undefined ? featured : existing.featured,
        updatedAt: new Date().toISOString()
      };

      global.mockPressStore[index] = updated;
      return NextResponse.json({ success: true, pressItem: updated });
    }

    const pressItem = await PressItem.findById(id);
    if (!pressItem) {
      return NextResponse.json({ success: false, error: "Haber bulunamadı." }, { status: 404 });
    }

    if (title !== undefined) pressItem.title = title;
    if (source !== undefined) pressItem.source = source;
    if (date !== undefined) pressItem.date = date;
    if (excerpt !== undefined) pressItem.excerpt = excerpt;
    if (image !== undefined) pressItem.image = image;
    if (url !== undefined) pressItem.url = url;
    if (isPublished !== undefined) pressItem.isPublished = isPublished;
    if (featured !== undefined) pressItem.featured = featured;

    await pressItem.save();
    return NextResponse.json({ success: true, pressItem });
  } catch (error) {
    console.error("PATCH /api/admin/press/:id error:", error);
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
      const index = global.mockPressStore.findIndex(p => p._id === id);
      if (index === -1) {
        return NextResponse.json({ success: false, error: "Haber bulunamadı." }, { status: 404 });
      }
      global.mockPressStore.splice(index, 1);
      return NextResponse.json({ success: true, message: "Haber silindi." });
    }

    const pressItem = await PressItem.findByIdAndDelete(id);
    if (!pressItem) {
      return NextResponse.json({ success: false, error: "Haber bulunamadı." }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Haber silindi." });
  } catch (error) {
    console.error("DELETE /api/admin/press/:id error:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

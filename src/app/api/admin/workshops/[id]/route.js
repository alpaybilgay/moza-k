import { NextResponse } from "next/server";
import dbConnect from "../../../../../lib/db";
import Workshop from "../../../../../models/Workshop";
import { verifyAdmin } from "../../../../../lib/auth";
import { mockWorkshops } from "../../../../../data/mockWorkshops";

if (!global.mockWorkshopsStore) {
  global.mockWorkshopsStore = [...mockWorkshops];
}

export async function PATCH(req, { params }) {
  try {
    if (!verifyAdmin(req)) {
      return NextResponse.json({ success: false, error: "Yetkisiz erişim." }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { title, description, imageUrl, category, order, isPublished } = body;

    const { mock } = await dbConnect();
    if (mock) {
      const index = global.mockWorkshopsStore.findIndex(w => w._id === id);
      if (index === -1) {
        return NextResponse.json({ success: false, error: "Atölye bulunamadı." }, { status: 454 });
      }

      const existing = global.mockWorkshopsStore[index];
      const updated = {
        ...existing,
        title: title !== undefined ? title : existing.title,
        description: description !== undefined ? description : existing.description,
        imageUrl: imageUrl !== undefined ? imageUrl : existing.imageUrl,
        category: category !== undefined ? category : existing.category,
        order: order !== undefined ? Number(order) : existing.order,
        isPublished: isPublished !== undefined ? isPublished : existing.isPublished,
        updatedAt: new Date().toISOString()
      };

      global.mockWorkshopsStore[index] = updated;
      return NextResponse.json({ success: true, workshop: updated });
    }

    const workshop = await Workshop.findById(id);
    if (!workshop) {
      return NextResponse.json({ success: false, error: "Atölye bulunamadı." }, { status: 404 });
    }

    if (title !== undefined) workshop.title = title;
    if (description !== undefined) workshop.description = description;
    if (imageUrl !== undefined) workshop.imageUrl = imageUrl;
    if (category !== undefined) workshop.category = category;
    if (order !== undefined) workshop.order = Number(order);
    if (isPublished !== undefined) workshop.isPublished = isPublished;

    await workshop.save();
    return NextResponse.json({ success: true, workshop });
  } catch (error) {
    console.error("PATCH /api/admin/workshops/:id hatası:", error);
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
      const index = global.mockWorkshopsStore.findIndex(w => w._id === id);
      if (index === -1) {
        return NextResponse.json({ success: false, error: "Atölye bulunamadı." }, { status: 404 });
      }
      global.mockWorkshopsStore.splice(index, 1);
      return NextResponse.json({ success: true, message: "Atölye silindi." });
    }

    const workshop = await Workshop.findByIdAndDelete(id);
    if (!workshop) {
      return NextResponse.json({ success: false, error: "Atölye bulunamadı." }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Atölye silindi." });
  } catch (error) {
    console.error("DELETE /api/admin/workshops/:id hatası:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

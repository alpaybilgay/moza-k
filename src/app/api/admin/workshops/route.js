import { NextResponse } from "next/server";
import dbConnect from "../../../../lib/db";
import Workshop from "../../../../models/Workshop";
import { verifyAdmin } from "../../../../lib/auth";
import { mockWorkshops } from "../../../../data/mockWorkshops";

if (!global.mockWorkshopsStore) {
  global.mockWorkshopsStore = [...mockWorkshops];
}

export async function GET(req) {
  try {
    if (!verifyAdmin(req)) {
      return NextResponse.json({ success: false, error: "Yetkisiz erişim." }, { status: 401 });
    }

    const { mock } = await dbConnect();
    if (mock) {
      const sorted = [...global.mockWorkshopsStore].sort((a, b) => (a.order || 0) - (b.order || 0));
      return NextResponse.json({ success: true, workshops: sorted });
    }

    const workshops = await Workshop.find({}).sort({ order: 1 });
    return NextResponse.json({ success: true, workshops });
  } catch (error) {
    console.error("GET /api/admin/workshops hatası:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    if (!verifyAdmin(req)) {
      return NextResponse.json({ success: false, error: "Yetkisiz erişim." }, { status: 401 });
    }

    const body = await req.json();
    const { title, description, imageUrl, category, order, isPublished } = body;

    if (!title || !description || !imageUrl || !category) {
      return NextResponse.json({ success: false, error: "Eksik bilgi girdiniz." }, { status: 400 });
    }

    const { mock } = await dbConnect();
    if (mock) {
      const newWorkshop = {
        _id: `workshop-${Date.now()}`,
        title,
        description,
        imageUrl,
        category,
        order: Number(order) || 0,
        isPublished: isPublished !== false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      global.mockWorkshopsStore.push(newWorkshop);
      return NextResponse.json({ success: true, workshop: newWorkshop });
    }

    const workshop = await Workshop.create({
      title,
      description,
      imageUrl,
      category,
      order: Number(order) || 0,
      isPublished: isPublished !== false
    });

    return NextResponse.json({ success: true, workshop });
  } catch (error) {
    console.error("POST /api/admin/workshops hatası:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

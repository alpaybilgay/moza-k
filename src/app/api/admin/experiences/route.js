import { NextResponse } from "next/server";
import dbConnect from "../../../../lib/db";
import Experience from "../../../../models/Experience";
import { verifyAdmin } from "../../../../lib/auth";

export async function GET(req) {
  try {
    if (!verifyAdmin(req)) {
      return NextResponse.json({ success: false, error: "Yetkisiz erişim." }, { status: 401 });
    }

    const { mock } = await dbConnect();

    if (mock) {
      const sorted = [...global.mockExperiencesStore]
        .sort((a, b) => (a.order || 0) - (b.order || 0));
      return NextResponse.json({ success: true, experiences: sorted });
    }

    const experiences = await Experience.find({}).sort({ order: 1 });
    return NextResponse.json({ success: true, experiences });
  } catch (error) {
    console.error("GET /api/admin/experiences error:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    if (!verifyAdmin(req)) {
      return NextResponse.json({ success: false, error: "Yetkisiz erişim." }, { status: 401 });
    }

    const body = await req.json();
    const { title, subtitle, description, duration, capacity, image, images, tags, features, price, order } = body;

    if (!title || !subtitle || !description || !duration || !capacity || !image) {
      return NextResponse.json({ success: false, error: "Eksik bilgi girdiniz." }, { status: 400 });
    }

    const { mock } = await dbConnect();

    if (mock) {
      const newExp = {
        _id: `experience-${Date.now()}`,
        title,
        subtitle,
        description,
        duration,
        capacity,
        image,
        images: images || [],
        tags: tags || [],
        features: features || [],
        price: price || "Fiyat Sorunuz",
        order: Number(order) || 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      global.mockExperiencesStore.push(newExp);
      return NextResponse.json({ success: true, experience: newExp });
    }

    const experience = await Experience.create({
      title,
      subtitle,
      description,
      duration,
      capacity,
      image,
      images: images || [],
      tags: tags || [],
      features: features || [],
      price: price || "Fiyat Sorunuz",
      order: Number(order) || 0
    });

    return NextResponse.json({ success: true, experience });
  } catch (error) {
    console.error("POST /api/admin/experiences error:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

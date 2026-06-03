import { NextResponse } from "next/server";
import dbConnect from "../../../../lib/db";
import PressItem from "../../../../models/PressItem";
import { verifyAdmin } from "../../../../lib/auth";

export async function GET(req) {
  try {
    if (!verifyAdmin(req)) {
      return NextResponse.json({ success: false, error: "Yetkisiz erişim." }, { status: 401 });
    }

    const { mock } = await dbConnect();

    if (mock) {
      const sorted = [...global.mockPressStore]
        .sort((a, b) => new Date(b.date) - new Date(a.date));
      return NextResponse.json({ success: true, press: sorted });
    }

    const press = await PressItem.find({}).sort({ date: -1 });
    return NextResponse.json({ success: true, press });
  } catch (error) {
    console.error("GET /api/admin/press error:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    if (!verifyAdmin(req)) {
      return NextResponse.json({ success: false, error: "Yetkisiz erişim." }, { status: 401 });
    }

    const body = await req.json();
    const { title, source, date, excerpt, image, url, isPublished, featured } = body;

    if (!title || !source || !excerpt || !image) {
      return NextResponse.json({ success: false, error: "Eksik bilgi girdiniz." }, { status: 400 });
    }

    const { mock } = await dbConnect();
    const months = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
    const now = new Date();
    const dateStr = date || `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;

    if (mock) {
      const newPress = {
        _id: `press-${Date.now()}`,
        title,
        source,
        date: dateStr,
        excerpt,
        image,
        url: url || "#",
        isPublished: isPublished !== false,
        featured: featured === true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      global.mockPressStore.push(newPress);
      return NextResponse.json({ success: true, pressItem: newPress });
    }

    const pressItem = await PressItem.create({
      title,
      source,
      date: dateStr,
      excerpt,
      image,
      url: url || "#",
      isPublished: isPublished !== false,
      featured: featured === true
    });

    return NextResponse.json({ success: true, pressItem });
  } catch (error) {
    console.error("POST /api/admin/press error:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

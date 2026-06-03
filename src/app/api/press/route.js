import { NextResponse } from "next/server";
import dbConnect from "../../../lib/db";
import PressItem from "../../../models/PressItem";
import { mockPress } from "../../../data/mockPress";

const initialMockPress = mockPress.map(p => ({
  _id: p.id || `press-${Date.now()}-${Math.random()}`,
  title: p.title,
  source: p.source,
  date: p.date,
  excerpt: p.excerpt,
  image: p.image,
  url: p.url,
  isPublished: true,
  featured: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
}));

if (!global.mockPressStore) {
  global.mockPressStore = [...initialMockPress];
}

export async function GET() {
  try {
    const { mock } = await dbConnect();

    if (mock) {
      const published = global.mockPressStore
        .filter(p => p.isPublished !== false)
        .sort((a, b) => new Date(b.date) - new Date(a.date));
      return NextResponse.json({ success: true, press: published });
    }

    const press = await PressItem.find({ isPublished: { $ne: false } }).sort({ date: -1 });
    return NextResponse.json({ success: true, press });
  } catch (error) {
    console.error("GET /api/press error:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

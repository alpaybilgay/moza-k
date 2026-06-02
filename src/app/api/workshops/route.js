import { NextResponse } from "next/server";
import dbConnect from "../../../lib/db";
import Workshop from "../../../models/Workshop";
import { mockWorkshops } from "../../../data/mockWorkshops";

if (!global.mockWorkshopsStore) {
  global.mockWorkshopsStore = [...mockWorkshops];
}

export async function GET() {
  try {
    const { mock } = await dbConnect();
    if (mock) {
      const published = global.mockWorkshopsStore
        .filter(w => w.isPublished)
        .sort((a, b) => (a.order || 0) - (b.order || 0));
      return NextResponse.json({ success: true, workshops: published });
    }

    const workshops = await Workshop.find({ isPublished: true }).sort({ order: 1 });
    return NextResponse.json({ success: true, workshops });
  } catch (error) {
    console.error("GET /api/workshops hatası:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

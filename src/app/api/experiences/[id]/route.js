import { NextResponse } from "next/server";
import dbConnect, { handleApiError } from "../../../../lib/db";
import Experience from "../../../../models/Experience";

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    const { mock } = await dbConnect();

    if (mock) {
      const exp = global.mockExperiencesStore.find(e => e._id === id || e.id === id);
      if (!exp) {
        return NextResponse.json({ success: false, error: "Deneyim bulunamadı." }, { status: 404 });
      }
      return NextResponse.json({ success: true, experience: exp });
    }

    const experience = await Experience.findById(id);
    if (!experience) {
      return NextResponse.json({ success: false, error: "Deneyim bulunamadı." }, { status: 404 });
    }
    return NextResponse.json({ success: true, experience });
  } catch (error) {
    return handleApiError(error, "GET /api/experiences/[id]");
  }
}

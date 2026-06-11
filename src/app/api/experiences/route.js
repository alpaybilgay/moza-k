import { NextResponse } from "next/server";
import dbConnect, { handleApiError } from "../../../lib/db";
import Experience from "../../../models/Experience";

export async function GET() {
  try {
    const { mock } = await dbConnect();

    if (mock) {
      const sorted = [...global.mockExperiencesStore]
        .sort((a, b) => (a.order || 0) - (b.order || 0));
      return NextResponse.json({ success: true, experiences: sorted });
    }

    const experiences = await Experience.find({}).sort({ order: 1 });
    return NextResponse.json({ success: true, experiences });
  } catch (error) {
    return handleApiError(error, "GET /api/experiences");
  }
}

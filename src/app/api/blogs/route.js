// Next.js App Router API Endpoint: api/blogs
import { NextResponse } from "next/server";
import { mockBlogs } from "../../../data/mockBlogs";

export async function GET() {
  return NextResponse.json({ success: true, blogs: mockBlogs });
}

export async function POST(req) {
  try {
    const data = await req.json();
    console.log("Yeni blog yazısı ekleme talebi alındı:", data);
    
    // In Faz 2 this will insert to MongoDB
    return NextResponse.json({ success: true, message: "Blog başarıyla taslak olarak eklendi.", data });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

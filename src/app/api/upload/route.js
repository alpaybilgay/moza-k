// Next.js App Router API Endpoint: api/upload
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ success: false, error: "Yüklenecek dosya bulunamadı." }, { status: 400 });
    }

    console.log("Dosya yükleme talebi:", file.name, file.size);
    
    // Mock response URL
    return NextResponse.json({ 
      success: true, 
      url: `https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=800`
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

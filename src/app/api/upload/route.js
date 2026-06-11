import { NextResponse } from "next/server";
import { uploadToR2, listFromR2 } from "../../../lib/r2";

// GET handler to list uploaded images from Cloudflare R2 (for the Media Gallery feature)
export async function GET() {
  try {
    if (!process.env.R2_ACCESS_KEY_ID || !process.env.R2_SECRET_ACCESS_KEY) {
      return NextResponse.json({ success: false, error: "Bulut depolama (R2) yapılandırılmamış." }, { status: 500 });
    }

    const images = await listFromR2("uploads");
    return NextResponse.json({ success: true, images });
  } catch (error) {
    console.error("GET /api/upload error:", error);
    return NextResponse.json({ success: false, error: "Galeri yüklenemedi." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    if (!process.env.R2_ACCESS_KEY_ID || !process.env.R2_SECRET_ACCESS_KEY) {
      return NextResponse.json({ success: false, error: "Bulut depolama (R2) yapılandırılmamış." }, { status: 500 });
    }

    const contentType = req.headers.get("content-type") || "";

    // 1. JSON Payload: Download image from external URL
    if (contentType.includes("application/json")) {
      const body = await req.json();
      const { url } = body;
      if (!url) {
        return NextResponse.json({ success: false, error: "Görsel URL'si bulunamadı." }, { status: 400 });
      }

      console.log("Harici görsel indirme talebi (R2):", url);
      const resImg = await fetch(url);
      if (!resImg.ok) {
        return NextResponse.json({ success: false, error: "Görsel adresten indirilemedi." }, { status: 400 });
      }

      const bytes = await resImg.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const filename = `url-${Date.now()}-${Math.random().toString(36).substring(2, 8)}.jpg`;
      const r2Url = await uploadToR2(buffer, filename, "image/jpeg", "uploads");

      return NextResponse.json({ success: true, url: r2Url });
    }

    // 2. Multipart Payload: Traditional file upload
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ success: false, error: "Yüklenecek dosya bulunamadı." }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Create unique filename
    const ext = file.name ? file.name.substring(file.name.lastIndexOf(".")) : ".jpg";
    const filename = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}${ext}`;
    
    const r2Url = await uploadToR2(buffer, file.name || filename, file.type || "image/jpeg", "uploads");
    console.log("Dosya R2'ye başarıyla yüklendi:", r2Url);

    return NextResponse.json({ 
      success: true, 
      url: r2Url
    });
  } catch (error) {
    console.error("POST /api/upload error:", error);
    return NextResponse.json({ success: false, error: "Dosya kaydedilemedi." }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";

// GET handler to list uploaded images (for the Media Gallery feature)
export async function GET() {
  try {
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });
    
    const files = await fs.readdir(uploadDir);
    // Filter for common image extensions
    const images = files
      .filter(file => /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(file))
      .map(file => `/uploads/${file}`);

    return NextResponse.json({ success: true, images });
  } catch (error) {
    console.error("GET /api/upload error:", error);
    return NextResponse.json({ success: false, error: "Galeri yüklenemedi." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const contentType = req.headers.get("content-type") || "";

    // 1. JSON Payload: Download image from external URL
    if (contentType.includes("application/json")) {
      const body = await req.json();
      const { url } = body;
      if (!url) {
        return NextResponse.json({ success: false, error: "Görsel URL'si bulunamadı." }, { status: 400 });
      }

      console.log("Harici görsel indirme talebi:", url);
      const resImg = await fetch(url);
      if (!resImg.ok) {
        return NextResponse.json({ success: false, error: "Görsel adresten indirilemedi." }, { status: 400 });
      }

      const bytes = await resImg.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const filename = `url-${Date.now()}-${Math.random().toString(36).substring(2, 8)}.jpg`;
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      await fs.mkdir(uploadDir, { recursive: true });

      const filePath = path.join(uploadDir, filename);
      await fs.writeFile(filePath, buffer);

      return NextResponse.json({ success: true, url: `/uploads/${filename}` });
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
    const ext = path.extname(file.name) || ".jpg";
    const filename = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}${ext}`;
    
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    // Ensure uploads directory exists
    await fs.mkdir(uploadDir, { recursive: true });
    
    const filePath = path.join(uploadDir, filename);
    await fs.writeFile(filePath, buffer);

    const fileUrl = `/uploads/${filename}`;
    console.log("Dosya başarıyla yüklendi ve kaydedildi:", fileUrl, "Boyut:", buffer.length);

    return NextResponse.json({ 
      success: true, 
      url: fileUrl
    });
  } catch (error) {
    console.error("POST /api/upload error:", error);
    return NextResponse.json({ success: false, error: "Dosya kaydedilemedi." }, { status: 500 });
  }
}

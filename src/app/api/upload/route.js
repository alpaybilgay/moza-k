import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { uploadToR2, listFromR2 } from "../../../lib/r2";

// GET handler to list uploaded images (for the Media Gallery feature)
export async function GET() {
  try {
    // If Cloudflare R2 is configured, fetch gallery list from R2 bucket
    if (process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY) {
      const images = await listFromR2("uploads");
      return NextResponse.json({ success: true, images });
    }

    // Fallback: list from local public/uploads directory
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

      // Upload to R2 if configured
      if (process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY) {
        const r2Url = await uploadToR2(buffer, filename, "image/jpeg", "uploads");
        return NextResponse.json({ success: true, url: r2Url });
      }

      // Fallback: save to local disk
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
    
    // Upload to R2 if configured
    if (process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY) {
      const r2Url = await uploadToR2(buffer, file.name || filename, file.type || "image/jpeg", "uploads");
      console.log("Dosya R2'ye başarıyla yüklendi:", r2Url);
      return NextResponse.json({ success: true, url: r2Url });
    }

    // Fallback: save to local disk
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });
    
    const filePath = path.join(uploadDir, filename);
    await fs.writeFile(filePath, buffer);

    const fileUrl = `/uploads/${filename}`;
    console.log("Dosya yerel diske başarıyla kaydedildi (Fallback):", fileUrl, "Boyut:", buffer.length);

    return NextResponse.json({ 
      success: true, 
      url: fileUrl
    });
  } catch (error) {
    console.error("POST /api/upload error:", error);
    return NextResponse.json({ success: false, error: "Dosya kaydedilemedi." }, { status: 500 });
  }
}

// Next.js App Router API Endpoint: api/auth
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    // Read credentials exclusively from server-side environment variables.
    // These are NEVER exposed to the client bundle.
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;
    const jwtSecret = process.env.JWT_SECRET;

    if (!adminEmail || !adminPassword) {
      console.error("ADMIN_EMAIL veya ADMIN_PASSWORD .env.local dosyasında tanımlanmamış.");
      return NextResponse.json(
        { success: false, error: "Sunucu yapılandırma hatası." },
        { status: 500 }
      );
    }

    if (email !== adminEmail || password !== adminPassword) {
      return NextResponse.json(
        { success: false, error: "Hatalı e-posta adresi veya şifre girdiniz." },
        { status: 401 }
      );
    }

    // Sign a real JWT with expiry
    const token = jwt.sign(
      { email: adminEmail, role: "admin" },
      jwtSecret || "fallback-secret",
      { expiresIn: "8h" }
    );

    return NextResponse.json({
      success: true,
      token,
      user: { name: "Emine Özkaya Daloğlu", email: adminEmail }
    });
  } catch (error) {
    console.error("Auth error:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

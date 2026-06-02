// Next.js App Router API Endpoint: api/auth
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    // Mock validation
    if (email === "alpay@gmail.com" && password === "alpay123") {
      return NextResponse.json({
        success: true,
        token: "mock-jwt-token-rhapsodos",
        user: { name: "Emine Özkaya Daloğlu", email: "alpay@gmail.com" }
      });
    }

    return NextResponse.json({ success: false, error: "Hatalı giriş bilgileri." }, { status: 401 });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

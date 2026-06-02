// Next.js App Router API Endpoint: api/settings
import { NextResponse } from "next/server";

let mockSettings = {
  title: "Rhapsodos Mozaik | Çanakkale Antik Troya Mozaik Sanatı",
  tel: "+90 532 000 00 00",
  email: "info@rhapsodosmozaik.com",
  address: "Kemalpaşa Mah. Fetvane Sokak No: 33/A, Çanakkale",
  hours: "Salı - Pazar: 10:00 - 19:00"
};

export async function GET() {
  return NextResponse.json({ success: true, settings: mockSettings });
}

export async function POST(req) {
  try {
    const data = await req.json();
    mockSettings = { ...mockSettings, ...data };
    
    return NextResponse.json({ success: true, settings: mockSettings });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

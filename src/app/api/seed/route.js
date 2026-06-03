// Next.js App Router API Endpoint: api/seed
import { NextResponse } from "next/server";
import dbConnect from "../../../lib/db";
import AdminUser from "../../../models/AdminUser";
import Blog from "../../../models/Blog";
import Experience from "../../../models/Experience";
import PressItem from "../../../models/PressItem";
import Testimonial from "../../../models/Testimonial";
import { hashPassword } from "../../../lib/auth";

import { mockBlogs } from "../../../data/mockBlogs";
import { mockExperiences } from "../../../data/mockExperiences";
import { mockPress } from "../../../data/mockPress";
import { mockTestimonials } from "../../../data/mockTestimonials";

export async function GET() {
  try {
    const { conn, mock } = await dbConnect();

    if (mock) {
      return NextResponse.json({
        success: false,
        error: "Veritabanı bağlantısı (.env.local MONGODB_URI) bulunamadı. Lütfen MongoDB Compass'ın açık ve MONGODB_URI'nin tanımlı olduğundan emin olun."
      }, { status: 400 });
    }

    // 1. Seed Admin User
    const adminCount = await AdminUser.countDocuments();
    let adminCreated = false;
    if (adminCount === 0) {
      const seedEmail = process.env.ADMIN_EMAIL;
      const seedPassword = process.env.ADMIN_PASSWORD;
      if (!seedEmail || !seedPassword) {
        return NextResponse.json({
          success: false,
          error: "ADMIN_EMAIL veya ADMIN_PASSWORD .env.local dosyasında tanımlanmamış. Admin kullanıcı oluşturulamadı."
        }, { status: 500 });
      }
      const hashedPassword = hashPassword(seedPassword);
      await AdminUser.create({
        email: seedEmail,
        password: hashedPassword,
        name: "Emine Özkaya Daloğlu"
      });
      adminCreated = true;
    }

    // 2. Seed Experiences
    const expCount = await Experience.countDocuments();
    let expCreated = false;
    if (expCount === 0) {
      await Experience.insertMany(mockExperiences);
      expCreated = true;
    }

    // 3. Seed Blogs
    const blogCount = await Blog.countDocuments();
    let blogsCreated = false;
    if (blogCount === 0) {
      await Blog.insertMany(mockBlogs);
      blogsCreated = true;
    }

    // 4. Seed Press Items
    const pressCount = await PressItem.countDocuments();
    let pressCreated = false;
    if (pressCount === 0) {
      await PressItem.insertMany(mockPress);
      pressCreated = true;
    }

    // 5. Seed Testimonials
    const testCount = await Testimonial.countDocuments();
    let testCreated = false;
    if (testCount === 0) {
      // Mark mock testimonials as approved so they display publicly immediately
      const approvedMockTestimonials = mockTestimonials.map(t => ({ ...t, approved: true }));
      await Testimonial.insertMany(approvedMockTestimonials);
      testCreated = true;
    }

    return NextResponse.json({
      success: true,
      message: "Veritabanı başarıyla tohumlandı (seeded).",
      details: {
        adminCreated,
        expCreated,
        blogsCreated,
        pressCreated,
        testCreated
      }
    });
  } catch (error) {
    console.error("Tohumlama hatası:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// Next.js App Router API Endpoint: api/seed
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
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

    // 5. Seed Testimonials (Clear and seed all)
    await Testimonial.deleteMany({});
    
    let oldSiteReviews = [];
    try {
      const filePath = path.join(process.cwd(), "scripts", "old_site_reviews_full.json");
      if (fs.existsSync(filePath)) {
        const fileContent = fs.readFileSync(filePath, "utf8");
        oldSiteReviews = JSON.parse(fileContent);
      }
    } catch (err) {
      console.error("Seed testimonial file read error:", err);
    }

    const allReviews = [];
    
    // 5a. Add mock testimonials
    mockTestimonials.forEach(t => {
      let replies = [];
      if (t.id === "1") {
        replies.push({
          author: "Emine Özkaya",
          text: "Değerli yorumunuz için çok teşekkür ederim Elif Hanım. Sergi evimizdeki mitolojik anlatıyı hissetmeniz benim için çok kıymetli.",
          date: "Mayıs 2026"
        });
      } else if (t.id === "2") {
        replies.push({
          author: "Emine Özkaya",
          text: "Harika yorumunuz için teşekkürler Burak Bey! Sizleri atölyemizde ağırlamak ve geleneksel yöntemleri paylaşmak çok güzeldi.",
          date: "Mayıs 2026"
        });
      }

      allReviews.push({
        author: t.author,
        role: t.role || "Ziyaretçi",
        comment: t.comment,
        rating: Number(t.rating) || 5,
        date: t.date || "Haziran 2026",
        location: t.location || "",
        image: t.image || "",
        source: "site",
        approved: true,
        status: "approved",
        featured: false,
        replies: replies
      });
    });

    // 5b. Add old site reviews
    oldSiteReviews.forEach(t => {
      allReviews.push({
        author: t.author,
        role: "Ziyaretçi",
        comment: t.comment,
        rating: t.rating || null,
        date: t.date,
        location: t.location || "",
        image: t.image || "",
        source: "old_site",
        approved: true,
        status: "approved",
        featured: t.featured || false,
        replies: t.replies || []
      });
    });

    if (allReviews.length > 0) {
      await Testimonial.insertMany(allReviews);
    }
    const testCreated = true;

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

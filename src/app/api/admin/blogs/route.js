import { NextResponse } from "next/server";
import dbConnect from "../../../../lib/db";
import Blog from "../../../../models/Blog";
import { verifyAdmin } from "../../../../lib/auth";

export async function GET(req) {
  try {
    if (!verifyAdmin(req)) {
      return NextResponse.json({ success: false, error: "Yetkisiz erişim." }, { status: 401 });
    }

    const { mock } = await dbConnect();

    if (mock) {
      const sorted = [...global.mockBlogsStore]
        .sort((a, b) => new Date(b.date) - new Date(a.date));
      return NextResponse.json({ success: true, blogs: sorted });
    }

    const blogs = await Blog.find({}).sort({ date: -1 });
    return NextResponse.json({ success: true, blogs });
  } catch (error) {
    console.error("GET /api/admin/blogs error:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    if (!verifyAdmin(req)) {
      return NextResponse.json({ success: false, error: "Yetkisiz erişim." }, { status: 401 });
    }

    const body = await req.json();
    const { title, excerpt, content, image, category, readTime, date, published } = body;

    if (!title || !excerpt || !content || !image) {
      return NextResponse.json({ success: false, error: "Eksik bilgi girdiniz." }, { status: 400 });
    }

    // Auto-generate slug from title
    const slug = title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");

    const { mock } = await dbConnect();
    const months = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
    const now = new Date();
    const dateStr = date || `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;

    if (mock) {
      const newBlog = {
        _id: `blog-${Date.now()}`,
        title,
        slug,
        excerpt,
        content,
        image,
        category: category || "Kültür & Sanat",
        readTime: readTime || "5 dk okuma",
        date: dateStr,
        published: published !== false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      global.mockBlogsStore.push(newBlog);
      return NextResponse.json({ success: true, blog: newBlog });
    }

    const blog = await Blog.create({
      title,
      slug,
      excerpt,
      content,
      image,
      category: category || "Kültür & Sanat",
      readTime: readTime || "5 dk okuma",
      date: dateStr,
      published: published !== false
    });

    return NextResponse.json({ success: true, blog });
  } catch (error) {
    console.error("POST /api/admin/blogs error:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası veya mükerrer adres (slug)." }, { status: 500 });
  }
}

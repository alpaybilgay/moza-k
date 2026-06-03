import { NextResponse } from "next/server";
import dbConnect from "../../../lib/db";
import Blog from "../../../models/Blog";
import { mockBlogs } from "../../../data/mockBlogs";

const initialMockBlogs = mockBlogs.map(b => ({
  _id: b.id || `blog-${Date.now()}-${Math.random()}`,
  title: b.title,
  slug: b.slug || `slug-${Date.now()}`,
  excerpt: b.excerpt,
  content: b.content || "",
  image: b.image,
  category: b.category || "Kültür & Sanat",
  readTime: b.readTime || "5 dk okuma",
  date: b.date,
  published: b.published !== false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
}));

if (!global.mockBlogsStore) {
  global.mockBlogsStore = [...initialMockBlogs];
}

export async function GET() {
  try {
    const { mock } = await dbConnect();

    if (mock) {
      const published = global.mockBlogsStore
        .filter(b => b.published)
        .sort((a, b) => new Date(b.date) - new Date(a.date));
      return NextResponse.json({ success: true, blogs: published });
    }

    const blogs = await Blog.find({ published: true }).sort({ date: -1 });
    return NextResponse.json({ success: true, blogs });
  } catch (error) {
    console.error("GET /api/blogs error:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

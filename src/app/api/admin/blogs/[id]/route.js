import { NextResponse } from "next/server";
import dbConnect from "../../../../../lib/db";
import Blog from "../../../../../models/Blog";
import { verifyAdmin } from "../../../../../lib/auth";

export async function PATCH(req, { params }) {
  try {
    if (!verifyAdmin(req)) {
      return NextResponse.json({ success: false, error: "Yetkisiz erişim." }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { title, excerpt, content, image, category, readTime, date, published } = body;

    const { mock } = await dbConnect();

    if (mock) {
      const index = global.mockBlogsStore.findIndex(b => b._id === id);
      if (index === -1) {
        return NextResponse.json({ success: false, error: "Yazı bulunamadı." }, { status: 404 });
      }

      const existing = global.mockBlogsStore[index];
      let newSlug = existing.slug;
      if (title !== undefined && title !== existing.title) {
        newSlug = title
          .toLowerCase()
          .trim()
          .replace(/[^\w\s-]/g, "")
          .replace(/[\s_-]+/g, "-")
          .replace(/^-+|-+$/g, "");
      }

      const updated = {
        ...existing,
        title: title !== undefined ? title : existing.title,
        slug: newSlug,
        excerpt: excerpt !== undefined ? excerpt : existing.excerpt,
        content: content !== undefined ? content : existing.content,
        image: image !== undefined ? image : existing.image,
        category: category !== undefined ? category : existing.category,
        readTime: readTime !== undefined ? readTime : existing.readTime,
        date: date !== undefined ? date : existing.date,
        published: published !== undefined ? published : existing.published,
        updatedAt: new Date().toISOString()
      };

      global.mockBlogsStore[index] = updated;
      return NextResponse.json({ success: true, blog: updated });
    }

    const blog = await Blog.findById(id);
    if (!blog) {
      return NextResponse.json({ success: false, error: "Yazı bulunamadı." }, { status: 404 });
    }

    if (title !== undefined) {
      blog.title = title;
      blog.slug = title
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/[\s_-]+/g, "-")
        .replace(/^-+|-+$/g, "");
    }
    if (excerpt !== undefined) blog.excerpt = excerpt;
    if (content !== undefined) blog.content = content;
    if (image !== undefined) blog.image = image;
    if (category !== undefined) blog.category = category;
    if (readTime !== undefined) blog.readTime = readTime;
    if (date !== undefined) blog.date = date;
    if (published !== undefined) blog.published = published;

    await blog.save();
    return NextResponse.json({ success: true, blog });
  } catch (error) {
    console.error("PATCH /api/admin/blogs/:id error:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    if (!verifyAdmin(req)) {
      return NextResponse.json({ success: false, error: "Yetkisiz erişim." }, { status: 401 });
    }

    const { id } = await params;
    const { mock } = await dbConnect();

    if (mock) {
      const index = global.mockBlogsStore.findIndex(b => b._id === id);
      if (index === -1) {
        return NextResponse.json({ success: false, error: "Yazı bulunamadı." }, { status: 404 });
      }
      global.mockBlogsStore.splice(index, 1);
      return NextResponse.json({ success: true, message: "Yazı silindi." });
    }

    const blog = await Blog.findByIdAndDelete(id);
    if (!blog) {
      return NextResponse.json({ success: false, error: "Yazı bulunamadı." }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Yazı silindi." });
  } catch (error) {
    console.error("DELETE /api/admin/blogs/:id error:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}

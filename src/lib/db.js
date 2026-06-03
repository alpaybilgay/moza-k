import mongoose from "mongoose";
import { mockTestimonials } from "../data/mockTestimonials";
import { mockBlogs } from "../data/mockBlogs";
import { mockPress } from "../data/mockPress";
import { mockWorkshops } from "../data/mockWorkshops";

// Guarantee initialization of mock stores on application startup / dbConnect import
if (typeof global !== "undefined") {
  if (!global.mockTestimonialsStore) {
    global.mockTestimonialsStore = mockTestimonials.map(t => ({
      _id: `testimonial-${t.id}`,
      author: t.author,
      role: t.role || "Ziyaretçi",
      comment: t.comment,
      rating: Number(t.rating) || 5,
      date: t.date || "Haziran 2026",
      location: t.location || "",
      approved: true,
      status: "approved",
      featured: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));
  }

  if (!global.mockBlogsStore) {
    global.mockBlogsStore = mockBlogs.map(b => ({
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
  }

  if (!global.mockPressStore) {
    global.mockPressStore = mockPress.map(p => ({
      _id: p.id || `press-${Date.now()}-${Math.random()}`,
      title: p.title,
      source: p.source,
      date: p.date,
      excerpt: p.excerpt,
      image: p.image,
      url: p.url,
      isPublished: true,
      featured: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));
  }

  if (!global.mockWorkshopsStore) {
    global.mockWorkshopsStore = [...mockWorkshops];
  }
}

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.log("Uyarı: MONGODB_URI tanımlanmamış. Veritabanı işlemleri şimdilik mock olarak çalışacaktır.");
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  if (!MONGODB_URI) {
    return { conn: null, mock: true };
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

export default dbConnect;

import mongoose from "mongoose";
import { mockTestimonials } from "../data/mockTestimonials";
import { mockBlogs } from "../data/mockBlogs";
import { mockPress } from "../data/mockPress";
import { mockExperiences } from "../data/mockExperiences";

// Guarantee initialization of mock stores on application startup / dbConnect import
if (typeof global !== "undefined") {
  if (!global.mockTestimonialsStore) {
    global.mockTestimonialsStore = mockTestimonials.map(t => {
      let replies = [];
      if (t.id === "1") {
        replies.push({
          id: "r1",
          author: "Emine Özkaya",
          text: "Değerli yorumunuz için çok teşekkür ederim Elif Hanım. Sergi evimizdeki mitolojik anlatıyı hissetmeniz benim için çok kıymetli.",
          date: "Mayıs 2026"
        });
      } else if (t.id === "2") {
        replies.push({
          id: "r2",
          author: "Emine Özkaya",
          text: "Harika yorumunuz için teşekkürler Burak Bey! Sizleri atölyemizde ağırlamak ve geleneksel yöntemleri paylaşmak çok güzeldi.",
          date: "Mayıs 2026"
        });
      }
      return {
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
        replies,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    });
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
  if (!global.mockExperiencesStore) {
    global.mockExperiencesStore = mockExperiences.map(e => ({
      _id: e.id || `experience-${Date.now()}-${Math.random()}`,
      title: e.title,
      subtitle: e.subtitle,
      description: e.description,
      duration: e.duration,
      capacity: e.capacity,
      image: e.image,
      images: e.images || [
        "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=800",
        "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=800"
      ],
      tags: e.tags || [],
      features: e.features || [],
      price: e.price || "Fiyat Sorunuz",
      order: e.order || 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));
  }
}

const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI;

if (!MONGODB_URI) {
  console.log("Uyarı: MONGODB_URI/MONGO_URI tanımlanmamış. Veritabanı işlemleri şimdilik mock olarak çalışacaktır.");
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

import { NextResponse } from "next/server";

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
      serverSelectionTimeoutMS: 5000, // Fail selection fast (5s)
      connectTimeoutMS: 5000,         // Fail connection fast (5s)
      socketTimeoutMS: 10000,        // Read timeout (10s)
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    console.error("❌ MongoDB Atlas bağlantı hatası:", e);
    throw new Error("Database connection failed");
  }

  return cached.conn;
}

export function handleApiError(error, routeName) {
  console.error(`[API Error] ${routeName} failed:`, error);
  const isDbError = error.message === "Database connection failed" ||
                    error.name === "MongooseServerSelectionError" ||
                    error.name === "MongoNetworkError" ||
                    error.message?.includes("connection") ||
                    error.message?.includes("buffering timed out") ||
                    error.message?.includes("Mongo");

  return NextResponse.json(
    { 
      success: false, 
      error: isDbError ? "Database connection failed" : "Sunucu hatası." 
    }, 
    { status: 500 }
  );
}

export default dbConnect;

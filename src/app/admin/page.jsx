"use client";

import React, { useState, useEffect } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import { 
  Users, 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Plus, 
  Trash2, 
  Edit, 
  Eye, 
  Save,
  Newspaper,
  MessageSquare,
  BookOpenText,
  Settings2,
  TrendingUp,
  Search,
  Filter,
  Star,
  FileText,
  AlertTriangle,
  ImagePlus,
  Loader2
} from "lucide-react";
// Reusable image uploader + media gallery selector with canvas image compression
// Aggressive canvas resizing and Jpeg compression utility
const compressImage = async (imgSource, filename) => {
  const imageLoader = (src) => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });

  const img = await imageLoader(imgSource);

  // Target maximum dimension of 1000px for web display (well under 200KB)
  const MAX_WIDTH = 1000;
  const MAX_HEIGHT = 1000;
  let width = img.width;
  let height = img.height;

  if (width > height) {
    if (width > MAX_WIDTH) {
      height = Math.round((height * MAX_WIDTH) / width);
      width = MAX_WIDTH;
    }
  } else {
    if (height > MAX_HEIGHT) {
      width = Math.round((width * MAX_HEIGHT) / height);
      height = MAX_HEIGHT;
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, width, height);

  // Compress to Jpeg quality 0.65 (guarantees size around 80KB - 130KB)
  const compressedBlob = await new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.65);
  });

  if (!compressedBlob) {
    throw new Error("Görsel sıkıştırılamadı.");
  }

  const formData = new FormData();
  formData.append("file", compressedBlob, filename.replace(/\.[^/.]+$/, "") + ".jpg");
  return formData;
};

// Reusable image uploader + media gallery selector with canvas image compression
const ImagePicker = ({ value, onChange, label }) => {
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryImages, setGalleryImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [optimizing, setOptimizing] = useState(false);

  const fetchGallery = async () => {
    try {
      const res = await fetch("/api/upload");
      const data = await res.json();
      if (data.success) {
        setGalleryImages(data.images || []);
      }
    } catch (err) {
      console.error("Gallery fetch failed:", err);
    }
  };

  useEffect(() => {
    if (galleryOpen) {
      fetchGallery();
    }
  }, [galleryOpen]);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);

    try {
      const reader = new FileReader();
      const dataUrl = await new Promise((resolve) => {
        reader.onload = (ev) => resolve(ev.target.result);
        reader.readAsDataURL(file);
      });

      const formData = await compressImage(dataUrl, file.name);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        onChange(data.url);
      } else {
        alert(data.error || "Yükleme başarısız.");
      }
    } catch (err) {
      console.error("Upload error:", err);
      alert("Görsel işlenirken veya yüklenirken hata oluştu.");
    } finally {
      setUploading(false);
    }
  };

  const handleOptimizeExternalUrl = async () => {
    if (!value || !value.startsWith("http")) {
      alert("Lütfen geçerli bir harici URL adresi girin.");
      return;
    }

    setOptimizing(true);

    try {
      const resDownload = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: value })
      });
      const dataDownload = await resDownload.json();
      if (!dataDownload.success || !dataDownload.url) {
        throw new Error(dataDownload.error || "Görsel indirilemedi.");
      }

      const formData = await compressImage(dataDownload.url, `optimized-${Date.now()}.jpg`);

      const resUpload = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const dataUpload = await resUpload.json();
      if (dataUpload.success) {
        onChange(dataUpload.url);
      } else {
        throw new Error(dataUpload.error || "Optimize sürüm yüklenemedi.");
      }
    } catch (err) {
      console.error("CORS-safe optimization failed:", err);
      alert("Görsel indirilemedi veya optimize edilemedi: " + err.message);
    } finally {
      setOptimizing(false);
    }
  };

  const isLocalUrl = value && value.startsWith("/uploads/");
  const isExternalUrl = value && value.startsWith("http");

  return (
    <div className="flex flex-col gap-2.5 bg-slate-900/60 p-5 rounded-xl border border-stone-800 text-left font-sans">
      <div className="flex items-center justify-between">
        <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">
          {label}
        </label>
        {isLocalUrl && (
          <span className="text-[10px] bg-green-950/30 text-green-450 border border-green-500/20 px-2 py-0.5 rounded font-bold uppercase tracking-wider font-sans">
            ✓ Optimize Edildi (Yerel)
          </span>
        )}
        {isExternalUrl && (
          <span className="text-[10px] bg-orange-950/30 text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded font-bold uppercase tracking-wider font-sans">
            ⚠️ Optimize Değil (Dış URL)
          </span>
        )}
      </div>
      
      <div className="flex flex-col sm:flex-row gap-4 items-center">
        {value ? (
          <div className="relative w-24 h-24 rounded-lg overflow-hidden border border-stone-850 shrink-0 bg-stone-900 flex items-center justify-center shadow-md">
            <img src={value} alt="Önizleme" className="w-full h-full object-cover" />
          </div>
        ) : (
          <div className="w-24 h-24 rounded-lg border-2 border-dashed border-stone-800 shrink-0 bg-stone-950 flex items-center justify-center text-stone-550 text-xs font-bold font-sans">
            Görsel Yok
          </div>
        )}

        <div className="flex-1 w-full flex flex-col gap-3">
          <input
            type="text"
            value={value}
            readOnly
            className="w-full bg-slate-950/40 border border-stone-800/80 text-stone-400 px-4 py-2.5 text-sm outline-none rounded-lg font-sans font-medium cursor-not-allowed"
            placeholder="Lütfen görsel yükleyin veya galeriden seçin"
          />

          <div className="flex flex-wrap gap-2.5">
            <label className="px-4 py-2.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 hover:text-amber-350 text-xs sm:text-sm font-bold uppercase tracking-wider rounded-lg cursor-pointer transition-all border border-amber-500/30 font-sans flex items-center gap-1.5 shadow-sm">
              {uploading ? (
                <span>Yükleniyor...</span>
              ) : (
                <>
                  <span>Görsel Yükle</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    disabled={uploading}
                  />
                </>
              )}
            </label>

            <button
              type="button"
              onClick={() => setGalleryOpen(!galleryOpen)}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-stone-300 hover:text-stone-100 text-xs sm:text-sm font-bold uppercase tracking-wider rounded-lg cursor-pointer transition-all border border-stone-800 font-sans shadow-sm"
            >
              {galleryOpen ? "Galeriyi Kapat" : "Galeriden Seç"}
            </button>

            {isExternalUrl && (
              <button
                type="button"
                onClick={handleOptimizeExternalUrl}
                disabled={optimizing}
                className="px-4 py-2.5 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 hover:text-orange-300 text-xs sm:text-sm font-bold uppercase tracking-wider rounded-lg cursor-pointer transition-all border border-orange-500/30 font-sans shadow-sm"
              >
                {optimizing ? "Optimize Ediliyor..." : "İndir & Sıkıştır"}
              </button>
            )}
          </div>
        </div>
      </div>

      {galleryOpen && (
        <div className="mt-3.5 bg-slate-950 p-4.5 rounded-xl border border-stone-850 flex flex-col gap-3.5 shadow-inner">
          <div className="flex justify-between items-center border-b border-stone-800 pb-2">
            <span className="text-xs sm:text-sm font-extrabold text-stone-300 tracking-wider font-sans uppercase">
              Medya Galerisi (Kayıtlı Resimler)
            </span>
            <button
              type="button"
              onClick={fetchGallery}
              className="text-xs font-bold text-amber-500 hover:underline uppercase font-sans cursor-pointer"
            >
              Yenile
            </button>
          </div>

          {galleryImages.length === 0 ? (
            <p className="text-stone-500 text-xs sm:text-sm italic font-sans py-3 text-center">
              Galeride henüz yüklenmiş görsel yok. Bilgisayarınızdan ilk resmi yükleyebilirsiniz!
            </p>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5 max-h-48 overflow-y-auto pr-1">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    onChange(imgUrl);
                    setGalleryOpen(false);
                  }}
                  className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all cursor-pointer bg-stone-900 group ${
                    value === imgUrl ? "border-amber-500 ring-2 ring-amber-500/20" : "border-transparent hover:border-stone-700"
                  }`}
                >
                  <img src={imgUrl} alt="Galeri resmi" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Reusable multi-image picker with media gallery selector and compression
const MultiImagePicker = ({ values = [], onChange, label }) => {
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryImages, setGalleryImages] = useState([]);
  const [uploading, setUploading] = useState(false);

  const fetchGallery = async () => {
    try {
      const res = await fetch("/api/upload");
      const data = await res.json();
      if (data.success) {
        setGalleryImages(data.images || []);
      }
    } catch (err) {
      console.error("Gallery fetch failed:", err);
    }
  };

  useEffect(() => {
    if (galleryOpen) {
      fetchGallery();
    }
  }, [galleryOpen]);

  const handleFileChange = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    const newUrls = [...values];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const reader = new FileReader();
        const dataUrl = await new Promise((resolve) => {
          reader.onload = (ev) => resolve(ev.target.result);
          reader.readAsDataURL(file);
        });

        const formData = await compressImage(dataUrl, file.name);
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();
        if (data.success) {
          newUrls.push(data.url);
        }
      }
      onChange(newUrls);
    } catch (err) {
      console.error("Multi upload error:", err);
      alert("Görseller yüklenirken hata oluştu.");
    } finally {
      setUploading(false);
    }
  };

  const handleSelectFromGallery = (url) => {
    if (values.includes(url)) {
      onChange(values.filter(v => v !== url));
    } else {
      onChange([...values, url]);
    }
  };

  const handleRemoveImage = (url) => {
    onChange(values.filter(v => v !== url));
  };

  return (
    <div className="flex flex-col gap-2.5 bg-slate-900/60 p-5 rounded-xl border border-stone-800 text-left font-sans">
      <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">
        {label}
      </label>

      {/* Selected Images Grid */}
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-3 mb-3">
        {values.map((url, index) => (
          <div key={index} className="relative aspect-square rounded-lg overflow-hidden border border-stone-850 bg-stone-900 group">
            <img src={url} className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => handleRemoveImage(url)}
              className="absolute top-1 right-1 bg-red-650 hover:bg-red-750 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
        <label className="aspect-square rounded-lg border-2 border-dashed border-stone-800 bg-stone-950 flex flex-col items-center justify-center text-stone-550 hover:text-stone-300 cursor-pointer transition-colors">
          <Plus className="w-5 h-5 mb-1" />
          <span className="text-[10px] uppercase font-bold">{uploading ? "..." : "Yükle"}</span>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            disabled={uploading}
          />
        </label>
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => setGalleryOpen(!galleryOpen)}
          className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-stone-300 hover:text-stone-100 text-xs sm:text-sm font-bold uppercase tracking-wider rounded-lg cursor-pointer transition-all border border-stone-800 shadow-sm"
        >
          {galleryOpen ? "Galeriyi Kapat" : "Galeriden Seç"}
        </button>
      </div>

      {galleryOpen && (
        <div className="mt-3.5 bg-slate-950 p-4.5 rounded-xl border border-stone-850 flex flex-col gap-3.5 shadow-inner">
          <div className="flex justify-between items-center border-b border-stone-800 pb-2">
            <span className="text-xs sm:text-sm font-extrabold text-stone-300 tracking-wider font-sans uppercase">
              Medya Galerisi (Kayıtlı Resimler)
            </span>
            <button
              type="button"
              onClick={fetchGallery}
              className="text-xs font-bold text-amber-500 hover:underline uppercase font-sans cursor-pointer"
            >
              Yenile
            </button>
          </div>

          {galleryImages.length === 0 ? (
            <p className="text-stone-500 text-xs sm:text-sm italic font-sans py-3 text-center">
              Galeride henüz yüklenmiş görsel yok. Bilgisayarınızdan ilk resmi yükleyebilirsiniz!
            </p>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5 max-h-48 overflow-y-auto pr-1">
              {galleryImages.map((img) => {
                const isSelected = values.includes(img.url);
                return (
                  <button
                    key={img.name}
                    type="button"
                    onClick={() => handleSelectFromGallery(img.url)}
                    className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all cursor-pointer bg-stone-900 group ${
                      isSelected ? "border-amber-500 ring-2 ring-amber-500/20" : "border-transparent hover:border-stone-700"
                    }`}
                  >
                    <img src={img.url} alt="Galeri resmi" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                    {isSelected && (
                      <div className="absolute inset-0 bg-amber-500/20 flex items-center justify-center">
                        <CheckCircle className="w-5 h-5 text-amber-500" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Listen to switchTab events from Topbar notifications
  useEffect(() => {
    const handleSwitchTab = (e) => {
      if (e.detail) {
        setActiveTab(e.detail);
      }
    };
    window.addEventListener("switchTab", handleSwitchTab);
    return () => window.removeEventListener("switchTab", handleSwitchTab);
  }, []);

  const getHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("adminToken") : "";
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    };
  };

  // ==========================================
  // 1. DASHBOARD / VISITS SUMMARY STATE
  // ==========================================
  const [summary, setSummary] = useState({
    todayCount: 0,
    last7DaysCount: 0,
    last30DaysCount: 0,
    totalCount: 0,
    recentVisits: [],
    topPages: [],
    dailyStats: []
  });

  const fetchSummary = async () => {
    try {
      const res = await fetch("/api/admin/visits/summary", { headers: getHeaders() });
      const data = await res.json();
      if (data.success) {
        setSummary(data.summary);
      }
    } catch (err) {
      console.error("Fetch summary error:", err);
    }
  };

  // ==========================================
  // 2. YORUMLAR (TESTIMONIALS) MODERATION STATE
  // ==========================================
  const [testimonials, setTestimonials] = useState([]);
  const [testimonialFilter, setTestimonialFilter] = useState("pending"); // pending, approved, rejected, featured
  const [testimonialUploading, setTestimonialUploading] = useState(false);
  const testimonialImageInputRef = React.useRef(null);

  const handleTestimonialImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setTestimonialUploading(true);

    try {
      // Compress image client-side to max 1000px and 65% quality JPEG
      const reader = new FileReader();
      const dataUrl = await new Promise((resolve) => {
        reader.onload = (ev) => resolve(ev.target.result);
        reader.readAsDataURL(file);
      });

      const imageLoader = (src) => new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = (err) => reject(err);
        img.src = src;
      });

      const img = await imageLoader(dataUrl);
      const MAX_WIDTH = 1000;
      const MAX_HEIGHT = 1000;
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        }
      } else {
        if (height > MAX_HEIGHT) {
          width = Math.round((width * MAX_HEIGHT) / height);
          height = MAX_HEIGHT;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);

      const compressedBlob = await new Promise((resolve) => {
        canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.65);
      });

      if (!compressedBlob) {
        throw new Error("Görsel sıkıştırılamadı.");
      }

      const formData = new FormData();
      formData.append("file", compressedBlob, file.name.replace(/\.[^/.]+$/, "") + ".jpg");

      // 1. Upload to server
      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const uploadData = await uploadRes.json();
      if (!uploadData.success || !uploadData.url) {
        throw new Error(uploadData.error || "Görsel yüklenemedi.");
      }

      // 2. Save testimonial record directly
      const token = typeof window !== "undefined" ? localStorage.getItem("adminToken") : null;
      const res = await fetch("/api/admin/testimonials", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ image: uploadData.url })
      });

      const data = await res.json();
      if (data.success) {
        alert("✓ Görsel yorum başarıyla yüklendi ve onaylandı.");
        fetchTestimonials();
      } else {
        alert("Hata: " + (data.error || "Görsel yorum kaydedilemedi."));
      }

    } catch (err) {
      console.error("Görsel yorum yükleme hatası:", err);
      alert("Hata: " + err.message);
    } finally {
      setTestimonialUploading(false);
      if (testimonialImageInputRef.current) {
        testimonialImageInputRef.current.value = "";
      }
    }
  };

  const fetchTestimonials = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/testimonials", { headers: getHeaders() });
      const data = await res.json();
      if (data.success) {
        setTestimonials(data.testimonials || []);
      }
    } catch (err) {
      console.error("Fetch testimonials error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleTestimonialStatus = async (id, status) => {
    try {
      const res = await fetch(`/api/admin/testimonials/${id}`, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (data.success) {
        fetchTestimonials();
      } else {
        alert(data.error || "İşlem başarısız.");
      }
    } catch (err) {
      alert("Hata oluştu.");
    }
  };

  const handleTestimonialFeature = async (id, currentFeatured) => {
    try {
      const res = await fetch(`/api/admin/testimonials/${id}`, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify({ featured: !currentFeatured })
      });
      const data = await res.json();
      if (data.success) {
        fetchTestimonials();
      } else {
        alert(data.error || "İşlem başarısız.");
      }
    } catch (err) {
      alert("Hata oluştu.");
    }
  };

  const handleDeleteTestimonial = async (id) => {
    if (!confirm("Bu yorumu tamamen silmek istediğinizden emin misiniz?")) return;
    try {
      const res = await fetch(`/api/admin/testimonials/${id}`, {
        method: "DELETE",
        headers: getHeaders()
      });
      const data = await res.json();
      if (data.success) {
        fetchTestimonials();
      } else {
        alert(data.error || "Silme işlemi başarısız.");
      }
    } catch (err) {
      alert("Hata oluştu.");
    }
  };

  const filteredTestimonials = testimonials.filter(t => {
    if (testimonialFilter === "pending") return t.status === "pending" || (!t.approved && t.status !== "rejected");
    if (testimonialFilter === "approved") return t.status === "approved" || t.approved;
    if (testimonialFilter === "rejected") return t.status === "rejected";
    if (testimonialFilter === "featured") return t.featured;
    return true;
  });

  // ==========================================
  // 3. BLOGS CRUD STATE
  // ==========================================
  const [blogs, setBlogs] = useState([]);
  const [blogSearch, setBlogSearch] = useState("");
  const [blogFilter, setBlogFilter] = useState("all"); // all, published, draft
  const [isBlogModalOpen, setIsBlogModalOpen] = useState(false);
  const [editingBlogId, setEditingBlogId] = useState(null);
  const [blogForm, setBlogForm] = useState({
    title: "",
    excerpt: "",
    content: "",
    image: "",
    category: "Kültür & Sanat",
    readTime: "5 dk okuma",
    date: "",
    published: true
  });

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/blogs", { headers: getHeaders() });
      const data = await res.json();
      if (data.success) {
        setBlogs(data.blogs || []);
      }
    } catch (err) {
      console.error("Fetch blogs error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenBlogAdd = () => {
    const months = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
    const now = new Date();
    const dateStr = `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;

    setBlogForm({
      title: "",
      excerpt: "",
      content: "",
      image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=800",
      category: "Kültür & Sanat",
      readTime: "5 dk okuma",
      date: dateStr,
      published: true
    });
    setEditingBlogId(null);
    setIsBlogModalOpen(true);
  };

  const handleOpenBlogEdit = (b) => {
    setBlogForm({
      title: b.title,
      excerpt: b.excerpt,
      content: b.content || "",
      image: b.image,
      category: b.category,
      readTime: b.readTime,
      date: b.date,
      published: b.published !== false
    });
    setEditingBlogId(b._id);
    setIsBlogModalOpen(true);
  };

  const handleBlogSubmit = async (e) => {
    e.preventDefault();
    const url = editingBlogId ? `/api/admin/blogs/${editingBlogId}` : "/api/admin/blogs";
    const method = editingBlogId ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: getHeaders(),
        body: JSON.stringify(blogForm)
      });
      const data = await res.json();
      if (data.success) {
        setIsBlogModalOpen(false);
        fetchBlogs();
      } else {
        alert(data.error || "Blog yazısı kaydedilemedi.");
      }
    } catch (err) {
      alert("Hata oluştu.");
    }
  };

  const handleDeleteBlog = async (id) => {
    if (!confirm("Bu yazıyı tamamen silmek istediğinizden emin misiniz?")) return;
    try {
      const res = await fetch(`/api/admin/blogs/${id}`, {
        method: "DELETE",
        headers: getHeaders()
      });
      const data = await res.json();
      if (data.success) {
        fetchBlogs();
      } else {
        alert(data.error || "Silme işlemi başarısız.");
      }
    } catch (err) {
      alert("Hata oluştu.");
    }
  };

  const filteredBlogs = blogs.filter(b => {
    const matchesSearch = b.title.toLowerCase().includes(blogSearch.toLowerCase()) || 
                          b.category.toLowerCase().includes(blogSearch.toLowerCase());
    const matchesFilter = blogFilter === "all" ? true :
                          blogFilter === "published" ? b.published : !b.published;
    return matchesSearch && matchesFilter;
  });

  // ==========================================
  // 4. BASINDA (PRESS ITEMS) CRUD STATE
  // ==========================================
  const [press, setPress] = useState([]);
  const [isPressModalOpen, setIsPressModalOpen] = useState(false);
  const [editingPressId, setEditingPressId] = useState(null);
  const [pressForm, setPressForm] = useState({
    title: "",
    source: "",
    date: "",
    excerpt: "",
    image: "",
    url: "",
    isPublished: true,
    featured: false
  });

  const fetchPress = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/press", { headers: getHeaders() });
      const data = await res.json();
      if (data.success) {
        setPress(data.press || []);
      }
    } catch (err) {
      console.error("Fetch press error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenPressAdd = () => {
    const months = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
    const now = new Date();
    const dateStr = `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;

    setPressForm({
      title: "",
      source: "",
      date: dateStr,
      excerpt: "",
      image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800",
      url: "",
      isPublished: true,
      featured: false
    });
    setEditingPressId(null);
    setIsPressModalOpen(true);
  };

  const handleOpenPressEdit = (p) => {
    setPressForm({
      title: p.title,
      source: p.source,
      date: p.date,
      excerpt: p.excerpt,
      image: p.image,
      url: p.url,
      isPublished: p.isPublished !== false,
      featured: p.featured === true
    });
    setEditingPressId(p._id);
    setIsPressModalOpen(true);
  };

  const handlePressSubmit = async (e) => {
    e.preventDefault();
    const url = editingPressId ? `/api/admin/press/${editingPressId}` : "/api/admin/press";
    const method = editingPressId ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: getHeaders(),
        body: JSON.stringify(pressForm)
      });
      const data = await res.json();
      if (data.success) {
        setIsPressModalOpen(false);
        fetchPress();
      } else {
        alert(data.error || "Basın haberi kaydedilemedi.");
      }
    } catch (err) {
      alert("Hata oluştu.");
    }
  };

  const handleDeletePress = async (id) => {
    if (!confirm("Bu haberi arşivden tamamen silmek istediğinizden emin misiniz?")) return;
    try {
      const res = await fetch(`/api/admin/press/${id}`, {
        method: "DELETE",
        headers: getHeaders()
      });
      const data = await res.json();
      if (data.success) {
        fetchPress();
      } else {
        alert(data.error || "Silme işlemi başarısız.");
      }
    } catch (err) {
      alert("Hata oluştu.");
    }
  };

  // ==========================================
  // 5. ETKİNLİKLER (EXPERIENCES) CRUD STATE
  // ==========================================
  const [experiences, setExperiences] = useState([]);
  const [experiencesLoading, setExperiencesLoading] = useState(false);
  const [isExperienceModalOpen, setIsExperienceModalOpen] = useState(false);
  const [editingExperienceId, setEditingExperienceId] = useState(null);
  const [experienceForm, setExperienceForm] = useState({
    title: "",
    subtitle: "",
    description: "",
    duration: "",
    capacity: "",
    image: "",
    images: [],
    tags: "",
    features: "",
    price: "Fiyat Sorunuz",
    order: 0
  });

  const fetchAdminExperiences = async () => {
    setExperiencesLoading(true);
    try {
      const res = await fetch("/api/admin/experiences", { headers: getHeaders() });
      const data = await res.json();
      if (data.success) {
        setExperiences(data.experiences || []);
      }
    } catch (err) {
      console.error("Fetch experiences error:", err);
    } finally {
      setExperiencesLoading(false);
    }
  };

  const handleOpenExperienceAdd = () => {
    setExperienceForm({
      title: "",
      subtitle: "",
      description: "",
      duration: "",
      capacity: "",
      image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=800",
      images: [],
      tags: "",
      features: "",
      price: "Fiyat Sorunuz",
      order: experiences.length + 1
    });
    setEditingExperienceId(null);
    setIsExperienceModalOpen(true);
  };

  const handleOpenExperienceEdit = (e) => {
    setExperienceForm({
      title: e.title,
      subtitle: e.subtitle,
      description: e.description,
      duration: e.duration,
      capacity: e.capacity,
      image: e.image,
      images: e.images || [],
      tags: (e.tags || []).join(", "),
      features: (e.features || []).join("\n"),
      price: e.price || "Fiyat Sorunuz",
      order: e.order || 0
    });
    setEditingExperienceId(e._id || e.id);
    setIsExperienceModalOpen(true);
  };

  const handleExperienceSubmit = async (e) => {
    e.preventDefault();
    const url = editingExperienceId ? `/api/admin/experiences/${editingExperienceId}` : "/api/admin/experiences";
    const method = editingExperienceId ? "PATCH" : "POST";

    const payload = {
      ...experienceForm,
      tags: experienceForm.tags.split(",").map(t => t.trim()).filter(Boolean),
      features: experienceForm.features.split("\n").map(f => f.trim()).filter(Boolean),
      order: Number(experienceForm.order) || 0
    };

    try {
      const res = await fetch(url, {
        method,
        headers: getHeaders(),
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setIsExperienceModalOpen(false);
        fetchAdminExperiences();
      } else {
        alert(data.error || "Etkinlik kaydedilemedi.");
      }
    } catch (err) {
      alert("Hata oluştu.");
    }
  };

  const handleDeleteExperience = async (id) => {
    if (!confirm("Bu etkinliği silmek istediğinizden emin misiniz?")) return;
    try {
      const res = await fetch(`/api/admin/experiences/${id}`, {
        method: "DELETE",
        headers: getHeaders()
      });
      const data = await res.json();
      if (data.success) {
        fetchAdminExperiences();
      } else {
        alert(data.error || "Silme işlemi başarısız.");
      }
    } catch (err) {
      alert("Hata oluştu.");
    }
  };

  // ==========================================
  // 6. AYARLAR STATE
  // ==========================================
  const [settings, setSettings] = useState({
    title: "Rhapsodos Mozaik | Çanakkale Antik Troya Mozaik Sanatı",
    tel: "+90 532 000 00 00",
    email: "info@rhapsodosmozaik.com",
    address: "Kemalpaşa Mah. Fetvane Sokak No: 33/A, Çanakkale",
    hours: "Salı - Pazar: 10:00 - 19:00",
    whatsapp: "+905306010639",
    instagram: "https://instagram.com/rhapsodosmozaik"
  });
  const [savedSettings, setSavedSettings] = useState(false);

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/settings");
      const data = await res.json();
      if (data.success && data.settings) {
        setSettings(data.settings);
      }
    } catch (err) {
      console.error("Fetch settings error:", err);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(settings)
      });
      const data = await res.json();
      if (data.success) {
        setSavedSettings(true);
        setTimeout(() => setSavedSettings(false), 3000);
      } else {
        alert("Ayarlar kaydedilemedi.");
      }
    } catch (err) {
      alert("Bağlantı hatası.");
    }
  };

  // ==========================================
  // TAB NAVIGATION TRIGGER
  // ==========================================
  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("adminToken") : "";
    if (!token) {
      window.location.href = "/admin/login";
      return;
    }

    if (activeTab === "dashboard") fetchSummary();
    if (activeTab === "yorumlar") fetchTestimonials();
    if (activeTab === "bloglar") fetchBlogs();
    if (activeTab === "basinda") fetchPress();
    if (activeTab === "experiences") fetchAdminExperiences();
    if (activeTab === "ayarlar") fetchSettings();
  }, [activeTab]);

  return (
    <AdminLayout activeTab={activeTab} setActiveTab={setActiveTab}>
      
      {/* 1. DASHBOARD VIEW */}
      {activeTab === "dashboard" && (
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-1 text-left">
            <h1 className="font-sans text-2xl text-stone-100 font-semibold tracking-wide">Yönetim Paneline Hoş Geldiniz</h1>
            <p className="text-xs text-stone-500 font-light">Müze web sitesinin ziyaretçi istatistiklerini ve son aktiviteleri buradan takip edebilirsiniz.</p>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-slate-900 border border-stone-800 p-6 flex items-center justify-between shadow-lg rounded-xl">
              <div className="flex flex-col text-left">
                <span className="text-[10px] tracking-widest text-stone-550 uppercase font-bold">Bugünkü Ziyaretçi</span>
                <span className="font-sans text-3xl text-amber-500 font-semibold mt-1">{summary.todayCount}</span>
              </div>
              <TrendingUp className="w-8 h-8 text-amber-500/20" />
            </div>

            <div className="bg-slate-900 border border-stone-800 p-6 flex items-center justify-between shadow-lg rounded-xl">
              <div className="flex flex-col text-left">
                <span className="text-[10px] tracking-widest text-stone-550 uppercase font-bold">Son 7 Gün</span>
                <span className="font-sans text-3xl text-orange-500 font-semibold mt-1">{summary.last7DaysCount}</span>
              </div>
              <Users className="w-8 h-8 text-orange-500/20" />
            </div>

            <div className="bg-slate-900 border border-stone-800 p-6 flex items-center justify-between shadow-lg rounded-xl">
              <div className="flex flex-col text-left">
                <span className="text-[10px] tracking-widest text-stone-550 uppercase font-bold">Son 30 Gün</span>
                <span className="font-sans text-3xl text-amber-500 font-semibold mt-1">{summary.last30DaysCount}</span>
              </div>
              <Calendar className="w-8 h-8 text-amber-500/20" />
            </div>

            <div className="bg-slate-900 border border-stone-800 p-6 flex items-center justify-between shadow-lg rounded-xl">
              <div className="flex flex-col text-left">
                <span className="text-[10px] tracking-widest text-stone-550 uppercase font-bold">Toplam Ziyaret</span>
                <span className="font-sans text-3xl text-[#bb9743] font-semibold mt-1">{summary.totalCount}</span>
              </div>
              <FileText className="w-8 h-8 text-[#bb9743]/20" />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Visits Table */}
            <div className="bg-slate-900 border border-stone-800 p-6 shadow-md rounded-xl lg:col-span-2 text-left">
              <h3 className="font-sans text-sm text-stone-200 tracking-wider mb-4 border-b border-stone-850 pb-3 flex items-center gap-2 font-bold">
                <Clock className="w-4 h-4 text-[#bb9743]" />
                Son Ziyaret Akışı
              </h3>

              <div className="overflow-x-auto w-full">
                <table className="w-full text-left text-sm font-medium text-stone-200">
                  <thead>
                    <tr className="border-b border-stone-800 font-sans text-xs sm:text-sm tracking-wider uppercase text-stone-400 font-extrabold">
                      <th className="py-2.5">Zaman</th>
                      <th className="py-2.5">Sayfa</th>
                      <th className="py-2.5">Cihaz / Tarayıcı</th>
                      <th className="py-2.5">Anonim IP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-850/30">
                    {summary.recentVisits.map((v, i) => (
                      <tr key={v._id || i} className="hover:bg-slate-950/20">
                        <td className="py-3 font-mono text-[11px] text-stone-400">
                          {new Date(v.visitedAt).toLocaleTimeString("tr-TR", {hour: '2-digit', minute:'2-digit'})}
                        </td>
                        <td className="py-3 font-medium text-stone-200">{v.path}</td>
                        <td className="py-3 text-stone-400">{v.deviceType} / {v.browser}</td>
                        <td className="py-3 text-stone-500 font-mono text-[11px]">{v.anonymizedIp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Top Visited Pages & Daily Stats */}
            <div className="flex flex-col gap-6">
              {/* Top Pages */}
              <div className="bg-slate-900 border border-stone-800 p-6 shadow-md rounded-xl text-left">
                <h3 className="font-sans text-sm text-stone-200 tracking-wider mb-4 border-b border-stone-850 pb-3 flex items-center gap-2 font-bold">
                  <Star className="w-4 h-4 text-[#bb9743]" />
                  En Çok Ziyaret Edilenler
                </h3>
                <div className="flex flex-col gap-2.5">
                  {summary.topPages.map((p, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs border-b border-stone-850/30 pb-2">
                      <span className="text-stone-300 font-mono">{p._id}</span>
                      <span className="px-2.5 py-0.5 bg-slate-950 border border-stone-800 text-[11px] text-amber-500 font-bold">{p.count} hit</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Daily Trend */}
              <div className="bg-slate-900 border border-stone-800 p-6 shadow-md rounded-xl text-left">
                <h3 className="font-sans text-sm text-stone-200 tracking-wider mb-4 border-b border-stone-850 pb-3 flex items-center gap-2 font-bold">
                  <TrendingUp className="w-4 h-4 text-[#bb9743]" />
                  Haftalık Ziyaret Trendi
                </h3>
                <div className="flex flex-col gap-2">
                  {summary.dailyStats.map((d, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs pb-1">
                      <span className="text-stone-400 font-mono">{d._id}</span>
                      <div className="flex items-center gap-2 flex-1 justify-end">
                        <div className="h-2 bg-amber-500/20 border border-amber-500/30 max-w-[120px] rounded-none hidden sm:block" style={{ width: `${Math.min(120, d.count * 2)}px` }} />
                        <span className="font-bold text-stone-200 font-mono w-8 text-right">{d.count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. YORUMLAR VIEW */}
      {activeTab === "yorumlar" && (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3 border-b border-stone-800 pb-4">
            <div className="flex justify-between items-center w-full">
              <h2 className="font-sans text-xl text-stone-150 tracking-wide">Ziyaretçi Defteri Moderasyonu</h2>
              <div>
                <input
                  type="file"
                  ref={testimonialImageInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={handleTestimonialImageUpload}
                />
                <button
                  onClick={() => testimonialImageInputRef.current?.click()}
                  disabled={testimonialUploading}
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-stone-950 text-xs uppercase font-bold tracking-wider rounded-lg cursor-pointer transition-all duration-300 flex items-center gap-1.5 shadow-[0_4px_15px_rgba(245,158,11,0.2)] disabled:opacity-50"
                >
                  {testimonialUploading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Yükleniyor...
                    </>
                  ) : (
                    <>
                      <ImagePlus className="w-3.5 h-3.5" />
                      Görsel Yorum Ekle
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Moderation Status Filters */}
            <div className="flex gap-2 bg-slate-950 border border-stone-850 p-1 rounded-lg self-start">
              <button 
                onClick={() => setTestimonialFilter("pending")}
                className={`px-3 py-1.5 text-sm tracking-wider uppercase font-extrabold rounded-md transition-all cursor-pointer ${testimonialFilter === "pending" ? "bg-[#bb9743] text-slate-950" : "text-stone-400 hover:text-stone-200"}`}
              >
                Bekleyenler
              </button>
              <button 
                onClick={() => setTestimonialFilter("approved")}
                className={`px-3 py-1.5 text-sm tracking-wider uppercase font-extrabold rounded-md transition-all cursor-pointer ${testimonialFilter === "approved" ? "bg-[#bb9743] text-slate-950" : "text-stone-400 hover:text-stone-200"}`}
              >
                Onaylananlar
              </button>
              <button 
                onClick={() => setTestimonialFilter("rejected")}
                className={`px-3 py-1.5 text-sm tracking-wider uppercase font-extrabold rounded-md transition-all cursor-pointer ${testimonialFilter === "rejected" ? "bg-[#bb9743] text-slate-950" : "text-stone-400 hover:text-stone-200"}`}
              >
                Reddedilenler
              </button>
              <button 
                onClick={() => setTestimonialFilter("featured")}
                className={`px-3 py-1.5 text-sm tracking-wider uppercase font-extrabold rounded-md transition-all cursor-pointer ${testimonialFilter === "featured" ? "bg-[#bb9743] text-slate-950" : "text-stone-400 hover:text-stone-200"}`}
              >
                Öne Çıkanlar
              </button>
            </div>
          </div>


          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
              <div className="w-8 h-8 border-2 border-amber-500/20 border-t-amber-500 rounded-full animate-spin" />
              <p className="text-stone-500 text-xs font-light">Yorumlar yükleniyor...</p>
            </div>
          ) : filteredTestimonials.length === 0 ? (
            <div className="bg-slate-900 border border-stone-800 p-12 text-center flex flex-col items-center gap-3 rounded-xl">
              <MessageSquare className="w-8 h-8 text-stone-600" />
              <h3 className="font-sans text-stone-300 text-sm font-semibold">Gösterilecek Yorum Bulunmuyor</h3>
              <p className="text-stone-500 text-xs font-light max-w-sm">Bu filtre kategorisine ait herhangi bir ziyaretçi yorumu kaydı bulunmamaktadır.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredTestimonials.map((t) => (
                <div key={t._id} className="bg-slate-900 border border-stone-800 p-5 rounded-xl flex flex-col sm:flex-row justify-between gap-4 text-left shadow-md">
                  <div className="flex flex-col gap-2 flex-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="font-sans text-sm font-bold text-[#bb9743]">{t.author}</span>
                      <span className="text-xs bg-slate-950 border border-stone-800 px-2.5 py-1 text-stone-300 font-semibold rounded-md">{t.role} {t.location ? `— ${t.location}` : ""}</span>
                      <span className="text-xs text-stone-400 ml-auto font-mono">{t.date}</span>
                    </div>
                    {/* Image thumbnail if present */}
                    {t.image && (
                      <div className="relative w-28 h-20 rounded-lg overflow-hidden border border-amber-500/20 bg-slate-950 shrink-0 mt-1">
                        <img src={t.image} alt="Yorum görseli" className="w-full h-full object-cover" />
                        <span className="absolute bottom-0 left-0 right-0 text-center text-[8px] text-amber-400/80 bg-black/50 py-0.5 font-bold uppercase tracking-widest">Görsel</span>
                      </div>
                    )}
                    <p className="text-sm sm:text-base text-stone-250 font-normal leading-relaxed">"{t.comment}"</p>
                    <div className="flex items-center gap-1.5">
                      {[...Array(Math.max(0, Math.min(5, Math.round(t.rating || 5))))].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      ))}
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-end gap-2 shrink-0 justify-center">
                    <div className="flex gap-2">
                      {t.status !== "approved" && (
                        <button 
                          onClick={() => handleTestimonialStatus(t._id, "approved")}
                          className="px-3 py-1.5 border border-green-500/20 text-green-450 hover:bg-green-500/10 text-[10px] uppercase font-bold tracking-wider rounded-lg cursor-pointer bg-green-950/20"
                        >
                          Onayla
                        </button>
                      )}
                      {t.status !== "rejected" && (
                        <button 
                          onClick={() => handleTestimonialStatus(t._id, "rejected")}
                          className="px-3 py-1.5 border border-red-500/20 text-red-400 hover:bg-red-500/10 text-[10px] uppercase font-bold tracking-wider rounded-lg cursor-pointer bg-red-950/20"
                        >
                          Reddet
                        </button>
                      )}
                      <button 
                        onClick={() => handleTestimonialFeature(t._id, t.featured)}
                        className={`px-3 py-1.5 border text-[10px] uppercase font-bold tracking-wider rounded-lg cursor-pointer ${t.featured ? "bg-amber-500/10 border-amber-500/30 text-amber-500" : "border-stone-850 text-stone-400 hover:text-stone-300"}`}
                      >
                        {t.featured ? "Öne Çıkarıldı" : "Öne Çıkar"}
                      </button>
                    </div>
                    <button 
                      onClick={() => handleDeleteTestimonial(t._id)}
                      className="text-stone-400 hover:text-red-400 text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer font-sans font-bold p-1 mt-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Yorumu Sil
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. BLOGLAR VIEW */}
      {activeTab === "bloglar" && (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-stone-800 pb-4">
            <h2 className="font-sans text-xl text-stone-150 tracking-wide text-left">Blog Yazıları Yönetimi</h2>
            <button 
              onClick={handleOpenBlogAdd}
              className="py-3 px-5 text-sm font-bold tracking-wider flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-stone-950 rounded-lg cursor-pointer transition-colors shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              Yazı Ekle
            </button>
          </div>

          {/* Search / Filter Control Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-900/60 border border-stone-850 p-4 rounded-xl">
            <div className="flex items-center gap-2 bg-slate-950 border border-stone-800 px-4 py-3 text-sm sm:col-span-2 rounded-lg">
              <Search className="w-4 h-4 text-stone-500" />
              <input 
                type="text" 
                placeholder="Başlığa veya kategoriye göre ara..." 
                value={blogSearch}
                onChange={(e) => setBlogSearch(e.target.value)}
                className="bg-transparent border-none text-stone-250 outline-none w-full"
              />
            </div>

            <div className="flex items-center gap-2 bg-slate-950 border border-stone-800 px-4 py-3 text-sm rounded-lg justify-between">
              <Filter className="w-3.5 h-3.5 text-stone-550" />
              <select 
                value={blogFilter}
                onChange={(e) => setBlogFilter(e.target.value)}
                className="bg-transparent border-none text-stone-300 outline-none cursor-pointer flex-1 text-right font-sans uppercase text-[10px] tracking-wider font-bold"
              >
                <option value="all" className="bg-slate-950">Tümü</option>
                <option value="published" className="bg-slate-950">Yayındakiler</option>
                <option value="draft" className="bg-slate-950">Taslaklar</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
              <div className="w-8 h-8 border-2 border-amber-500/20 border-t-amber-500 rounded-full animate-spin" />
              <p className="text-stone-500 text-xs font-light">Yazılar yükleniyor...</p>
            </div>
          ) : filteredBlogs.length === 0 ? (
            <div className="bg-slate-900 border border-stone-800 p-12 text-center flex flex-col items-center gap-3 rounded-xl">
              <BookOpenText className="w-8 h-8 text-stone-600" />
              <h3 className="font-sans text-stone-300 text-sm font-semibold">Makale Bulunmuyor</h3>
              <p className="text-stone-500 text-xs font-light max-w-sm">Arama sorgunuza veya filtrelerinize uygun bir blog yazısı kaydı bulunamadı.</p>
            </div>
          ) : (
            <div className="bg-slate-900 border border-stone-800 p-6 shadow-md overflow-x-auto rounded-xl">
              <table className="w-full text-left text-sm font-medium text-stone-200 min-w-[700px]">
                <thead>
                  <tr className="border-b border-stone-800 font-sans text-xs sm:text-sm tracking-wider uppercase text-stone-400 font-extrabold">
                    <th className="py-3">Kapak</th>
                    <th className="py-3">Başlık</th>
                    <th className="py-3">Kategori</th>
                    <th className="py-3 font-mono">Tarih</th>
                    <th className="py-3">Durum</th>
                    <th className="py-3 text-center">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-850/30">
                  {filteredBlogs.map((b) => (
                    <tr key={b._id} className="hover:bg-slate-950/20">
                      <td className="py-3">
                        <img src={b.image} alt={b.title} className="w-12 h-9 object-cover border border-stone-800 rounded" />
                      </td>
                      <td className="py-3 font-semibold text-stone-200 max-w-xs truncate">{b.title}</td>
                      <td className="py-3 text-stone-400">{b.category}</td>
                      <td className="py-3 text-stone-400 font-mono text-[11px]">{b.date}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded-none text-xs uppercase tracking-wide font-bold border ${
                          b.published 
                            ? "bg-green-950/30 text-green-400 border-green-500/20" 
                            : "bg-stone-900 text-stone-400 border-stone-800"
                        }`}>
                          {b.published ? "Yayında" : "Taslak"}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center justify-center gap-2.5">
                          <button 
                            onClick={() => handleOpenBlogEdit(b)}
                            className="p-1 hover:text-amber-500 text-stone-500 cursor-pointer" 
                            title="Düzenle"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDeleteBlog(b._id)}
                            className="p-1 hover:text-red-405 text-stone-500 cursor-pointer" 
                            title="Sil"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 4. BASINDA VIEW */}
      {activeTab === "basinda" && (
        <div className="flex flex-col gap-6">
          <div className="flex justify-between items-center border-b border-stone-800 pb-4">
            <h2 className="font-sans text-xl text-stone-150 tracking-wide text-left">Basın Haberleri Yönetimi</h2>
            <button 
              onClick={handleOpenPressAdd}
              className="py-3 px-5 text-sm font-bold tracking-wider flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-stone-950 rounded-lg cursor-pointer transition-colors shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              Haber Ekle
            </button>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
              <div className="w-8 h-8 border-2 border-amber-500/20 border-t-amber-500 rounded-full animate-spin" />
              <p className="text-stone-500 text-xs font-light">Haberler yükleniyor...</p>
            </div>
          ) : press.length === 0 ? (
            <div className="bg-slate-900 border border-stone-800 p-12 text-center flex flex-col items-center gap-3 rounded-xl">
              <Newspaper className="w-8 h-8 text-stone-600" />
              <h3 className="font-sans text-stone-300 text-sm font-semibold">Basın Küpürü Bulunmuyor</h3>
              <p className="text-stone-500 text-xs font-light max-w-sm">Sitede yayınlanacak basında çıkan haber arşivini "Haber Ekle" butonu ile oluşturmaya başlayın.</p>
            </div>
          ) : (
            <div className="bg-slate-900 border border-stone-800 p-6 shadow-md overflow-x-auto rounded-xl">
              <table className="w-full text-left text-sm font-medium text-stone-200 min-w-[700px]">
                <thead>
                  <tr className="border-b border-stone-800 font-sans text-xs sm:text-sm tracking-wider uppercase text-stone-400 font-extrabold">
                    <th className="py-3">Görsel</th>
                    <th className="py-3">Başlık</th>
                    <th className="py-3">Basın Organı</th>
                    <th className="py-3">Tarih</th>
                    <th className="py-3">Durum</th>
                    <th className="py-3 text-center">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-850/30">
                  {press.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-950/20">
                      <td className="py-3">
                        <img src={p.image} alt={p.title} className="w-12 h-8 object-cover border border-stone-800 rounded" />
                      </td>
                      <td className="py-3 font-semibold text-stone-200 max-w-xs truncate">{p.title}</td>
                      <td className="py-3 text-stone-400 font-sans">{p.source}</td>
                      <td className="py-3 text-stone-450 font-mono text-[11px]">{p.date}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded-none text-xs uppercase tracking-wide font-bold border ${
                          p.isPublished !== false 
                            ? "bg-green-950/30 text-green-400 border-green-500/20" 
                            : "bg-stone-900 text-stone-400 border-stone-800"
                        }`}>
                          {p.isPublished !== false ? "Yayında" : "Taslak"}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center justify-center gap-2.5">
                          <button 
                            onClick={() => handleOpenPressEdit(p)}
                            className="p-1 hover:text-amber-500 text-stone-500 cursor-pointer" 
                            title="Düzenle"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDeletePress(p._id)}
                            className="p-1 hover:text-red-405 text-stone-500 cursor-pointer" 
                            title="Sil"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}      {/* 5. ETKİNLİKLER VIEW */}
      {activeTab === "experiences" && (
        <div className="flex flex-col gap-6">
          <div className="flex justify-between items-center border-b border-stone-800 pb-4">
            <h2 className="font-sans text-xl text-stone-150 tracking-wide text-left">Deneyim & Etkinlik Yönetimi</h2>
            <button 
              onClick={handleOpenExperienceAdd}
              className="py-3 px-5 text-sm font-bold tracking-wider flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-stone-950 rounded-lg cursor-pointer transition-colors shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              Yeni Etkinlik Ekle
            </button>
          </div>

          {experiencesLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
              <div className="w-8 h-8 border-2 border-amber-500/20 border-t-amber-500 rounded-full animate-spin" />
              <p className="text-stone-500 text-xs font-light">Etkinlikler yükleniyor...</p>
            </div>
          ) : experiences.length === 0 ? (
            <div className="bg-slate-900 border border-stone-800 p-12 text-center flex flex-col items-center gap-3 rounded-xl">
              <Calendar className="w-8 h-8 text-stone-600" />
              <h3 className="font-sans text-stone-300 text-sm font-semibold">Kayıtlı Etkinlik Bulunmuyor</h3>
              <p className="text-stone-500 text-xs font-light max-w-sm">Henüz bir etkinlik programı eklememişsiniz. "Yeni Etkinlik Ekle" butonu ile ilk çalışmayı kaydedin.</p>
            </div>
          ) : (
            <div className="bg-slate-900 border border-stone-800 p-6 shadow-md overflow-x-auto rounded-xl">
              <table className="w-full text-left text-sm font-medium text-stone-200 min-w-[800px]">
                <thead>
                  <tr className="border-b border-stone-800 font-sans text-xs sm:text-sm tracking-wider uppercase text-stone-400 font-extrabold">
                    <th className="py-3">Görsel</th>
                    <th className="py-3">Alt Başlık</th>
                    <th className="py-3">Başlık</th>
                    <th className="py-3">Süre</th>
                    <th className="py-3">Kapasite</th>
                    <th className="py-3 text-center">Sıra</th>
                    <th className="py-3 text-center">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-850/30">
                  {experiences.map((exp) => (
                    <tr key={exp._id || exp.id} className="hover:bg-slate-950/20">
                      <td className="py-3">
                        <img src={exp.image} alt={exp.title} className="w-12 h-9 object-cover border border-stone-800 rounded" />
                      </td>
                      <td className="py-3 text-[#bb9743] font-bold text-xs uppercase max-w-xs truncate">{exp.subtitle}</td>
                      <td className="py-3 font-semibold text-stone-200 max-w-xs truncate">{exp.title}</td>
                      <td className="py-3 text-stone-400 text-xs">{exp.duration}</td>
                      <td className="py-3 text-stone-400 text-xs">{exp.capacity}</td>
                      <td className="py-3 text-center text-stone-300 text-xs">{exp.order}</td>
                      <td className="py-3">
                        <div className="flex items-center justify-center gap-2.5">
                          <button 
                            onClick={() => handleOpenExperienceEdit(exp)}
                            className="p-1 hover:text-amber-500 text-stone-500 cursor-pointer" 
                            title="Düzenle"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDeleteExperience(exp._id || exp.id)}
                            className="p-1 hover:text-red-405 text-stone-500 cursor-pointer" 
                            title="Sil"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}



      {/* 6. AYARLAR VIEW */}
      {activeTab === "ayarlar" && (
        <div className="flex flex-col gap-6">
          <div className="border-b border-stone-800 pb-4">
            <h2 className="font-sans text-xl text-stone-150 tracking-wide text-left">Site Ayarları Yönetimi</h2>
          </div>

          <div className="bg-slate-900 border border-stone-800 p-6 md:p-8 max-w-2xl rounded-xl">
            {savedSettings && (
              <div className="bg-green-950/20 border border-green-750/30 text-green-450 p-4 text-xs font-light mb-6 text-left">
                Müze site ayarları başarıyla veritabanına kaydedildi.
              </div>
            )}

            <form onSubmit={handleSaveSettings} className="flex flex-col gap-5 text-left">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Site Başlığı (SEO)</label>
                <input 
                  type="text" 
                  value={settings.title}
                  onChange={(e) => setSettings({ ...settings, title: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg font-sans font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Telefon</label>
                  <input 
                    type="text" 
                    value={settings.tel}
                    onChange={(e) => setSettings({ ...settings, tel: e.target.value })}
                    className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg font-sans font-medium"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">WhatsApp İletişim Numarası</label>
                  <input 
                    type="text" 
                    value={settings.whatsapp || ""}
                    onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
                    className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg font-sans font-medium"
                    placeholder="örn. +905306010639"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">E-Posta Adresi</label>
                  <input 
                    type="email" 
                    value={settings.email}
                    onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                    className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg font-sans font-medium"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Instagram Sayfa Linki</label>
                  <input 
                    type="text" 
                    value={settings.instagram || ""}
                    onChange={(e) => setSettings({ ...settings, instagram: e.target.value })}
                    className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg font-sans font-medium"
                    placeholder="https://instagram.com/..."
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Fiziksel Adres</label>
                <input 
                  type="text" 
                  value={settings.address}
                  onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg font-sans font-medium"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Ziyaret Saatleri</label>
                <input 
                  type="text" 
                  value={settings.hours}
                  onChange={(e) => setSettings({ ...settings, hours: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg font-sans font-medium"
                />
              </div>

              <button 
                type="submit" 
                className="w-full sm:w-auto px-8 py-4 text-sm font-extrabold tracking-wider mt-2 self-start flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-stone-950 rounded-lg cursor-pointer transition-all shadow-md"
              >
                <Save className="w-4 h-4" />
                Ayarları Kaydet
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
      MODALS SECTION FOR CRUD FORMS
      ========================================== */}
      
      {/* A. BLOG POST MODAL */}
      {isBlogModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-stone-800 p-6 md:p-8 w-full max-w-2xl shadow-2xl relative rounded-xl max-h-[90vh] overflow-y-auto">
            <div className="absolute top-4 left-4 w-4 h-4 border-t border-l border-amber-500/20" />
            <div className="absolute top-4 right-4 w-4 h-4 border-t border-r border-amber-500/20" />
            
            <h3 className="font-sans text-xl sm:text-2xl text-stone-100 font-extrabold tracking-wide mb-6 text-left border-b border-stone-850 pb-3">
              {editingBlogId ? "Blog Yazısını Düzenle" : "Yeni Blog Yazısı Ekle"}
            </h3>

            <form onSubmit={handleBlogSubmit} className="flex flex-col gap-4 text-left">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Kategori</label>
                  <input 
                    type="text" 
                    required
                    value={blogForm.category}
                    onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                    className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg font-sans font-medium"
                    placeholder="Kategori"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Okuma Süresi</label>
                  <input 
                    type="text" 
                    required
                    value={blogForm.readTime}
                    onChange={(e) => setBlogForm({ ...blogForm, readTime: e.target.value })}
                    className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg font-sans font-medium"
                    placeholder="örn. 5 dk okuma"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Başlık</label>
                <input 
                  type="text" 
                  required
                  value={blogForm.title}
                  onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg font-sans font-medium"
                  placeholder="Başlık"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Yazı Tarihi</label>
                <input 
                  type="text" 
                  required
                  value={blogForm.date}
                  onChange={(e) => setBlogForm({ ...blogForm, date: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-850 text-stone-200 p-2.5 text-xs outline-none focus:border-amber-500/50 rounded-lg font-sans"
                  placeholder="Tarih"
                />
              </div>

              <ImagePicker 
                label="Kapak Görseli"
                value={blogForm.image}
                onChange={(url) => setBlogForm({ ...blogForm, image: url })}
              />

              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Kısa Özet / Açıklama</label>
                <input 
                  type="text" 
                  required
                  value={blogForm.excerpt}
                  onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg font-sans font-medium"
                  placeholder="Kısa özet..."
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Makale İçeriği (Markdown veya Düz Metin)</label>
                <textarea 
                  required
                  rows={6}
                  value={blogForm.content}
                  onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg resize-none font-sans font-medium"
                  placeholder="Yazı içeriği..."
                />
              </div>

              <div className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  id="blogPublished"
                  checked={blogForm.published}
                  onChange={(e) => setBlogForm({ ...blogForm, published: e.target.checked })}
                  className="w-4 h-4 bg-slate-950 border border-stone-850 text-amber-500 rounded cursor-pointer"
                />
                <label htmlFor="blogPublished" className="text-xs text-stone-300 select-none cursor-pointer">Hemen Yayınla (Yayında Olsun)</label>
              </div>

              <div className="flex justify-end gap-3 mt-4 border-t border-stone-850 pt-4">
                <button 
                  type="button" 
                  onClick={() => setIsBlogModalOpen(false)}
                  className="px-5 py-3 text-stone-300 hover:text-stone-100 text-sm font-bold tracking-wider uppercase font-sans cursor-pointer rounded-lg hover:bg-slate-800 transition-colors"
                >
                  İptal
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-stone-950 text-sm font-extrabold tracking-wider uppercase font-sans rounded-lg cursor-pointer shadow-md"
                >
                  Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* B. BASIN HABERİ MODAL */}
      {isPressModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-stone-800 p-6 md:p-8 w-full max-w-xl shadow-2xl relative rounded-xl max-h-[90vh] overflow-y-auto">
            <div className="absolute top-4 left-4 w-4 h-4 border-t border-l border-amber-500/20" />
            <div className="absolute top-4 right-4 w-4 h-4 border-t border-r border-amber-500/20" />
            
            <h3 className="font-sans text-xl sm:text-2xl text-stone-100 font-extrabold tracking-wide mb-6 text-left border-b border-stone-850 pb-3">
              {editingPressId ? "Basın Haberini Düzenle" : "Yeni Basın Haberi Ekle"}
            </h3>

            <form onSubmit={handlePressSubmit} className="flex flex-col gap-4 text-left">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Basın Organı</label>
                  <input 
                    type="text" 
                    required
                    value={pressForm.source}
                    onChange={(e) => setPressForm({ ...pressForm, source: e.target.value })}
                    className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg font-sans font-medium"
                    placeholder="örn. Hürriyet, Milliyet"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Haber Tarihi</label>
                  <input 
                    type="text" 
                    required
                    value={pressForm.date}
                    onChange={(e) => setPressForm({ ...pressForm, date: e.target.value })}
                    className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg font-sans font-medium"
                    placeholder="Tarih"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Haber Başlığı</label>
                <input 
                  type="text" 
                  required
                  value={pressForm.title}
                  onChange={(e) => setPressForm({ ...pressForm, title: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg font-sans font-medium"
                  placeholder="Başlık"
                />
              </div>

              <ImagePicker 
                label="Haber Görseli"
                value={pressForm.image}
                onChange={(url) => setPressForm({ ...pressForm, image: url })}
              />

              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Haber Linki (URL)</label>
                <input 
                  type="text" 
                  value={pressForm.url}
                  onChange={(e) => setPressForm({ ...pressForm, url: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg font-sans font-medium"
                  placeholder="https://..."
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Açıklama / Alıntı / Özet</label>
                <textarea 
                  required
                  rows={3}
                  value={pressForm.excerpt}
                  onChange={(e) => setPressForm({ ...pressForm, excerpt: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg resize-none font-sans font-medium"
                  placeholder="Haber detayı veya özet..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <input 
                    type="checkbox" 
                    id="pressPublished"
                    checked={pressForm.isPublished}
                    onChange={(e) => setPressForm({ ...pressForm, isPublished: e.target.checked })}
                    className="w-4 h-4 bg-slate-950 border border-stone-850 text-amber-500 rounded cursor-pointer"
                  />
                  <label htmlFor="pressPublished" className="text-xs text-stone-300 select-none cursor-pointer">Yayında Olsun</label>
                </div>

                <div className="flex items-center gap-2">
                  <input 
                    type="checkbox" 
                    id="pressFeatured"
                    checked={pressForm.featured}
                    onChange={(e) => setPressForm({ ...pressForm, featured: e.target.checked })}
                    className="w-4 h-4 bg-slate-950 border border-stone-850 text-amber-500 rounded cursor-pointer"
                  />
                  <label htmlFor="pressFeatured" className="text-xs text-stone-300 select-none cursor-pointer">Öne Çıkan Haber</label>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-4 border-t border-stone-850 pt-4">
                <button 
                  type="button" 
                  onClick={() => setIsPressModalOpen(false)}
                  className="px-5 py-3 text-stone-300 hover:text-stone-100 text-sm font-bold tracking-wider uppercase font-sans cursor-pointer rounded-lg hover:bg-slate-800 transition-colors"
                >
                  İptal
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-stone-950 text-sm font-extrabold tracking-wider uppercase font-sans rounded-lg cursor-pointer shadow-md"
                >
                  Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}      {/* D. ETKİNLİK / DENEYİM MODAL */}
      {isExperienceModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-stone-800 p-6 md:p-8 w-full max-w-xl shadow-2xl relative rounded-xl max-h-[90vh] overflow-y-auto">
            <div className="absolute top-4 left-4 w-4 h-4 border-t border-l border-amber-500/20" />
            <div className="absolute top-4 right-4 w-4 h-4 border-t border-r border-amber-500/20" />
            
            <h3 className="font-sans text-xl sm:text-2xl text-stone-100 font-extrabold tracking-wide mb-6 text-left border-b border-stone-850 pb-3">
              {editingExperienceId ? "Etkinliği Düzenle" : "Yeni Etkinlik Ekle"}
            </h3>

            <form onSubmit={handleExperienceSubmit} className="flex flex-col gap-4 text-left">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Alt Başlık (Sarı Harfli Kategori)</label>
                <input 
                  type="text" 
                  required
                  value={experienceForm.subtitle}
                  onChange={(e) => setExperienceForm({ ...experienceForm, subtitle: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg font-sans font-medium"
                  placeholder="örn. Rehberli Mitolojik Sergi Deneyimi"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Etkinlik Adı (Başlık)</label>
                <input 
                  type="text" 
                  required
                  value={experienceForm.title}
                  onChange={(e) => setExperienceForm({ ...experienceForm, title: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg font-sans font-medium"
                  placeholder="örn. Troya'nın Fısıltıları"
                />
              </div>

              <ImagePicker 
                label="Ana Görsel"
                value={experienceForm.image}
                onChange={(url) => setExperienceForm({ ...experienceForm, image: url })}
              />

              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Açıklama</label>
                <textarea 
                  required
                  rows={4}
                  value={experienceForm.description}
                  onChange={(e) => setExperienceForm({ ...experienceForm, description: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg resize-none font-sans font-medium"
                  placeholder="Etkinlik açıklaması..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Süre</label>
                  <input 
                    type="text" 
                    required
                    value={experienceForm.duration}
                    onChange={(e) => setExperienceForm({ ...experienceForm, duration: e.target.value })}
                    className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg font-sans font-medium"
                    placeholder="örn. 60 Dakika"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Kapasite</label>
                  <input 
                    type="text" 
                    required
                    value={experienceForm.capacity}
                    onChange={(e) => setExperienceForm({ ...experienceForm, capacity: e.target.value })}
                    className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg font-sans font-medium"
                    placeholder="örn. En fazla 12 Kişi"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Fiyat Bilgisi</label>
                  <input 
                    type="text" 
                    value={experienceForm.price}
                    onChange={(e) => setExperienceForm({ ...experienceForm, price: e.target.value })}
                    className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg font-sans font-medium"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Sıralama (Order)</label>
                  <input 
                    type="number" 
                    value={experienceForm.order}
                    onChange={(e) => setExperienceForm({ ...experienceForm, order: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg font-sans font-medium"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Etiketler (Virgülle ayırın)</label>
                <input 
                  type="text" 
                  value={experienceForm.tags}
                  onChange={(e) => setExperienceForm({ ...experienceForm, tags: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg font-sans font-medium"
                  placeholder="örn. Mitoloji, Sergi Gezisi, Troya Destanı"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm tracking-wider text-stone-300 uppercase font-bold">Dahil Olan Özellikler (Her satıra bir özellik)</label>
                <textarea 
                  rows={3}
                  value={experienceForm.features}
                  onChange={(e) => setExperienceForm({ ...experienceForm, features: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-800 text-stone-100 px-4 py-3 text-sm sm:text-base outline-none focus:border-amber-500 rounded-lg resize-none font-sans font-medium"
                  placeholder="örn. Küratör eşliğinde birebir rehberlik&#10;İlyada Destanı'nın anlatımı"
                />
              </div>

              {/* MultiImagePicker for gallery images */}
              <MultiImagePicker 
                label="Detay Sayfası Galerisi (Ek Görseller)"
                values={experienceForm.images}
                onChange={(urls) => setExperienceForm({ ...experienceForm, images: urls })}
              />

              <div className="flex justify-end gap-3 mt-4 border-t border-stone-850 pt-4">
                <button 
                  type="button" 
                  onClick={() => setIsExperienceModalOpen(false)}
                  className="px-5 py-3 text-stone-300 hover:text-stone-100 text-sm font-bold tracking-wider uppercase font-sans cursor-pointer rounded-lg hover:bg-slate-800 transition-colors"
                >
                  İptal
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-stone-950 text-sm font-extrabold tracking-wider uppercase font-sans rounded-lg cursor-pointer shadow-md"
                >
                  Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}



    </AdminLayout>
  );
}

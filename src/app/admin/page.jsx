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
  Hammer
} from "lucide-react";
import Button from "../../components/common/Button";
import { mockExperiences } from "../../data/mockExperiences";
import { mockBlogs } from "../../data/mockBlogs";
import { mockTestimonials } from "../../data/mockTestimonials";

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState("dashboard");

  // Workshops State & Logic
  const [workshops, setWorkshops] = useState([]);
  const [workshopsLoading, setWorkshopsLoading] = useState(false);
  const [workshopForm, setWorkshopForm] = useState({
    title: "",
    description: "",
    imageUrl: "",
    category: "",
    order: 0,
    isPublished: true
  });
  const [editingWorkshopId, setEditingWorkshopId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [wsError, setWsError] = useState("");

  const getHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("adminToken") : "";
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    };
  };

  const fetchAdminWorkshops = async () => {
    setWorkshopsLoading(true);
    setWsError("");
    try {
      const res = await fetch("/api/admin/workshops", {
        headers: getHeaders()
      });
      const data = await res.json();
      if (data.success) {
        setWorkshops(data.workshops || []);
      } else {
        setWsError(data.error || "Atölyeler yüklenemedi.");
      }
    } catch (err) {
      setWsError("Bağlantı hatası.");
    } finally {
      setWorkshopsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "workshops") {
      fetchAdminWorkshops();
    }
  }, [activeTab]);

  const handleOpenAddModal = () => {
    setWorkshopForm({
      title: "",
      description: "",
      imageUrl: "",
      category: "",
      order: workshops.length + 1,
      isPublished: true
    });
    setEditingWorkshopId(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (w) => {
    setWorkshopForm({
      title: w.title,
      description: w.description,
      imageUrl: w.imageUrl,
      category: w.category,
      order: w.order,
      isPublished: w.isPublished
    });
    setEditingWorkshopId(w._id);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const url = editingWorkshopId 
      ? `/api/admin/workshops/${editingWorkshopId}`
      : "/api/admin/workshops";
    const method = editingWorkshopId ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: getHeaders(),
        body: JSON.stringify(workshopForm)
      });
      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        fetchAdminWorkshops();
      } else {
        alert(data.error || "Atölye kaydedilemedi.");
      }
    } catch (err) {
      alert("Bir hata oluştu.");
    }
  };

  const handleDeleteWorkshop = async (id) => {
    if (!confirm("Bu atölyeyi silmek istediğinizden emin misiniz?")) return;
    try {
      const res = await fetch(`/api/admin/workshops/${id}`, {
        method: "DELETE",
        headers: getHeaders()
      });
      const data = await res.json();
      if (data.success) {
        fetchAdminWorkshops();
      } else {
        alert(data.error || "Atölye silinemedi.");
      }
    } catch (err) {
      alert("Silme işlemi başarısız.");
    }
  };

  const handleTogglePublish = async (w) => {
    try {
      const res = await fetch(`/api/admin/workshops/${w._id}`, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify({ isPublished: !w.isPublished })
      });
      const data = await res.json();
      if (data.success) {
        fetchAdminWorkshops();
      } else {
        alert(data.error || "Güncelleme başarısız.");
      }
    } catch (err) {
      alert("Hata oluştu.");
    }
  };

  const [settings, setSettings] = useState({
    title: "Rhapsodos Mozaik | Çanakkale Antik Troya Mozaik Sanatı",
    tel: "+90 532 000 00 00",
    email: "info@rhapsodosmozaik.com",
    address: "Kemalpaşa Mah. Fetvane Sokak No: 33/A, Çanakkale",
    hours: "Salı - Pazar: 10:00 - 19:00"
  });

  const [saved, setSaved] = useState(false);

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  // Mock Active Bookings List
  const mockBookings = [
    { id: "1", name: "Murat Karahan", experience: "Mozaik Atölyesi", date: "2026-06-04", time: "11:00", guests: "2", phone: "+90 543 111 2233", status: "Bekliyor" },
    { id: "2", name: "Selin Yılmaz", experience: "Sergi Gezisi", date: "2026-06-05", time: "14:00", guests: "4", phone: "+90 532 444 5566", status: "Onaylandı" },
    { id: "3", name: "Jean Dupont", experience: "Rapsodi Gecesi", date: "2026-06-06", time: "20:00", guests: "2", phone: "+33 6 1234 5678", status: "İptal Edildi" }
  ];

  return (
    <AdminLayout activeTab={activeTab} setActiveTab={setActiveTab}>
      
      {/* 1. DASHBOARD TAB */}
      {activeTab === "dashboard" && (
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-1">
            <h1 className="font-serif text-2xl text-stone-100 font-semibold tracking-wide">Yönetim Paneline Hoş Geldiniz</h1>
            <p className="text-xs text-stone-500 font-light">Bugünkü mekan durumunu ve bekleyen işlemleri buradan inceleyebilirsiniz.</p>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-slate-900 border border-stone-850 p-6 flex items-center justify-between shadow-lg">
              <div className="flex flex-col">
                <span className="text-[10px] tracking-widest text-stone-500 uppercase font-medium">Toplam Rezervasyon</span>
                <span className="font-serif text-3xl text-amber-500 font-semibold mt-1">18</span>
              </div>
              <Calendar className="w-8 h-8 text-amber-500/30" />
            </div>

            <div className="bg-slate-900 border border-stone-850 p-6 flex items-center justify-between shadow-lg">
              <div className="flex flex-col">
                <span className="text-[10px] tracking-widest text-stone-500 uppercase font-medium">Deneyim sayısı</span>
                <span className="font-serif text-3xl text-orange-500 font-semibold mt-1">{mockExperiences.length}</span>
              </div>
              <Users className="w-8 h-8 text-orange-500/30" />
            </div>

            <div className="bg-slate-900 border border-stone-850 p-6 flex items-center justify-between shadow-lg">
              <div className="flex flex-col">
                <span className="text-[10px] tracking-widest text-stone-500 uppercase font-medium">Toplam Yazı</span>
                <span className="font-serif text-3xl text-amber-500 font-semibold mt-1">{mockBlogs.length}</span>
              </div>
              <Edit className="w-8 h-8 text-amber-500/30" />
            </div>

            <div className="bg-slate-900 border border-stone-850 p-6 flex items-center justify-between shadow-lg">
              <div className="flex flex-col">
                <span className="text-[10px] tracking-widest text-stone-500 uppercase font-medium">Onay Bekleyen Yorum</span>
                <span className="font-serif text-3xl text-red-500 font-semibold mt-1">2</span>
              </div>
              <Trash2 className="w-8 h-8 text-red-500/30" />
            </div>
          </div>

          {/* Pending items list */}
          <div className="bg-slate-900 border border-stone-850 p-6 shadow-md mt-4">
            <h3 className="font-serif text-base text-stone-200 tracking-wider mb-4 border-b border-stone-850 pb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-orange-500" />
              Onay Bekleyen Rezervasyon Talepleri
            </h3>

            <div className="overflow-x-auto w-full">
              <table className="w-full text-left text-xs font-light text-stone-300">
                <thead>
                  <tr className="border-b border-stone-850 font-serif text-[10px] tracking-widest uppercase text-stone-500">
                    <th className="py-3">Katılımcı</th>
                    <th className="py-3">Etkinlik</th>
                    <th className="py-3">Tarih / Saat</th>
                    <th className="py-3 text-center">Kişi</th>
                    <th className="py-3">Telefon</th>
                    <th className="py-3 text-center">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-850/50">
                  <tr className="hover:bg-slate-950/20">
                    <td className="py-4 font-medium text-stone-200">Murat Karahan</td>
                    <td className="py-4">Mozaik Atölyesi</td>
                    <td className="py-4">04 Haz 2026 / 11:00</td>
                    <td className="py-4 text-center">2</td>
                    <td className="py-4">+90 543 111 2233</td>
                    <td className="py-4 flex items-center justify-center gap-2">
                      <button className="p-1 hover:text-green-400 text-stone-500 cursor-pointer" title="Onayla">
                        <CheckCircle className="w-4 h-4" />
                      </button>
                      <button className="p-1 hover:text-red-400 text-stone-500 cursor-pointer" title="Reddet">
                        <XCircle className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. REZERVASYONLAR TAB */}
      {activeTab === "rezervasyonlar" && (
        <div className="flex flex-col gap-6">
          <div className="flex justify-between items-center border-b border-stone-850 pb-4">
            <h2 className="font-serif text-xl text-stone-150 tracking-wide">Rezervasyon Listesi</h2>
            <Button variant="primary" className="py-2 px-4 text-xs font-semibold tracking-wider flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" />
              Manuel Ekle
            </Button>
          </div>

          <div className="bg-slate-900 border border-stone-850 p-6 shadow-md overflow-x-auto">
            <table className="w-full text-left text-xs font-light text-stone-300 min-w-[700px]">
              <thead>
                <tr className="border-b border-stone-850 font-serif text-[10px] tracking-widest uppercase text-stone-500">
                  <th className="py-3">ID</th>
                  <th className="py-3">Katılımcı</th>
                  <th className="py-3">Etkinlik</th>
                  <th className="py-3">Tarih / Saat</th>
                  <th className="py-3 text-center">Kişi</th>
                  <th className="py-3">Durum</th>
                  <th className="py-3 text-center">İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-850/50">
                {mockBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-950/20">
                    <td className="py-4 text-stone-500 font-mono">#{b.id}</td>
                    <td className="py-4 font-semibold text-stone-200">{b.name}</td>
                    <td className="py-4 text-stone-350">{b.experience}</td>
                    <td className="py-4 text-stone-400">{b.date} / {b.time}</td>
                    <td className="py-4 text-center text-stone-300">{b.guests}</td>
                    <td className="py-4">
                      <span className={`px-2 py-0.5 rounded-none text-[10px] uppercase tracking-wider font-semibold ${
                        b.status === "Onaylandı" ? "bg-green-950/30 text-green-400 border border-green-500/20" :
                        b.status === "Bekliyor" ? "bg-yellow-950/30 text-yellow-400 border border-yellow-500/20" :
                        "bg-red-950/30 text-red-400 border border-red-500/20"
                      }`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="py-4 flex items-center justify-center gap-2">
                      <button className="p-1 hover:text-amber-500 text-stone-500 cursor-pointer" title="Düzenle">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button className="p-1 hover:text-red-400 text-stone-500 cursor-pointer" title="Sil">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. DENEYİMLER & ATÖLYELER TAB */}
      {activeTab === "deneyimler" && (
        <div className="flex flex-col gap-6">
          <div className="flex justify-between items-center border-b border-stone-850 pb-4">
            <h2 className="font-serif text-xl text-stone-150 tracking-wide">Etkinlik & Deneyim Yönetimi</h2>
            <Button variant="primary" className="py-2 px-4 text-xs font-semibold tracking-wider flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" />
              Yeni Ekle
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {mockExperiences.map((exp) => (
              <div key={exp.id} className="bg-slate-900 border border-stone-850 p-5 flex gap-4">
                <img src={exp.image} alt={exp.title} className="w-24 h-24 object-cover border border-stone-800" />
                <div className="flex flex-col gap-1.5 flex-1">
                  <h3 className="font-serif text-sm font-semibold text-stone-200">{exp.title}</h3>
                  <span className="text-[10px] text-orange-500 uppercase tracking-widest font-semibold">{exp.subtitle}</span>
                  <p className="text-[11px] text-stone-400 line-clamp-2 leading-relaxed font-light">{exp.description}</p>
                  
                  <div className="flex items-center gap-3 mt-2 pt-2 border-t border-stone-850/50">
                    <button className="text-xs text-stone-400 hover:text-amber-500 flex items-center gap-1 cursor-pointer">
                      <Edit className="w-3.5 h-3.5" /> Düzenle
                    </button>
                    <button className="text-xs text-stone-500 hover:text-red-400 flex items-center gap-1 cursor-pointer ml-auto">
                      <Trash2 className="w-3.5 h-3.5" /> Sil
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. BLOGLAR TAB */}
      {activeTab === "bloglar" && (
        <div className="flex flex-col gap-6">
          <div className="flex justify-between items-center border-b border-stone-850 pb-4">
            <h2 className="font-serif text-xl text-stone-150 tracking-wide">Blog Yazıları</h2>
            <Button variant="primary" className="py-2 px-4 text-xs font-semibold tracking-wider flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" />
              Yazı Ekle
            </Button>
          </div>

          <div className="bg-slate-900 border border-stone-850 p-6 shadow-md overflow-x-auto">
            <table className="w-full text-left text-xs font-light text-stone-300 min-w-[700px]">
              <thead>
                <tr className="border-b border-stone-850 font-serif text-[10px] tracking-widest uppercase text-stone-500">
                  <th className="py-3">Başlık</th>
                  <th className="py-3">Kategori</th>
                  <th className="py-3">Tarih</th>
                  <th className="py-3">Okuma Süresi</th>
                  <th className="py-3 text-center">İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-850/50">
                {mockBlogs.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-950/20">
                    <td className="py-4 font-semibold text-stone-200">{b.title}</td>
                    <td className="py-4 text-stone-400">{b.category}</td>
                    <td className="py-4 text-stone-400">{b.date}</td>
                    <td className="py-4 text-stone-400">{b.readTime}</td>
                    <td className="py-4 flex items-center justify-center gap-2">
                      <button className="p-1 hover:text-amber-500 text-stone-500 cursor-pointer" title="Düzenle">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button className="p-1 hover:text-red-400 text-stone-500 cursor-pointer" title="Sil">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. YORUMLAR TAB */}
      {activeTab === "yorumlar" && (
        <div className="flex flex-col gap-6">
          <div className="border-b border-stone-850 pb-4">
            <h2 className="font-serif text-xl text-stone-150 tracking-wide">Yorum Moderasyonu</h2>
          </div>

          <div className="bg-slate-900 border border-stone-850 p-6 shadow-md">
            <h3 className="font-serif text-xs text-amber-500 tracking-widest uppercase font-semibold mb-4">Onay Bekleyenler</h3>
            
            <div className="flex flex-col gap-4">
              <div className="border border-stone-800 p-4 bg-slate-950/20 flex flex-col sm:flex-row justify-between gap-4">
                <div className="flex flex-col gap-1.5 max-w-2xl text-left">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-stone-200">Alpay Çelik</span>
                    <span className="text-stone-500">•</span>
                    <span className="text-stone-450">Tasarımcı — İzmir</span>
                  </div>
                  <p className="text-xs text-stone-400 leading-relaxed font-light italic">\"Çanakkale'ye geldiğimde Aynalı Çarşı'yı gezerken keşfettim. Sergi anlatısı inanılmaz derin ve sürükleyiciydi.\"</p>
                </div>
                <div className="flex items-center gap-2 sm:self-center">
                  <button className="px-3 py-1.5 border border-green-500/30 text-green-400 hover:bg-green-500/10 text-[10px] uppercase tracking-wider font-semibold cursor-pointer">Onayla</button>
                  <button className="px-3 py-1.5 border border-red-500/30 text-red-400 hover:bg-red-500/10 text-[10px] uppercase tracking-wider font-semibold cursor-pointer">Sil</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. AYARLAR TAB */}
      {activeTab === "ayarlar" && (
        <div className="flex flex-col gap-6">
          <div className="border-b border-stone-850 pb-4">
            <h2 className="font-serif text-xl text-stone-150 tracking-wide">Site Ayarları</h2>
          </div>

          <div className="bg-slate-900 border border-stone-850 p-6 md:p-8 max-w-2xl">
            {saved && (
              <div className="bg-green-950/20 border border-green-750/30 text-green-400 p-4 text-xs font-light leading-relaxed mb-6">
                Ayarlar başarıyla kaydedildi.
              </div>
            )}

            <form onSubmit={handleSaveSettings} className="flex flex-col gap-5">
              {/* Title */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] tracking-widest text-stone-450 uppercase font-sans">Site Başlığı (SEO)</label>
                <input 
                  type="text" 
                  value={settings.title}
                  onChange={(e) => setSettings({ ...settings, title: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-800 text-stone-200 p-3 text-xs outline-none focus:border-amber-500/50 transition-colors"
                />
              </div>

              {/* Tel */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] tracking-widest text-stone-450 uppercase font-sans">Telefon Numarası</label>
                <input 
                  type="text" 
                  value={settings.tel}
                  onChange={(e) => setSettings({ ...settings, tel: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-800 text-stone-200 p-3 text-xs outline-none focus:border-amber-500/50 transition-colors"
                />
              </div>

              {/* Email */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] tracking-widest text-stone-450 uppercase font-sans">E-Posta Adresi</label>
                <input 
                  type="email" 
                  value={settings.email}
                  onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-800 text-stone-200 p-3 text-xs outline-none focus:border-amber-500/50 transition-colors"
                />
              </div>

              {/* Address */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] tracking-widest text-stone-450 uppercase font-sans">Fiziksel Adres</label>
                <input 
                  type="text" 
                  value={settings.address}
                  onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-800 text-stone-200 p-3 text-xs outline-none focus:border-amber-500/50 transition-colors"
                />
              </div>

              {/* Hours */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] tracking-widest text-stone-450 uppercase font-sans">Ziyaret Saatleri</label>
                <input 
                  type="text" 
                  value={settings.hours}
                  onChange={(e) => setSettings({ ...settings, hours: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-800 text-stone-200 p-3 text-xs outline-none focus:border-amber-500/50 transition-colors"
                />
              </div>

              <Button 
                type="submit" 
                variant="secondary" 
                className="w-full sm:w-auto px-8 py-3 text-xs font-semibold tracking-widest mt-2 self-start flex items-center justify-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                Ayarları Kaydet
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* 7. ATÖLYELER TAB */}
      {activeTab === "workshops" && (
        <div className="flex flex-col gap-6">
          <div className="flex justify-between items-center border-b border-stone-850 pb-4">
            <h2 className="font-serif text-xl text-stone-150 tracking-wide">Atölye Programları Yönetimi</h2>
            <Button 
              variant="primary" 
              onClick={handleOpenAddModal}
              className="py-2 px-4 text-xs font-semibold tracking-wider flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Yeni Atölye Ekle
            </Button>
          </div>

          {wsError && (
            <div className="bg-red-950/20 border border-red-750/30 text-red-400 p-3.5 text-xs font-light mb-4">
              {wsError}
            </div>
          )}

          {workshopsLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
              <div className="w-8 h-8 border-2 border-amber-500/20 border-t-amber-500 rounded-full animate-spin" />
              <p className="text-stone-500 text-xs font-light">Atölyeler yükleniyor...</p>
            </div>
          ) : workshops.length === 0 ? (
            <div className="bg-slate-900 border border-stone-850 p-12 text-center flex flex-col items-center gap-3">
              <Hammer className="w-8 h-8 text-stone-600" />
              <h3 className="font-serif text-stone-300 text-sm font-semibold">Kayıtlı Atölye Bulunmuyor</h3>
              <p className="text-stone-500 text-xs font-light max-w-sm">Henüz bir atölye programı eklememişsiniz. "Yeni Atölye Ekle" butonuna basarak ilk programınızı oluşturun.</p>
            </div>
          ) : (
            <div className="bg-slate-900 border border-stone-850 p-6 shadow-md overflow-x-auto">
              <table className="w-full text-left text-xs font-light text-stone-300 min-w-[700px]">
                <thead>
                  <tr className="border-b border-stone-850 font-serif text-[10px] tracking-widest uppercase text-stone-500">
                    <th className="py-3">Görsel</th>
                    <th className="py-3">Başlık</th>
                    <th className="py-3">Kategori</th>
                    <th className="py-3 text-center">Sıra</th>
                    <th className="py-3">Durum</th>
                    <th className="py-3 text-center">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-850/50">
                  {workshops.map((w) => (
                    <tr key={w._id} className="hover:bg-slate-950/20">
                      <td className="py-4">
                        <img src={w.imageUrl} alt={w.title} className="w-12 h-12 object-cover border border-stone-800" />
                      </td>
                      <td className="py-4 font-semibold text-stone-200 max-w-xs truncate">{w.title}</td>
                      <td className="py-4 text-stone-400">{w.category}</td>
                      <td className="py-4 text-center text-stone-300">{w.order}</td>
                      <td className="py-4">
                        <button 
                          onClick={() => handleTogglePublish(w)}
                          className={`px-2 py-0.5 rounded-none text-[10px] uppercase tracking-wider font-semibold border transition-colors cursor-pointer ${
                            w.isPublished 
                              ? "bg-green-950/30 text-green-400 border-green-500/20 hover:bg-green-950/50" 
                              : "bg-stone-900 text-stone-400 border-stone-800 hover:bg-stone-800"
                          }`}
                        >
                          {w.isPublished ? "Yayında" : "Taslak"}
                        </button>
                      </td>
                      <td className="py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button 
                            onClick={() => handleOpenEditModal(w)}
                            className="p-1 hover:text-amber-500 text-stone-500 cursor-pointer" 
                            title="Düzenle"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDeleteWorkshop(w._id)}
                            className="p-1 hover:text-red-400 text-stone-500 cursor-pointer" 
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

      {/* Modal Dialog for Create/Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-stone-800 p-6 md:p-8 w-full max-w-lg shadow-2xl relative">
            <div className="absolute top-4 left-4 w-4 h-4 border-t border-l border-amber-500/20" />
            <div className="absolute top-4 right-4 w-4 h-4 border-t border-r border-amber-500/20" />
            
            <h3 className="font-serif text-lg text-stone-150 tracking-wide mb-6">
              {editingWorkshopId ? "Atölyeyi Düzenle" : "Yeni Atölye Ekle"}
            </h3>

            <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] tracking-widest text-stone-450 uppercase font-sans">Kategori</label>
                <input 
                  type="text" 
                  required
                  value={workshopForm.category}
                  onChange={(e) => setWorkshopForm({ ...workshopForm, category: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-850 text-stone-200 p-2.5 text-xs outline-none focus:border-amber-500/50 transition-colors"
                  placeholder="örn. Geleneksel Atölye"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] tracking-widest text-stone-450 uppercase font-sans">Başlık</label>
                <input 
                  type="text" 
                  required
                  value={workshopForm.title}
                  onChange={(e) => setWorkshopForm({ ...workshopForm, title: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-850 text-stone-200 p-2.5 text-xs outline-none focus:border-amber-500/50 transition-colors"
                  placeholder="Atölye Başlığı"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] tracking-widest text-stone-450 uppercase font-sans">Görsel URL'si</label>
                <input 
                  type="text" 
                  required
                  value={workshopForm.imageUrl}
                  onChange={(e) => setWorkshopForm({ ...workshopForm, imageUrl: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-850 text-stone-200 p-2.5 text-xs outline-none focus:border-amber-500/50 transition-colors"
                  placeholder="https://images.unsplash.com/..."
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] tracking-widest text-stone-450 uppercase font-sans">Açıklama</label>
                <textarea 
                  required
                  rows={3}
                  value={workshopForm.description}
                  onChange={(e) => setWorkshopForm({ ...workshopForm, description: e.target.value })}
                  className="w-full bg-slate-950 border border-stone-850 text-stone-200 p-2.5 text-xs outline-none focus:border-amber-500/50 resize-none transition-colors"
                  placeholder="Atölye detaylı açıklaması..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] tracking-widest text-stone-450 uppercase font-sans">Sıralama (Order)</label>
                  <input 
                    type="number" 
                    value={workshopForm.order}
                    onChange={(e) => setWorkshopForm({ ...workshopForm, order: e.target.value })}
                    className="w-full bg-slate-950 border border-stone-850 text-stone-200 p-2.5 text-xs outline-none focus:border-amber-500/50 transition-colors"
                  />
                </div>

                <div className="flex items-center gap-2 mt-6">
                  <input 
                    type="checkbox" 
                    id="isPublished"
                    checked={workshopForm.isPublished}
                    onChange={(e) => setWorkshopForm({ ...workshopForm, isPublished: e.target.checked })}
                    className="w-4 h-4 bg-slate-950 border border-stone-800 text-amber-500 focus:ring-0 rounded-none cursor-pointer"
                  />
                  <label htmlFor="isPublished" className="text-xs text-stone-350 select-none cursor-pointer">Yayında Olsun</label>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-4 border-t border-stone-850 pt-4">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-stone-400 hover:text-stone-200 text-xs tracking-wider uppercase font-serif cursor-pointer"
                >
                  İptal
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-2 bg-amber-500 hover:bg-amber-600 text-stone-950 text-xs font-bold tracking-wider uppercase font-serif rounded-none cursor-pointer"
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

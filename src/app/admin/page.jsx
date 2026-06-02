"use client";

import React, { useState } from "react";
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
  Save 
} from "lucide-react";
import Button from "../../components/common/Button";
import { mockExperiences } from "../../data/mockExperiences";
import { mockBlogs } from "../../data/mockBlogs";
import { mockTestimonials } from "../../data/mockTestimonials";

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState("dashboard");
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

    </AdminLayout>
  );
}

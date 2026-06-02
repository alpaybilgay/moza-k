import React from "react";
import Link from "next/link";
import { 
  LayoutDashboard, 
  CalendarCheck, 
  BookOpenText, 
  Settings2, 
  Sparkles, 
  MessageSquareOff, 
  LogOut,
  Hammer
} from "lucide-react";

export default function AdminSidebar({ activeTab, setActiveTab }) {
  const menuItems = [
    { id: "dashboard", label: "Genel Bakış", icon: LayoutDashboard },
    { id: "rezervasyonlar", label: "Rezervasyonlar", icon: CalendarCheck },
    { id: "deneyimler", label: "Deneyim & Atölye", icon: Sparkles },
    { id: "workshops", label: "Atölyeler", icon: Hammer },
    { id: "bloglar", label: "Blog Yazıları", icon: BookOpenText },
    { id: "yorumlar", label: "Yorum Yönetimi", icon: MessageSquareOff },
    { id: "ayarlar", label: "Site Ayarları", icon: Settings2 },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-stone-800 flex flex-col justify-between shrink-0 h-screen sticky top-0">
      <div className="flex flex-col flex-1">
        {/* Brand header */}
        <div className="p-6 border-b border-stone-850 flex flex-col select-none">
          <span className="font-serif text-lg tracking-[0.15em] text-stone-100">
            RHAPSODOS
          </span>
          <span className="text-[9px] tracking-[0.4em] text-amber-500/80 -mt-1 uppercase">
            Yönetim Paneli
          </span>
        </div>

        {/* Menu Navigation */}
        <nav className="p-4 flex flex-col gap-1.5 flex-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-xs tracking-wider uppercase font-serif transition-colors rounded-none text-left cursor-pointer ${
                  isActive 
                    ? "bg-amber-500/10 text-amber-400 border-l-2 border-amber-500 font-medium" 
                    : "text-stone-400 hover:bg-slate-850 hover:text-stone-200"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Logout button */}
      <div className="p-4 border-t border-stone-850">
        <Link 
          href="/"
          className="w-full flex items-center gap-3 px-4 py-3 text-xs tracking-wider uppercase font-serif text-stone-500 hover:text-red-400 transition-colors rounded-none"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Siteden Çıkış
        </Link>
      </div>
    </aside>
  );
}

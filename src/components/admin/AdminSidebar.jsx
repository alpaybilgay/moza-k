import React from "react";
import { 
  LayoutDashboard, 
  BookOpenText, 
  Settings2, 
  MessageSquare, 
  LogOut,
  Hammer,
  Newspaper
} from "lucide-react";

export default function AdminSidebar({ activeTab, setActiveTab }) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "yorumlar", label: "Yorumlar", icon: MessageSquare },
    { id: "bloglar", label: "Blog Yazıları", icon: BookOpenText },
    { id: "basinda", label: "Basında", icon: Newspaper },
    { id: "workshops", label: "Atölye", icon: Hammer },
    { id: "ayarlar", label: "Ayarlar", icon: Settings2 },
  ];

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    window.location.href = "/";
  };

  return (
    <aside className="w-64 bg-slate-900 border-r border-stone-800 flex flex-col justify-between shrink-0 h-screen sticky top-0">
      <div className="flex flex-col flex-1">
        {/* Brand header */}
        <div className="p-6 border-b border-stone-850 flex flex-col select-none">
          <span className="font-sans text-xl font-extrabold tracking-[0.15em] text-stone-100">
            RHAPSODOS
          </span>
          <span className="text-[11px] tracking-[0.35em] text-amber-500 -mt-0.5 uppercase font-bold">
            Yönetim Paneli
          </span>
        </div>

        {/* Menu Navigation */}
        <nav className="p-4 flex flex-col gap-2 flex-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3.5 text-sm tracking-wider uppercase font-sans font-bold transition-all rounded-lg text-left cursor-pointer ${
                  isActive 
                    ? "bg-amber-500/10 text-amber-400 border-l-4 border-amber-500 font-extrabold" 
                    : "text-stone-350 hover:bg-slate-800 hover:text-stone-100"
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Logout button */}
      <div className="p-4 border-t border-stone-850">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-sm tracking-wider uppercase font-sans font-bold text-stone-400 hover:text-red-400 transition-colors rounded-lg text-left cursor-pointer"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          Siteden Çıkış
        </button>
      </div>
    </aside>
  );
}

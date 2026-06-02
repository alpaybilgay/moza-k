import React from "react";
import { User, Bell, ShieldCheck } from "lucide-react";

export default function AdminTopbar() {
  return (
    <header className="h-16 border-b border-stone-800 bg-slate-900/60 px-6 flex items-center justify-between sticky top-0 backdrop-blur-sm z-30">
      
      {/* Title */}
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-5 h-5 text-amber-500" />
        <span className="text-stone-300 text-xs tracking-widest uppercase font-serif">Güvenli Yönetim Modu</span>
      </div>

      {/* Profile actions */}
      <div className="flex items-center gap-6">
        {/* Notification bell placeholder */}
        <button className="text-stone-400 hover:text-amber-500 transition-colors cursor-pointer relative">
          <Bell className="w-4.5 h-4.5" />
          <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-orange-600 rounded-full" />
        </button>

        {/* User Info */}
        <div className="flex items-center gap-2.5 pl-4 border-l border-stone-850">
          <div className="w-8 h-8 rounded-full bg-slate-950 flex items-center justify-center border border-amber-500/20 text-amber-500">
            <User className="w-4 h-4" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs font-serif text-stone-200 font-semibold tracking-wide">Emine Özkaya Daloğlu</span>
            <span className="text-[9px] text-stone-500 font-sans tracking-wider uppercase">Süper Yönetici</span>
          </div>
        </div>
      </div>

    </header>
  );
}

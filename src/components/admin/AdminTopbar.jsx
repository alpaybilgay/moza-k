import React from "react";
import { User, Bell, ShieldCheck } from "lucide-react";

export default function AdminTopbar({ pendingCount, pendingPhotos, setActiveTab }) {
  return (
    <header className="h-16 border-b border-stone-850 bg-slate-900 px-6 flex items-center justify-between sticky top-0 z-30 shadow-md">
      
      {/* Title */}
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-5.5 h-5.5 text-amber-500" />
        <span className="text-stone-100 text-sm tracking-wider uppercase font-sans font-bold">Güvenli Yönetim Modu</span>
      </div>

      {/* Profile actions */}
      <div className="flex items-center gap-6">
        {/* Notification bell linked to pending reviews count */}
        <button 
          onClick={() => setActiveTab(pendingPhotos > 0 && pendingPhotos === pendingCount ? "gorsel-yorumlar" : "yorumlar")}
          className="text-stone-400 hover:text-amber-500 transition-colors cursor-pointer relative p-2 rounded-full hover:bg-slate-800"
          title={`${pendingCount} yorum onay bekliyor`}
        >
          <Bell className="w-5 h-5" />
          {pendingCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-600 text-white text-[10px] font-black rounded-full flex items-center justify-center px-1 border border-slate-900">
              {pendingCount}
            </span>
          )}
        </button>

        {/* User Info */}
        <div className="flex items-center gap-3 pl-4 border-l border-stone-850">
          <div className="w-9 h-9 rounded-full bg-slate-950 flex items-center justify-center border border-amber-500/20 text-amber-500">
            <User className="w-5 h-5" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-sm font-sans text-stone-200 font-extrabold tracking-wide">Emine Özkaya Daloğlu</span>
            <span className="text-xs text-amber-500 font-sans font-bold tracking-wider uppercase">Süper Yönetici</span>
          </div>
        </div>
      </div>

    </header>
  );
}

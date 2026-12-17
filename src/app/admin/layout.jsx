import React from "react";

export const metadata = {
  robots: {index:false, follow:false},
  title: "Yönetim Paneli | Rhapsodos Mozaik",
  description: "Rhapsodos Mozaik web sitesi yönetim kontrol arayüzü.",
};

export default function AdminRootLayout({ children }) {
  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-950 text-stone-100">
      {children}
    </div>
  );
}

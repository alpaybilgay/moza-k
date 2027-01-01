import React from "react";

export default function AdminRootLayout({ children }) {
  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-950 text-stone-100">
      {children}
    </div>
  );
}

import React from "react";
import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";

export default function AdminLayout({ children, activeTab, setActiveTab, pendingCount, pendingPhotos }) {
  return (
    <div className="min-h-screen bg-slate-950 flex font-sans">
      {/* Sidebar */}
      <AdminSidebar pendingCount={pendingCount} pendingPhotos={pendingPhotos} activeTab={activeTab} setActiveTab={setActiveTab} />
      
      {/* Dynamic Content Panel */}
      <div className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
        {/* Topbar */}
        <AdminTopbar pendingCount={pendingCount} pendingPhotos={pendingPhotos} setActiveTab={setActiveTab} />
        
        {/* Page Inner Content */}
        <main className="p-6 md:p-8 flex-1 flex flex-col">
          {children}
        </main>
      </div>
    </div>
  );
}

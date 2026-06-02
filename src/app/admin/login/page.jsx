"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Key, Lock, Mail, ChevronRight } from "lucide-react";
import Container from "../../../components/common/Container";
import Button from "../../../components/common/Button";

export default function AdminLoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success && data.token) {
        localStorage.setItem("adminToken", data.token);
        router.push("/admin");
      } else {
        setError(data.error || "Hatalı e-posta adresi veya şifre girdiniz.");
      }
    } catch (err) {
      setError("Sunucuyla bağlantı kurulamadı.");
    }
  };

  return (
    <div className="bg-slate-950 text-stone-100 min-h-[80vh] flex items-center justify-center py-16">
      <Container className="max-w-md">
        
        <div className="bg-slate-900 border border-amber-500/10 p-8 shadow-2xl relative">
          {/* Custom borders */}
          <div className="absolute top-4 left-4 w-4 h-4 border-t border-l border-amber-500/30" />
          <div className="absolute top-4 right-4 w-4 h-4 border-t border-r border-amber-500/30" />
          <div className="absolute bottom-4 left-4 w-4 h-4 border-b border-l border-amber-500/30" />
          <div className="absolute bottom-4 right-4 w-4 h-4 border-b border-r border-amber-500/30" />

          {/* Heading */}
          <div className="text-center mb-8 flex flex-col items-center">
            <span className="w-10 h-10 rounded-full border border-amber-500/30 bg-orange-950/20 text-amber-500 flex items-center justify-center font-serif text-sm mb-4">
              ✦
            </span>
            <h2 className="font-serif text-2xl tracking-wide text-stone-150">Yönetim Paneli Girişi</h2>
            <p className="text-[10px] text-stone-500 font-sans tracking-widest uppercase mt-1">Rhapsodos Mozaik</p>
          </div>

          {error && (
            <div className="bg-red-950/20 border border-red-750/30 text-red-400 p-3.5 text-xs font-light leading-relaxed mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-5">
            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] tracking-widest text-stone-450 uppercase font-sans flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-stone-500" />
                E-Posta Adresi
              </label>
              <input 
                type="email" 
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="örn. alpay@gmail.com"
                className="w-full bg-slate-950 border border-stone-800 text-stone-200 p-3 text-xs outline-none focus:border-amber-500/50 transition-colors"
              />
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] tracking-widest text-stone-450 uppercase font-sans flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-stone-500" />
                Şifre
              </label>
              <input 
                type="password" 
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
                className="w-full bg-slate-950 border border-stone-800 text-stone-200 p-3 text-xs outline-none focus:border-amber-500/50 transition-colors"
              />
            </div>

            <Button 
              type="submit" 
              variant="secondary" 
              className="w-full text-xs font-semibold tracking-widest mt-2 py-3.5 flex items-center justify-center gap-1.5 group"
            >
              Giriş Yap
              <ChevronRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Button>
          </form>

          <div className="text-center mt-6 text-[10px] text-stone-500 font-light font-sans leading-relaxed">
            * Varsayılan giriş bilgileri:<br />
            <strong>alpay@gmail.com</strong> / <strong>alpay123</strong>
          </div>
        </div>

      </Container>
    </div>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import { ExternalLink, AlertTriangle, CalendarX } from "lucide-react";
import Container from "../../components/common/Container";
import SectionTitle from "../../components/common/SectionTitle";

export default function BasindaPage() {
  const [pressItems, setPressItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [mounted, setMounted] = useState(false);

  const fetchPress = async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch("/api/press");
      const data = await res.json();
      if (data.success) {
        setPressItems(data.press || []);
      } else {
        setError(true);
      }
    } catch (err) {
      console.error("Fetch press error:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    queueMicrotask(() => {
      setMounted(true);
      fetchPress();
    });
  }, []);

  if (!mounted) {
    return (
      <div className="bg-[#231f21] text-[#F2EFE9] py-14 md:py-16 relative overflow-hidden min-h-screen">
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(140,107,36,0.06)_0%,transparent_70%)]" />
        <Container className="relative z-10">
          <SectionTitle 
            title="Basında Rhapsodos Mozaik" 
            subtitle="Gündemden Yansımalar ve Söyleşiler"
            align="center"
          />
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <div className="w-10 h-10 border-2 border-[#bb9743]/20 border-t-[#bb9743] rounded-full animate-spin" />
            <p className="text-stone-400 text-sm font-light">Haber arşivi yükleniyor...</p>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="bg-[#231f21] text-[#F2EFE9] py-14 md:py-16 relative overflow-hidden min-h-screen">
      
      {/* Background Decorative Gold Ambient Glows */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(140,107,36,0.06)_0%,transparent_70%)]" />

      <Container className="relative z-10">
        <SectionTitle 
          title="Basında Rhapsodos Mozaik" 
          subtitle="Gündemden Yansımalar ve Söyleşiler"
          align="center"
        />

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <div className="w-10 h-10 border-2 border-[#bb9743]/20 border-t-[#bb9743] rounded-full animate-spin" />
            <p className="text-stone-400 text-sm font-light">Haber arşivi yükleniyor...</p>
          </div>
        ) : error ? (
          <div className="max-w-md mx-auto bg-[#1b191a]/85 border border-red-500/20 p-8 rounded-2xl text-center flex flex-col items-center gap-5 shadow-2xl mt-10">
            <AlertTriangle className="w-10 h-10 text-red-400" />
            <h3 className="font-serif text-[#F2EFE9] text-lg font-bold">Haberler Yüklenemedi</h3>
            <p className="text-stone-400 text-xs font-light leading-relaxed">İçerikler alınırken bir bağlantı sorunu oluştu. Lütfen bağlantınızı kontrol edip tekrar deneyin.</p>
            <button 
              onClick={fetchPress} 
              className="px-6 py-2 border border-[#bb9743]/40 text-[#bb9743] hover:bg-[#bb9743]/20 text-xs font-bold tracking-wider rounded-full transition-colors cursor-pointer"
            >
              Yeniden Dene
            </button>
          </div>
        ) : pressItems.length === 0 ? (
          <div className="max-w-md mx-auto bg-[#1b191a]/85 border border-[#bb9743]/10 p-8 rounded-2xl text-center flex flex-col items-center gap-4 shadow-2xl mt-10">
            <CalendarX className="w-10 h-10 text-amber-500/50" />
            <h3 className="font-serif text-[#bb9743] text-lg font-bold">Haber Bulunmuyor</h3>
            <p className="text-stone-400 text-xs font-light leading-relaxed">Şu an için basında çıkan haber arşivimiz bulunmuyor. Daha sonra tekrar ziyaret ediniz.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2 md:gap-3 max-w-5xl mx-auto mt-10 w-full">
            {pressItems.map((item) => (
              <a 
                key={item._id || item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-row items-center gap-3 md:gap-5 p-2 md:p-3 bg-transparent border border-transparent rounded-2xl transition-all duration-400 hover:bg-[#1b191a]/40 hover:border-[#bb9743]/20 hover:shadow-2xl cursor-pointer w-full"
              >
                {/* Press Image Container - Left Side */}
                <div className="w-20 h-14 sm:w-32 sm:h-22 md:w-44 md:h-[105px] shrink-0 overflow-hidden rounded-lg md:rounded-xl border border-stone-850 group-hover:border-[#bb9743]/30 transition-all duration-400 bg-stone-900">
                  <img 
                    src={item.image} 
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                  />
                </div>

                {/* Text Section - Right Side */}
                <div className="flex-1 text-left w-full flex flex-col gap-1 md:gap-2">
                  {/* Source publication name */}
                  <span className="font-sans text-[9px] md:text-xs tracking-[0.2em] uppercase text-stone-400 group-hover:text-stone-300 font-bold transition-colors">
                    {item.source}
                  </span>
                  
                  {/* Href headline title */}
                  <h3 className="font-serif text-xs sm:text-sm md:text-xl lg:text-2xl text-[#F2EFE9] group-hover:text-[#bb9743] transition-colors duration-300 font-bold leading-snug">
                    {item.title}
                  </h3>
                </div>
              </a>
            ))}
          </div>
        )}
      </Container>
    </div>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import { Clock, Users, CheckCircle, AlertTriangle, CalendarX, Sparkles } from "lucide-react";
import Container from "../../components/common/Container";
import SectionTitle from "../../components/common/SectionTitle";
import Button from "../../components/common/Button";

export default function AtolyePage() {
  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [mounted, setMounted] = useState(false);

  const fetchWorkshops = async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch("/api/workshops");
      const data = await res.json();
      if (data.success) {
        setWorkshops(data.workshops || []);
      } else {
        setError(true);
      }
    } catch (err) {
      console.error("Fetch workshops error:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchWorkshops();
  }, []);

  if (!mounted) {
    return (
      <div className="bg-[#231f21] text-[#F2EFE9] py-20 md:py-28 relative overflow-hidden min-h-screen">
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(140,107,36,0.06)_0%,transparent_70%)]" />
        <Container className="relative z-10">
          <SectionTitle 
            title="Uygulamalı Mozaik Atölyeleri" 
            subtitle="Kendi Ellerinizle Antik Bir Sanat Yaratın"
            align="center"
          />
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <div className="w-10 h-10 border-2 border-[#bb9743]/20 border-t-[#bb9743] rounded-full animate-spin" />
            <p className="text-stone-400 text-sm font-light">Atölyeler yükleniyor...</p>
          </div>
        </Container>
      </div>
    );
  }

  const handleJoinClick = (title) => {
    const message = encodeURIComponent(
      `Merhaba Emine Hanım, Rhapsodos Mozaik web sitesinden "${title}" atölyenizi inceledim. Bu atölyeye katılmak istiyorum. Müsait gün ve rezervasyon detayları hakkında bilgi alabilir miyim?`
    );
    window.open(`https://wa.me/905306010639?text=${message}`, "_blank");
  };

  return (
    <div className="bg-[#231f21] text-[#F2EFE9] py-20 md:py-28 relative overflow-hidden min-h-screen">
      
      {/* Background Decorative Gold Ambient Glows */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(140,107,36,0.06)_0%,transparent_70%)]" />

      <Container className="relative z-10">
        <SectionTitle 
          title="Uygulamalı Mozaik Atölyeleri" 
          subtitle="Kendi Ellerinizle Antik Bir Sanat Yaratın"
          align="center"
        />

        {/* Informative Header Panel */}
        <div className="max-w-4xl mx-auto bg-[#1b191a]/80 border border-[#bb9743]/15 p-8 md:p-10 mb-16 text-center rounded-2xl shadow-2xl relative">
          <div className="absolute top-4 left-4 w-4 h-4 border-t border-l border-[#bb9743]/20 rounded-tl-lg" />
          <div className="absolute top-4 right-4 w-4 h-4 border-t border-r border-[#bb9743]/20 rounded-tr-lg" />
          <h3 className="font-serif text-[#bb9743] text-xl mb-4 font-bold">Çekiç, Örs ve Doğal Mermerler</h3>
          <p className="text-[#b5ac98] text-[14.5px] leading-relaxed font-light">
            Atölyelerimize katılmak için herhangi bir sanatsal altyapıya veya deneyime ihtiyacınız yoktur. Emine Özkaya Daloğlu rehberliğinde antik dönem Roma ve Bizans tekniklerini, mermerleri örs üzerinde çekiçle tek tek kırmayı ve kendi özgün eserinizi harçla birleştirmeyi öğreneceksiniz. Günün sonunda kendi ellerinizle yaptığınız mozaik eseri evinize götürebileceksiniz.
          </p>
        </div>

        {/* Dynamic State Management */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <div className="w-10 h-10 border-2 border-[#bb9743]/20 border-t-[#bb9743] rounded-full animate-spin" />
            <p className="text-stone-400 text-sm font-light">Atölye programları yükleniyor...</p>
          </div>
        ) : error ? (
          <div className="max-w-md mx-auto bg-[#1b191a]/85 border border-red-500/20 p-8 rounded-2xl text-center flex flex-col items-center gap-5 shadow-2xl">
            <AlertTriangle className="w-10 h-10 text-red-400" />
            <h3 className="font-serif text-[#F2EFE9] text-lg font-bold">Program Yüklenemedi</h3>
            <p className="text-stone-400 text-xs font-light leading-relaxed">Atölye listesi alınırken teknik bir bağlantı sorunu oluştu. Lütfen bağlantınızı kontrol edip tekrar deneyin.</p>
            <button 
              onClick={fetchWorkshops} 
              className="px-6 py-2 border border-[#bb9743]/40 text-[#bb9743] hover:bg-[#bb9743]/20 text-xs font-bold tracking-wider rounded-full transition-colors cursor-pointer"
            >
              Yeniden Dene
            </button>
          </div>
        ) : workshops.length === 0 ? (
          <div className="max-w-md mx-auto bg-[#1b191a]/85 border border-[#bb9743]/10 p-8 rounded-2xl text-center flex flex-col items-center gap-4 shadow-2xl">
            <CalendarX className="w-10 h-10 text-amber-500/50" />
            <h3 className="font-serif text-[#bb9743] text-lg font-bold">Planlı Atölye Bulunmuyor</h3>
            <p className="text-stone-400 text-xs font-light leading-relaxed">Şu an için aktif, yayında olan bir atölye programı bulunmuyor. Yeni dönem planları için bilgi alabilirsiniz.</p>
            <button 
              onClick={() => window.open("https://wa.me/905306010639?text=" + encodeURIComponent("Merhaba, güncel atölye programları hakkında bilgi almak istiyorum."), "_blank")}
              className="px-6 py-2 bg-[#bb9743] hover:bg-[#8c6b24] text-stone-950 text-xs font-bold tracking-wider rounded-full transition-colors cursor-pointer"
            >
              Bilgi Al (WhatsApp)
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-14 max-w-4xl mx-auto">
            {workshops.map((workshop) => (
              <div 
                key={workshop._id}
                className="flex flex-col md:flex-row gap-8 lg:gap-12 items-start border border-[#bb9743]/10 bg-[#1b191a]/30 p-8 rounded-[24px] shadow-xl hover:shadow-2xl transition-all duration-400"
              >
                {/* Image Frame */}
                <div className="w-full md:w-80 shrink-0 aspect-[4/3] bg-stone-900 overflow-hidden border border-[#bb9743]/15 rounded-2xl shadow-md">
                  <img 
                    src={workshop.imageUrl} 
                    alt={workshop.title}
                    className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out hover:scale-105"
                  />
                </div>

                {/* Info Frame */}
                <div className="flex flex-col gap-5 flex-1 w-full">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] tracking-[0.2em] text-[#bb9743] uppercase font-sans font-bold">
                      {workshop.category}
                    </span>
                    <h3 className="font-serif text-2xl text-[#F2EFE9] font-bold">
                      {workshop.title}
                    </h3>
                  </div>

                  <p className="text-[#b5ac98] text-sm leading-relaxed font-light">
                    {workshop.description}
                  </p>

                  <div className="pt-4">
                    <button 
                      onClick={() => handleJoinClick(workshop.title)}
                      className="w-full sm:w-auto px-8 py-3.5 text-xs font-bold tracking-[0.2em] bg-[#bb9743] hover:bg-[#8c6b24] text-stone-950 rounded-full transition-all duration-300 btn-gold-glow cursor-pointer uppercase font-sans"
                    >
                      Atölyeye Katıl
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Container>
    </div>
  );
}

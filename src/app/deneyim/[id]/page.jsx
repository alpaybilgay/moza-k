"use client";

import React, { useState, useEffect } from "react";
import { Clock, Users, Tag, CheckCircle, ArrowLeft, Calendar, HelpCircle } from "lucide-react";
import Container from "../../../components/common/Container";
import SectionTitle from "../../../components/common/SectionTitle";
import Button from "../../../components/common/Button";

export default function ExperienceDetailPage({ params }) {
  const [unwrappedParams, setUnwrappedParams] = useState(null);
  const [experience, setExperience] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    // Safely unwrap Next.js params
    params.then((p) => setUnwrappedParams(p)).catch(() => setError(true));
  }, [params]);

  useEffect(() => {
    if (!unwrappedParams) return;

    const fetchExperience = async () => {
      setLoading(true);
      setError(false);
      try {
        const res = await fetch(`/api/experiences/${unwrappedParams.id}`);
        const data = await res.json();
        if (data.success && data.experience) {
          setExperience(data.experience);
        } else {
          setError(true);
        }
      } catch (err) {
        console.error("Fetch experience detail error:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchExperience();
  }, [unwrappedParams]);

  if (loading || !unwrappedParams) {
    return (
      <div className="bg-[#231f21] text-[#F2EFE9] py-28 relative overflow-hidden min-h-screen">
        <Container className="flex flex-col items-center justify-center py-20 gap-4 text-center">
          <div className="w-10 h-10 border-2 border-[#bb9743]/20 border-t-[#bb9743] rounded-full animate-spin" />
          <p className="text-stone-400 text-sm font-light">Etkinlik detayları yükleniyor...</p>
        </Container>
      </div>
    );
  }

  if (error || !experience) {
    return (
      <div className="bg-[#231f21] text-[#F2EFE9] py-28 relative overflow-hidden min-h-screen">
        <Container className="max-w-md mx-auto bg-[#1b191a]/85 border border-red-500/20 p-8 rounded-2xl text-center flex flex-col items-center gap-5 shadow-2xl">
          <h3 className="font-serif text-[#F2EFE9] text-lg font-bold">Detay Yüklenemedi</h3>
          <p className="text-stone-400 text-xs font-light leading-relaxed">İçerik bulunamadı veya bir bağlantı sorunu oluştu.</p>
          <Button href="/deneyim" variant="outline" className="px-6 py-2">
            Deneyimlere Geri Dön
          </Button>
        </Container>
      </div>
    );
  }

  return (
    <div className="bg-[#231f21] text-[#F2EFE9] py-20 md:py-28 relative overflow-hidden min-h-screen">
      
      {/* Background Decorative Gold Ambient Glows */}
      <div className="absolute top-1/4 left-1/4 w-[450px] h-[450px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)] animate-pulse-glow" />
      <div className="absolute bottom-1/4 right-1/4 w-[450px] h-[450px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(140,107,36,0.06)_0%,transparent_70%)] animate-pulse-glow" style={{ animationDelay: '3s' }} />

      <Container className="relative z-10 max-w-5xl">
        
        {/* Back Link */}
        <div className="mb-10 text-left">
          <a 
            href="/deneyim" 
            className="inline-flex items-center gap-2 text-xs font-sans tracking-widest font-bold uppercase text-stone-400 hover:text-[#bb9743] transition-colors group cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            Tüm Deneyimlere Dön
          </a>
        </div>

        {/* Layout Grid: Details on Left, Image & Specs Card on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          
          {/* Left Side: Narrative and Inclusions (cols-7) */}
          <div className="lg:col-span-7 flex flex-col gap-8 text-left">
            <div className="flex flex-col gap-2">
              <span className="text-xs tracking-[0.2em] text-[#bb9743] uppercase font-sans font-bold">
                {experience.subtitle}
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-stone-100 font-extrabold tracking-wide leading-tight">
                {experience.title}
              </h1>
            </div>

            <p className="text-[#c5bcad] text-base sm:text-lg leading-relaxed font-light font-sans whitespace-pre-line">
              {experience.description}
            </p>

            {/* Inclusions Card */}
            {experience.features && experience.features.length > 0 && (
              <div className="bg-[#1b191a]/40 border border-[#bb9743]/10 p-6 md:p-8 rounded-[24px] shadow-lg relative overflow-hidden">
                <div className="absolute top-4 left-4 w-4 h-4 border-t border-l border-[#bb9743]/15 rounded-tl-lg" />
                <div className="absolute top-4 right-4 w-4 h-4 border-t border-r border-[#bb9743]/15 rounded-tr-lg" />
                
                <h3 className="font-serif text-lg text-[#bb9743] font-bold uppercase tracking-wider mb-5">
                  Deneyime Neler Dahil?
                </h3>
                <div className="flex flex-col gap-3.5">
                  {experience.features.map((feat, i) => (
                    <div key={i} className="flex items-start gap-3 text-sm text-[#b5ac98] font-light leading-relaxed">
                      <CheckCircle className="w-4 h-4 text-[#bb9743] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Side: Showcase Media & Specs Card (cols-5) */}
          <div className="lg:col-span-5 flex flex-col gap-8 w-full">
            
            {/* Visual Frame */}
            <div className="aspect-[4/3] w-full rounded-3xl overflow-hidden border border-[#bb9743]/15 bg-stone-900 shadow-2xl relative">
              <img 
                src={experience.image} 
                alt={experience.title} 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1b191a]/80 via-transparent to-transparent pointer-events-none" />
            </div>

            {/* Inclusions & Specs Info Panel */}
            <div className="bg-[#1b191a] border border-[#bb9743]/12 p-6 rounded-2xl shadow-xl text-left flex flex-col gap-5">
              <div className="flex items-center justify-between border-b border-stone-850 pb-3.5">
                <span className="text-xs uppercase font-sans tracking-widest text-[#bb9743] font-bold">Detaylar</span>
                <span className="text-xs font-sans tracking-wide text-stone-500 font-medium">{experience.tags?.[0] || "Deneyim"}</span>
              </div>

              {/* Specs Rows */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3.5 text-xs sm:text-sm text-[#b5ac98] font-normal">
                  <Clock className="w-5 h-5 text-[#bb9743] shrink-0" />
                  <span className="leading-snug"><strong>Süre:</strong> {experience.duration}</span>
                </div>
                <div className="flex items-center gap-3.5 text-xs sm:text-sm text-[#b5ac98] font-normal">
                  <Users className="w-5 h-5 text-[#bb9743] shrink-0" />
                  <span className="leading-snug"><strong>Kapasite:</strong> {experience.capacity}</span>
                </div>
                <div className="flex items-center gap-3.5 text-xs sm:text-sm text-[#b5ac98] font-normal">
                  <Tag className="w-5 h-5 text-[#bb9743] shrink-0" />
                  <span className="leading-snug"><strong>Fiyat:</strong> {experience.price || "Fiyat Sorunuz"}</span>
                </div>
              </div>

              {/* CTA Booking Button */}
              <div className="pt-4 border-t border-stone-850 mt-1 flex flex-col gap-3">
                <Button 
                  href="/rezervasyon" 
                  variant="secondary"
                  className="w-full justify-center py-4 text-xs tracking-[0.2em] font-extrabold uppercase bg-[#bb9743] text-stone-950 rounded-full btn-gold-glow flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  Hemen Rezervasyon Yap
                </Button>
                <Button 
                  href="/iletisim" 
                  variant="outline"
                  className="w-full justify-center py-4 text-xs tracking-[0.2em] font-extrabold uppercase border-2 border-[#bb9743]/60 text-[#bb9743] hover:text-[#dcb35c] rounded-full flex items-center gap-2"
                >
                  <HelpCircle className="w-4 h-4" />
                  Bilgi Al & Soru Sor
                </Button>
              </div>
            </div>

          </div>
        </div>

        {/* Additional Gallery Section */}
        {experience.images && experience.images.length > 0 && (
          <div className="mt-20 border-t border-stone-850 pt-16 text-left">
            <SectionTitle 
              title="Etkinlik Galerisi" 
              subtitle="Deneyimden Kareler"
              align="center"
            />
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6 mt-12">
              {experience.images.map((imgUrl, i) => (
                <div 
                  key={i} 
                  className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#bb9743]/15 shadow-md bg-stone-900 group cursor-pointer relative"
                >
                  <img 
                    src={imgUrl} 
                    alt={`${experience.title} Galeri Resmi ${i + 1}`}
                    className="w-full h-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-[#121011]/10 group-hover:bg-transparent transition-all pointer-events-none" />
                </div>
              ))}
            </div>
          </div>
        )}

      </Container>
    </div>
  );
}

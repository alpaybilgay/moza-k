"use client";

import React from "react";
import { 
  Compass, 
  Phone, 
  MapPin, 
  Clock, 
  AlertCircle
} from "lucide-react";
import Container from "../../components/common/Container";
import SectionTitle from "../../components/common/SectionTitle";

export default function RezervasyonPage() {
  
  const handleWhatsAppClick = () => {
    const message = encodeURIComponent("Merhaba Emine Hanım, Rhapsodos Mozaik için ziyaret/atölye rezervasyonu yaptırmak istiyorum. Uygun gün ve saatler hakkında bilgi alabilir miyim?");
    window.open(`https://wa.me/905306010639?text=${message}`, "_blank");
  };

  return (
    <div className="bg-[#231f21] text-[#F2EFE9] min-h-[90vh] flex items-center justify-center py-16 md:py-24 relative overflow-hidden">
      
      {/* Specular golden ambient glows behind/under the glassmorphic card for high-end liquid refraction - Optimized using CSS radial-gradient (Eliminates CPU/GPU blur calculations) */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[450px] h-[450px] rounded-full pointer-events-none z-0 bg-[radial-gradient(circle,rgba(187,151,67,0.12)_0%,transparent_70%)]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full pointer-events-none z-0 bg-[radial-gradient(circle,rgba(140,107,36,0.10)_0%,transparent_70%)] animate-pulse-glow" style={{ animationDelay: '2.5s' }} />

      <Container className="relative z-10 max-w-2xl">
        <SectionTitle 
          title="Ziyaret Rezervasyonu" 
          subtitle="Sanatsal Bir Mola İçin İletişime Geçin"
          align="center"
        />

        {/* Ultra-compact Premium Museum Plaque / Card - LIQUID GLASSMORPHIC DESIGN */}
        <div className="backdrop-blur-[24px] bg-[#1a1718]/45 border border-white/10 hover:border-[#bb9743]/30 p-8 md:p-12 mt-10 rounded-[28px] shadow-[0_25px_60px_rgba(0,0,0,0.65)] hover:shadow-[0_25px_60px_rgba(187,151,67,0.06)] relative text-center flex flex-col items-center gap-6 md:gap-8 overflow-hidden transition-all duration-500 z-10">
          
          {/* Specs diagonal highlight sweep - Liquid specular glass effect */}
          <div className="absolute inset-y-0 -left-[100%] w-[50%] bg-gradient-to-r from-transparent via-white/[0.06] to-transparent skew-x-12 animate-glass-shine z-0 pointer-events-none" />
          
          {/* Elegant gold corner accents */}
          <div className="absolute top-5 left-5 w-6 h-6 border-t border-l border-[#bb9743]/20 rounded-tl-xl z-10" />
          <div className="absolute top-5 right-5 w-6 h-6 border-t border-r border-[#bb9743]/20 rounded-tr-xl z-10" />
          <div className="absolute bottom-5 left-5 w-6 h-6 border-b border-l border-[#bb9743]/20 rounded-bl-xl z-10" />
          <div className="absolute bottom-5 right-5 w-6 h-6 border-b border-r border-[#bb9743]/20 rounded-br-xl z-10" />

          {/* Compass Icon - Artist Touch */}
          <div className="w-16 h-16 rounded-full bg-[#bb9743]/10 border border-[#bb9743]/20 flex items-center justify-center text-[#bb9743] relative z-10">
            <Compass className="w-8 h-8" />
          </div>

          {/* Short, direct narrative warning */}
          <div className="flex flex-col gap-3 relative z-10">
            <h3 className="font-serif text-xl sm:text-2xl text-[#bb9743] font-bold tracking-wide">
              Randevulu Ziyaret Zorunludur
            </h3>
            <p className="text-stone-300 text-sm sm:text-base font-light leading-relaxed max-w-lg mx-auto">
              Rhapsodos Mozaik, butik yapısı ve sanatçı eşliğindeki özel mitolojik anlatı modeli sebebiyle <strong>yalnızca önceden yapılan rezervasyonlarla</strong> kapılarını açmaktadır. Kapıdan doğrudan giriş imkanı bulunmamaktadır.
            </p>
          </div>

          {/* Clean program metrics - Horizontal row */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 w-full border-t border-b border-stone-800/60 py-4.5 my-1 relative z-10">
            <div className="text-xs sm:text-sm text-stone-300 font-light flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-[#bb9743] rounded-full shrink-0" />
              <span><strong>Sergi Anlatısı:</strong> 1 - 1.5 Saat (Maks. 12 kişi)</span>
            </div>
            <div className="hidden sm:block text-[#bb9743]/30">•</div>
            <div className="text-xs sm:text-sm text-stone-300 font-light flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-[#bb9743] rounded-full shrink-0" />
              <span><strong>Mozaik Atölyesi:</strong> 2 - 3 Saat (Maks. 8 kişi)</span>
            </div>
          </div>

          {/* Quick Direct Actions - Horizontal on desktop, vertical on mobile */}
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center relative z-10">
            
            {/* Primary WhatsApp Action */}
            <button 
              onClick={handleWhatsAppClick}
              className="w-full sm:w-auto px-8 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-sans text-xs font-bold tracking-[0.18em] uppercase flex items-center justify-center gap-2.5 rounded-full transition-all duration-300 shadow-[0_6px_20px_rgba(16,185,129,0.2)] cursor-pointer"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.458 5.704 1.459h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              <span>WhatsApp ile Rezervasyon</span>
            </button>

            {/* Secondary Call Action */}
            <a 
              href="tel:+905306010639"
              className="w-full sm:w-auto px-8 py-4 border-2 border-[#bb9743] hover:bg-[#bb9743]/10 text-[#bb9743] hover:text-[#dcb35c] font-sans text-xs font-bold tracking-[0.18em] uppercase flex items-center justify-center gap-2.5 rounded-full transition-all duration-300 shadow-md cursor-pointer"
            >
              <Phone className="w-4 h-4" />
              <span>Telefonla Arayın</span>
            </a>

          </div>

          {/* Simple informative details at the bottom */}
          <div className="flex flex-col gap-3 text-xs text-stone-400 font-light border-t border-stone-800/60 pt-6 w-full items-center relative z-10">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-[#bb9743]/60 shrink-0" />
              <span>Yeni Havra Sokak No: 10, Merkez/Çanakkale</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#bb9743]/60 shrink-0" />
              <span>Rezervasyon Saatleri: Her gün 10:00 - 20:00 arası</span>
            </div>
          </div>

        </div>
      </Container>
    </div>
  );
}

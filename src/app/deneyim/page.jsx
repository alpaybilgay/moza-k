import React from "react";
import { AlertTriangle, CalendarX } from "lucide-react";
import Container from "../../components/common/Container";
import SectionTitle from "../../components/common/SectionTitle";
import ExperienceCard from "../../components/experience/ExperienceCard";

import { usePublicListing } from "../../lib/usePublicListing";

export default function DeneyimPage({ initialItems }) {
  const { items: experiences, loading, error, reload } = usePublicListing("experiences", initialItems);

  return (
    <div className="bg-[#231f21] text-[#F2EFE9] py-20 md:py-28 relative overflow-hidden min-h-screen">
      
      {/* Background Decorative Gold Ambient Glows */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(140,107,36,0.06)_0%,transparent_70%)]" />

      <Container className="relative z-10">
        <SectionTitle as="h1"
          title="Sunduğumuz Etkinlikler"
          subtitle="Taşların Bin Yıllık Hafızası"
          align="center"
        />

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <div className="w-10 h-10 border-2 border-[#bb9743]/20 border-t-[#bb9743] rounded-full animate-spin" />
            <p className="text-stone-400 text-sm font-light">Deneyimler yükleniyor...</p>
          </div>
        ) : error ? (
          <div className="max-w-md mx-auto bg-[#1b191a]/85 border border-red-500/20 p-8 rounded-2xl text-center flex flex-col items-center gap-5 shadow-2xl mt-10">
            <AlertTriangle className="w-10 h-10 text-red-400" />
            <h2 className="font-serif text-[#F2EFE9] text-lg font-bold">Deneyimler Yüklenemedi</h2>
            <p className="text-stone-400 text-xs font-light leading-relaxed">İçerikler alınırken bir bağlantı sorunu oluştu. Lütfen bağlantınızı kontrol edip tekrar deneyin.</p>
            <button 
              onClick={() => reload()}
              className="px-6 py-2 border border-[#bb9743]/40 text-[#bb9743] hover:bg-[#bb9743]/20 text-xs font-bold tracking-wider rounded-full transition-colors cursor-pointer"
            >
              Yeniden Dene
            </button>
          </div>
        ) : experiences.length === 0 ? (
          <div className="max-w-md mx-auto bg-[#1b191a]/85 border border-[#bb9743]/10 p-8 rounded-2xl text-center flex flex-col items-center gap-4 shadow-2xl mt-10">
            <CalendarX className="w-10 h-10 text-amber-500/50" />
            <h2 className="font-serif text-[#bb9743] text-lg font-bold">Deneyim Bulunmuyor</h2>
            <p className="text-stone-400 text-xs font-light leading-relaxed font-sans">Şu an için aktif veya kayıtlı deneyim bulunmuyor. Daha sonra tekrar kontrol edin.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-16 md:gap-24 mt-16 max-w-5xl mx-auto">
            {experiences.map((exp, index) => <ExperienceCard priority={index === 0} key={exp._id || exp.id} exp={exp} />)}
          </div>
        )}
      </Container>
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { Clock, Users, CheckCircle, AlertTriangle, CalendarX } from "lucide-react";
import Container from "../../components/common/Container";
import SectionTitle from "../../components/common/SectionTitle";
import Button from "../../components/common/Button";
import { reservationPath } from "../../lib/reservation";

export default function DeneyimPage() {
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [mounted, setMounted] = useState(false);

  const fetchExperiences = async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch("/api/experiences");
      const data = await res.json();
      if (data.success) {
        setExperiences(data.experiences || []);
      } else {
        setError(true);
      }
    } catch (err) {
      console.error("Fetch experiences error:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    queueMicrotask(() => {
      setMounted(true);
      fetchExperiences();
    });
  }, []);

  if (!mounted) {
    return (
      <div className="bg-[#231f21] text-[#F2EFE9] py-20 md:py-28 relative overflow-hidden min-h-screen">
        <Container className="relative z-10">
          <SectionTitle 
            title="Mitolojik Sergi Deneyimleri" 
            subtitle="Taşların Bin Yıllık Hafızası"
            align="center"
          />
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <div className="w-10 h-10 border-2 border-[#bb9743]/20 border-t-[#bb9743] rounded-full animate-spin" />
            <p className="text-stone-400 text-sm font-light">Deneyimler yükleniyor...</p>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="bg-[#231f21] text-[#F2EFE9] py-20 md:py-28 relative overflow-hidden min-h-screen">
      
      {/* Background Decorative Gold Ambient Glows */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(140,107,36,0.06)_0%,transparent_70%)]" />

      <Container className="relative z-10">
        <SectionTitle 
          title="Mitolojik Sergi Deneyimleri" 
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
            <h3 className="font-serif text-[#F2EFE9] text-lg font-bold">Deneyimler Yüklenemedi</h3>
            <p className="text-stone-400 text-xs font-light leading-relaxed">İçerikler alınırken bir bağlantı sorunu oluştu. Lütfen bağlantınızı kontrol edip tekrar deneyin.</p>
            <button 
              onClick={fetchExperiences} 
              className="px-6 py-2 border border-[#bb9743]/40 text-[#bb9743] hover:bg-[#bb9743]/20 text-xs font-bold tracking-wider rounded-full transition-colors cursor-pointer"
            >
              Yeniden Dene
            </button>
          </div>
        ) : experiences.length === 0 ? (
          <div className="max-w-md mx-auto bg-[#1b191a]/85 border border-[#bb9743]/10 p-8 rounded-2xl text-center flex flex-col items-center gap-4 shadow-2xl mt-10">
            <CalendarX className="w-10 h-10 text-amber-500/50" />
            <h3 className="font-serif text-[#bb9743] text-lg font-bold">Deneyim Bulunmuyor</h3>
            <p className="text-stone-400 text-xs font-light leading-relaxed font-sans">Şu an için aktif veya kayıtlı deneyim bulunmuyor. Daha sonra tekrar kontrol edin.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-16 md:gap-24 mt-16 max-w-5xl mx-auto">
            {experiences.map((exp, idx) => {
              const isEven = idx % 2 === 0;
              const expId = exp._id || exp.id;
              return (
                <div 
                  key={expId}
                  className={`flex flex-col lg:flex-row items-center gap-10 lg:gap-16 bg-[#1b191a]/40 border border-[#bb9743]/10 p-8 md:p-12 rounded-[32px] shadow-2xl relative overflow-hidden ${
                    isEven ? "" : "lg:flex-row-reverse"
                  }`}
                >
                  
                  {/* Visual Area - Soft Rounded corners */}
                  <a href={`/deneyim/${expId}`} className="w-full lg:w-1/2 shrink-0 aspect-[4/3] bg-stone-900 relative overflow-hidden rounded-2xl border border-[#bb9743]/15 transition-all duration-500 hover:shadow-[0_15px_35px_rgba(0,0,0,0.5)] cursor-pointer">
                    <img 
                      src={exp.image} 
                      alt={exp.title}
                      className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#121011]/90 to-transparent pointer-events-none" />
                  </a>

                  {/* Content Area */}
                  <div className="w-full lg:w-1/2 flex flex-col gap-6">
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[10px] tracking-[0.2em] text-[#bb9743] uppercase font-sans font-bold text-left">
                        {exp.subtitle}
                      </span>
                      <a href={`/deneyim/${expId}`}>
                        <h2 className="font-serif text-2xl md:text-3xl text-stone-150 font-bold tracking-wide text-left hover:text-[#bb9743] transition-colors">
                          {exp.title}
                        </h2>
                      </a>
                    </div>

                    <p className="text-[#b5ac98] text-[14.5px] leading-relaxed font-light text-left line-clamp-3">
                      {exp.description}
                    </p>

                    {/* Specifications grid - rounded borders */}
                    <div className="grid grid-cols-2 gap-4 py-4 border-t border-b border-stone-850 font-light text-[#b5ac98]">
                      <div className="flex items-center gap-2.5 text-xs text-left">
                        <Clock className="w-4 h-4 text-[#bb9743] shrink-0" />
                        <span><strong>Süre:</strong> {exp.duration}</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-xs text-left">
                        <Users className="w-4 h-4 text-[#bb9743] shrink-0" />
                        <span><strong>Kapasite:</strong> {exp.capacity}</span>
                      </div>
                    </div>

                    {/* What is included list */}
                    {exp.features && exp.features.length > 0 && (
                      <div className="flex flex-col gap-3.5">
                        <span className="font-serif text-xs tracking-wider text-[#bb9743] uppercase font-bold mb-0.5 text-left">
                          Deneyime Neler Dahil?
                        </span>
                        {exp.features.slice(0, 3).map((feat, i) => (
                          <div key={i} className="flex items-start gap-2.5 text-xs text-[#b5ac98] font-light leading-relaxed text-left">
                            <CheckCircle className="w-4 h-4 text-[#bb9743] shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="pt-6 flex flex-col sm:flex-row items-center gap-4 mt-auto w-full">
                      <Button 
                        href={`/deneyim/${expId}`} 
                        variant="secondary" 
                        className="w-full sm:w-auto px-8 py-3.5 text-xs tracking-widest font-bold bg-[#bb9743] hover:bg-[#8c6b24] text-stone-950 rounded-full transition-all duration-300 btn-gold-glow cursor-pointer uppercase font-sans"
                      >
                        Detayları İncele
                      </Button>
                      <Button 
                        href={reservationPath(expId)}
                        reloadDocument
                        variant="outline" 
                        className="w-full sm:w-auto px-8 py-3.5 text-xs tracking-widest font-bold border-2 border-[#bb9743]/60 text-[#bb9743] hover:text-[#dcb35c] hover:border-[#bb9743] rounded-full transition-all duration-300 btn-gold-glow cursor-pointer uppercase font-sans"
                      >
                        Rezervasyon Yap
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Container>
    </div>
  );
}

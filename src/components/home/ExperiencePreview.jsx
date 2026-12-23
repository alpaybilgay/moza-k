import React, { useState, useEffect } from "react";
import { Clock, Users, ArrowRight, AlertTriangle } from "lucide-react";
import Container from "../common/Container";
import SectionTitle from "../common/SectionTitle";
import Button from "../common/Button";

export default function ExperiencePreview() {
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const fetchExperiences = async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch("/api/experiences");
      const data = await res.json();
      if (res.ok && data.success) {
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
      fetchExperiences();
    });
  }, []);

  const handleScroll = (e) => {
    if (window.innerWidth >= 768) return;
    const container = e.currentTarget;
    const width = container.offsetWidth;
    const scrollLeft = container.scrollLeft;
    const index = Math.round(scrollLeft / width);
    if (index !== activeIndex) {
      setActiveIndex(index);
    }
  };

  return (
    <section className="bg-[#231f21] text-[#F2EFE9] py-32 relative overflow-hidden">
      
      {/* Background Decorative Gold Ambient Glows */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />
      <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(140,107,36,0.06)_0%,transparent_70%)]" />

      <Container>
        <SectionTitle 
          title="Sanat Gezileri ve Atölyeler" 
          subtitle="Troya Destanını Keşfedin"
          align="center"
        />

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <div className="w-8 h-8 border-2 border-amber-500/20 border-t-amber-500 rounded-full animate-spin" />
            <p className="text-stone-500 text-xs font-light">Etkinlikler yükleniyor...</p>
          </div>
        ) : error ? (
          <div className="max-w-md mx-auto bg-[#1b191a]/85 border border-red-500/20 p-8 rounded-2xl text-center flex flex-col items-center gap-5 shadow-2xl mt-10">
            <AlertTriangle className="w-10 h-10 text-red-400" />
            <h3 className="font-serif text-[#F2EFE9] text-lg font-bold">Etkinlikler Yüklenemedi</h3>
            <p className="text-stone-400 text-xs font-light leading-relaxed">İçerikler alınırken bir bağlantı sorunu oluştu. Lütfen bağlantınızı kontrol edip tekrar deneyin.</p>
            <button 
              onClick={fetchExperiences} 
              className="px-6 py-2 border border-[#bb9743]/40 text-[#bb9743] hover:bg-[#bb9743]/20 text-xs font-bold tracking-wider rounded-full transition-colors cursor-pointer"
            >
              Yeniden Dene
            </button>
          </div>
        ) : experiences.length === 0 ? (
          <p className="text-stone-500 text-xs sm:text-sm italic font-sans py-12 text-center">Kayıtlı etkinlik bulunmuyor.</p>
        ) : (
          <>
            <div 
              id="experience-slider"
              onScroll={handleScroll}
              className="flex md:grid md:grid-cols-3 gap-6 md:gap-8 lg:gap-10 mb-16 mt-14 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] snap-x snap-mandatory w-full scroll-smooth"
            >
              {experiences.slice(0, 3).map((exp) => {
                const expId = exp._id || exp.id;
                return (
                  <div 
                    key={expId}
                    className="group bg-[#1b191a] border border-[#bb9743]/12 hover:border-[#bb9743]/35 transition-all duration-500 flex flex-col h-full relative overflow-hidden shadow-2xl rounded-2xl gold-card-hover text-left snap-center min-w-full md:min-w-0 shrink-0 md:shrink"
                  >
                    {/* Antique Corner Ornaments */}
                    <div className="absolute top-3 left-3 w-4 h-4 border-t border-l border-[#bb9743]/15 pointer-events-none group-hover:border-[#bb9743]/45 transition-all duration-500 rounded-tl-md" />
                    <div className="absolute top-3 right-3 w-4 h-4 border-t border-r border-[#bb9743]/15 pointer-events-none group-hover:border-[#bb9743]/45 transition-all duration-500 rounded-tr-md" />
                    
                    {/* Tiny Mosaic Accents at the Bottom Corners */}
                    <div className="absolute bottom-3 left-3 flex gap-0.5 pointer-events-none opacity-40 group-hover:opacity-80 transition-all duration-500">
                      <span className="w-1.5 h-1.5 rotate-45 bg-[#bb9743] block" />
                      <span className="w-1 h-1 rotate-45 bg-stone-500 block" />
                    </div>
                    <div className="absolute bottom-3 right-3 flex gap-0.5 pointer-events-none opacity-40 group-hover:opacity-80 transition-all duration-500">
                      <span className="w-1.5 h-1.5 rotate-45 bg-[#bb9743] block" />
                      <span className="w-1 h-1 rotate-45 bg-stone-500 block" />
                    </div>

                    {/* Image Frame with zoom effect */}
                    <a href={`/deneyim/${expId}`} className="h-48 relative overflow-hidden block">
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1b191a] via-transparent to-transparent z-10 opacity-80" />
                      <img 
                        src={exp.reservationImage || exp.image}
                        alt={exp.title}
                        className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-108"
                      />
                      
                      {/* Duration Tag */}
                      <span className="absolute top-4 left-4 z-20 font-sans text-[10px] tracking-[0.15em] uppercase bg-[#594211]/90 text-[#bb9743] border border-[#bb9743]/30 px-3.5 py-1.5 font-bold rounded-full backdrop-blur-sm shadow-md">
                        {exp.tags?.[0] || "Deneyim"}
                      </span>
                    </a>

                    {/* Card Body */}
                    <div className="p-6 flex flex-col flex-1 gap-4">
                      <div className="flex flex-col gap-1 text-left">
                        <span className="text-[10px] tracking-[0.2em] text-[#bb9743] font-sans uppercase font-bold flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rotate-45 bg-[#bb9743]" />
                          {exp.subtitle}
                        </span>
                        <a href={`/deneyim/${expId}`}>
                          <h3 className="font-serif text-lg md:text-xl text-[#F2EFE9] group-hover:text-[#bb9743] transition-colors duration-300 font-bold leading-snug line-clamp-1">
                            {exp.title}
                          </h3>
                        </a>
                      </div>

                      <p className="text-stone-300 text-xs sm:text-sm leading-relaxed font-normal line-clamp-3 text-left">
                        {exp.description}
                      </p>

                      {/* Details list */}
                      <div className="flex items-center gap-4 text-xs text-stone-400 pt-3 border-t border-stone-850 mt-auto font-normal">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-[#bb9743]" />
                          {exp.duration}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-[#bb9743]" />
                          {exp.capacity}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Mobile Pagination Dots */}
            <div className="flex md:hidden justify-center items-center gap-2.5 mb-12 -mt-10">
              {experiences.slice(0, 3).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    const container = document.getElementById("experience-slider");
                    if (container) {
                      container.scrollTo({
                        left: idx * container.offsetWidth,
                        behavior: "smooth",
                      });
                      setActiveIndex(idx);
                    }
                  }}
                  className={`w-2.5 h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                    activeIndex === idx 
                      ? "bg-[#bb9743] w-6 shadow-[0_0_8px_#bb9743]" 
                      : "bg-stone-600 hover:bg-stone-500"
                  }`}
                  aria-label={`Slide ${idx + 1}`}
                />
              ))}
            </div>
          </>
        )}

        {/* View All Button */}
        <div className="flex justify-center">
          <Button 
            href="/deneyim" 
            variant="outline" 
            className="flex items-center gap-2.5 px-10 py-4.5 text-xs sm:text-sm font-bold tracking-[0.2em] group border-2 border-[#bb9743]/60 text-[#bb9743] hover:text-[#dcb35c] hover:border-[#bb9743] rounded-full transition-all duration-300 btn-gold-glow cursor-pointer"
          >
            Tüm Etkinlikleri İncele
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Button>
        </div>
      </Container>
    </section>
  );
}

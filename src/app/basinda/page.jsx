import React, { useState, useEffect } from "react";
import { AlertTriangle, ArrowRight, Calendar, CalendarX, Star } from "lucide-react";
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
            {pressItems.map((item) => {
              const itemId = item._id || item.id;

              return (
                <a
                  key={itemId}
                  href={`/basinda/${itemId}`}
                  className="group flex flex-row items-stretch gap-4 md:gap-6 p-3 md:p-4 bg-[#1b191a]/30 border border-[#bb9743]/8 rounded-2xl transition-all duration-400 hover:bg-[#1b191a]/55 hover:border-[#bb9743]/25 hover:shadow-2xl w-full cursor-pointer"
                >
                  {/* Press Image Container - Left Side */}
                  <div className="w-24 sm:w-36 md:w-48 shrink-0 min-h-24 overflow-hidden rounded-xl border border-stone-850 group-hover:border-[#bb9743]/30 transition-all duration-400 bg-stone-900 relative">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                      loading="lazy"
                      decoding="async"
                    />
                    {item.featured && (
                      <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full border border-[#bb9743]/30 bg-[#1b191a]/85 px-2 py-1 text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-[#dcb35c] backdrop-blur-sm">
                        <Star className="w-3 h-3 fill-current" />
                        Öne Çıkan
                      </span>
                    )}
                  </div>

                  {/* Text Section - Right Side */}
                  <div className="flex-1 min-w-0 text-left flex flex-col gap-1.5 md:gap-2">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-[9px] md:text-[11px] tracking-[0.16em] uppercase font-bold">
                      <span className="text-[#bb9743]">{item.source}</span>
                      <span className="inline-flex items-center gap-1.5 text-stone-500 font-normal tracking-[0.08em]">
                        <Calendar className="w-3.5 h-3.5 text-[#bb9743]/70" />
                        {item.date}
                      </span>
                    </div>

                    <h3 className="font-serif text-sm sm:text-lg md:text-xl lg:text-2xl text-[#F2EFE9] group-hover:text-[#bb9743] transition-colors duration-300 font-bold leading-snug line-clamp-2">
                      {item.title}
                    </h3>

                    <p className="hidden sm:block text-xs md:text-sm text-[#b5ac98] font-light leading-relaxed line-clamp-2">
                      {item.excerpt}
                    </p>

                    <span className="mt-auto inline-flex items-center gap-1.5 text-[9px] md:text-[10px] uppercase tracking-[0.15em] text-stone-500 group-hover:text-[#dcb35c] transition-colors">
                      Detayı Gör
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </Container>
    </div>
  );
}

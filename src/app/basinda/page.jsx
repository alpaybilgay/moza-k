import React, { useState, useEffect } from "react";
import { AlertTriangle, CalendarX, ExternalLink } from "lucide-react";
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
          <div className="grid gap-5 md:gap-7 max-w-5xl mx-auto mt-10">
            {pressItems.map((item) => {
              const url = /^https?:\/\//i.test(item.url || "") ? item.url : null;

              return (
                <article
                  key={item._id || item.id}
                  className="group grid sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-5 md:gap-8 p-4 md:p-5 bg-[#1b191a]/60 border border-[#bb9743]/15 rounded-2xl transition-colors hover:border-[#bb9743]/35"
                >
                  <div className="aspect-[16/9] overflow-hidden rounded-xl bg-stone-900">
                    <img
                      src={item.image}
                      alt=""
                      className="h-full w-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>

                  <div className="min-w-0 flex flex-col items-start text-left justify-center gap-4 py-1 sm:pl-4 lg:pl-10">
                    <h3 className="font-serif text-lg md:text-2xl text-[#F2EFE9] font-bold leading-snug wrap-anywhere">
                      {item.title}
                    </h3>
                    {url && (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex max-w-full items-center gap-2 rounded-3xl border border-[#a28446] px-[18px] py-2 text-base font-semibold text-[#dcb35c] no-underline hover:text-[#F2EFE9] transition-colors"
                      >
                        <span className="min-w-0 wrap-anywhere">{item.linkLabel?.trim() || "Haberi Oku"}</span>
                        <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Container>
    </div>
  );
}

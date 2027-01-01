import React, { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { optimizedImage } from "../../lib/contentSeo.mjs";

export default function ExperienceGallery({ title, image, images = [], priority = false }) {
  const gallery = useMemo(
    () => [...new Set([image, ...images].filter(Boolean))],
    [image, images],
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStart = useRef(null);
  const hasMultiple = gallery.length > 1;

  const show = (index) => {
    setActiveIndex((index + gallery.length) % gallery.length);
  };

  const handleTouchEnd = (event) => {
    if (touchStart.current === null) return;
    const distance = event.changedTouches[0].clientX - touchStart.current;
    touchStart.current = null;
    if (Math.abs(distance) < 45) return;
    show(activeIndex + (distance < 0 ? 1 : -1));
  };

  if (!gallery.length) return null;

  return (
    <div
      className="aspect-[4/3] w-full rounded-3xl overflow-hidden border border-[#bb9743]/15 bg-stone-900 shadow-2xl relative group"
      onTouchStart={(event) => {
        touchStart.current = event.touches[0].clientX;
      }}
      onTouchEnd={handleTouchEnd}
      onKeyDown={(event) => {
        if (!hasMultiple) return;
        if (event.key === "ArrowLeft") show(activeIndex - 1);
        if (event.key === "ArrowRight") show(activeIndex + 1);
      }}
      tabIndex={hasMultiple ? 0 : undefined}
      aria-label={hasMultiple ? `${title} görsel galerisi` : undefined}
    >
      <div
        className="flex h-full transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {gallery.map((src, index) => (
          <div key={src} className="h-full w-full shrink-0">
            <img
              src={optimizedImage(src, 1000)}
              alt={`${title}${hasMultiple ? ` – Görsel ${index + 1}` : ""}`}
              className="w-full h-full object-cover"
              draggable="false"
              loading={index === 0 && priority ? "eager" : "lazy"}
              fetchPriority={index === 0 && priority ? "high" : "auto"}
              decoding="async"
            />
          </div>
        ))}
      </div>

      <div className="absolute inset-0 bg-gradient-to-t from-[#1b191a]/75 via-transparent to-transparent pointer-events-none" />

      {hasMultiple && (
        <>
          <button
            type="button"
            onClick={() => show(activeIndex - 1)}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full border border-white/15 bg-[#1b191a]/75 text-white/85 flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-[#bb9743] hover:text-stone-950 transition-all cursor-pointer"
            aria-label="Önceki görsel"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => show(activeIndex + 1)}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full border border-white/15 bg-[#1b191a]/75 text-white/85 flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-[#bb9743] hover:text-stone-950 transition-all cursor-pointer"
            aria-label="Sonraki görsel"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 rounded-full bg-[#1b191a]/65 px-3 py-2 backdrop-blur-sm">
            {gallery.map((src, index) => (
              <button
                key={src}
                type="button"
                onClick={() => show(index)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  index === activeIndex
                    ? "w-6 bg-[#dcb35c]"
                    : "w-2 bg-white/45 hover:bg-white/75"
                }`}
                aria-label={`${index + 1}. görseli göster`}
                aria-current={index === activeIndex ? "true" : undefined}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

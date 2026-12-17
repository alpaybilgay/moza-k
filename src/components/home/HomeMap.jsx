"use client";

import React, { useState, useEffect, useRef } from "react";
import Container from "../common/Container";
import SectionTitle from "../common/SectionTitle";

export default function HomeMap() {
  const [isInView, setIsInView] = useState(false);
  const [isMapActive, setIsMapActive] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      queueMicrotask(() => setIsInView(true));
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: "200px 0px", // Starts loading 200px before scrolling into viewport
      }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <section className="bg-[#231f21] text-[#F2EFE9] py-24 relative overflow-hidden border-t border-[#bb9743]/10">
      {/* Background Decorative Gold Ambient Glows */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />
      <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(140,107,36,0.06)_0%,transparent_70%)]" />

      <Container>
        <SectionTitle 
          title="Konum ve Ulaşım" 
          subtitle="Tarihi Çanakkale Sokaklarındayız"
          align="center"
        />

        <div 
          ref={containerRef}
          className="w-full max-w-4xl mx-auto h-[380px] sm:h-[450px] lg:h-[500px] rounded-[28px] border border-[#bb9743]/15 overflow-hidden shadow-2xl relative bg-[#1b191a] mt-14"
          onMouseLeave={() => setIsMapActive(false)}
        >
          {isInView ? (
            /* Real Interactive Google Maps Embed */
            <iframe 
              src="https://maps.google.com/maps?q=Rhapsodos%20Mozaik%20%C3%87anakkale&t=&z=17&ie=UTF8&iwloc=&output=embed" 
              width="100%" 
              height="100%" 
              style={{ border: 0 }} 
              allowFullScreen="" 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
              className={`w-full h-full transition-all duration-300 ${isMapActive ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-80"}`}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-stone-500 font-sans font-light">
              Harita yükleniyor...
            </div>
          )}

          {/* Interactive Map Overlay to prevent scroll trapping */}
          {!isMapActive && isInView && (
            <div 
              onClick={() => setIsMapActive(true)}
              className="absolute inset-0 bg-[#121011]/60 backdrop-blur-[2px] hover:bg-[#121011]/50 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all duration-300 z-10"
            >
              <div className="bg-[#bb9743] hover:bg-[#dcb35c] text-stone-950 px-6 py-3 rounded-full text-xs font-bold font-sans uppercase tracking-[0.15em] transition-all duration-300 shadow-lg">
                Haritada Keşfet
              </div>
              <p className="text-[11px] text-stone-400 font-sans tracking-wide">Gezinmek ve yakınlaştırmak için dokunun / tıklayın</p>
            </div>
          )}

          {/* Direct Directions Button Overlay */}
          <a 
            href="https://maps.google.com/?q=Rhapsodos%20Mozaik%20%C3%87anakkale" 
            target="_blank" 
            rel="noreferrer"
            className="absolute bottom-5 right-5 z-20 inline-flex items-center gap-2 text-xs text-[#bb9743] hover:text-[#dcb35c] font-sans tracking-wider uppercase font-bold border border-[#bb9743] px-6 py-2.5 bg-[#231f21]/90 rounded-full transition-all duration-300 shadow-md backdrop-blur-sm pointer-events-auto"
          >
            Google Haritalarda Aç
          </a>
        </div>
      </Container>
    </section>
  );
}

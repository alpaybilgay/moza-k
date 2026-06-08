"use client";

import React, { useState } from "react";
import Container from "../common/Container";
import SectionTitle from "../common/SectionTitle";

export default function HomeMap() {
  const [mapActive, setMapActive] = useState(false);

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
          onClick={() => setMapActive(true)}
          onMouseLeave={() => setMapActive(false)}
          className="w-full max-w-4xl mx-auto h-[380px] sm:h-[450px] lg:h-[500px] rounded-[28px] border border-[#bb9743]/15 overflow-hidden shadow-2xl relative bg-stone-950 cursor-pointer mt-14"
        >
          {/* Direct Interaction Overlay Indicator */}
          {!mapActive && (
            <div className="absolute inset-0 bg-[#231f21]/20 hover:bg-[#231f21]/10 flex items-center justify-center pointer-events-none transition-all duration-300 z-10">
              <div className="bg-[#231f21]/90 border border-[#bb9743]/30 px-5 py-2.5 rounded-full text-xs text-[#bb9743] font-sans font-bold uppercase tracking-wider shadow-md backdrop-blur-sm">
                Etkileşim İçin Tıklayın
              </div>
            </div>
          )}

          {/* Real Interactive Google Maps Embed */}
          <iframe 
            src="https://maps.google.com/maps?q=Rhapsodos%20Mozaik%20%C3%87anakkale&t=&z=17&ie=UTF8&iwloc=&output=embed" 
            width="100%" 
            height="100%" 
            style={{ border: 0 }} 
            allowFullScreen="" 
            loading="lazy" 
            referrerPolicy="no-referrer-when-downgrade"
            className={`w-full h-full transition-all duration-300 ${mapActive ? "pointer-events-auto" : "pointer-events-none"}`}
          />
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

import React from "react";
import { ArrowRight } from "lucide-react";
import Container from "../common/Container";
import SectionTitle from "../common/SectionTitle";
import Button from "../common/Button";
import { mockPress } from "../../data/mockPress";

export default function PressPreview() {
  return (
    <section className="bg-[#231f21] text-[#F2EFE9] py-14 md:py-16 relative overflow-hidden">
      
      {/* Soft Decorative Gold Ambient Glows - Optimized using CSS radial-gradient (Eliminates CPU/GPU blur calculations) */}
      <div className="absolute bottom-0 right-1/3 w-80 h-80 rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />

      <Container>
        <SectionTitle 
          title="Basında Rhapsodos" 
          subtitle="Hakkımızda Neler Yazdılar?"
          align="center"
        />

        <div className="flex flex-col gap-2 md:gap-3 max-w-5xl mx-auto mb-10 mt-8 w-full">
          {mockPress.map((item) => (
            <a 
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-row items-center gap-3 md:gap-5 p-2 md:p-3 bg-transparent border border-transparent rounded-2xl transition-all duration-400 hover:bg-[#1b191a]/40 hover:border-[#bb9743]/20 hover:shadow-2xl cursor-pointer w-full"
            >
              {/* Press Image Container - Left Side */}
              <div className="w-20 h-14 sm:w-32 sm:h-22 md:w-44 md:h-[105px] shrink-0 overflow-hidden rounded-lg md:rounded-xl border border-stone-850 group-hover:border-[#bb9743]/30 transition-all duration-400 bg-stone-900">
                <img 
                  src={item.image} 
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                />
              </div>

              {/* Text Section - Right Side */}
              <div className="flex-1 text-left w-full flex flex-col gap-1 md:gap-2">
                {/* Source publication name (Ana başlık / Kategori) */}
                <span className="font-sans text-[9px] md:text-xs tracking-[0.2em] uppercase text-stone-400 group-hover:text-stone-300 font-bold transition-colors flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rotate-45 bg-[#bb9743] opacity-60 group-hover:opacity-100 transition-opacity" />
                  {item.source}
                </span>
                
                {/* Href headline title */}
                <h3 className="font-serif text-xs sm:text-sm md:text-xl lg:text-2xl text-[#F2EFE9] group-hover:text-[#bb9743] transition-colors duration-300 font-bold leading-snug">
                  {item.title}
                </h3>
              </div>
            </a>
          ))}
        </div>

        {/* Read More button - Rounded-full */}
        <div className="flex justify-center">
          <Button 
            href="/basinda" 
            variant="outline" 
            className="text-xs font-bold tracking-[0.2em] px-10 py-4 border-2 border-[#bb9743]/60 text-[#bb9743] hover:text-[#dcb35c] hover:border-[#bb9743] rounded-full transition-all duration-300 btn-gold-glow"
          >
            Tüm Haberleri İncele
          </Button>
        </div>
      </Container>
    </section>
  );
}

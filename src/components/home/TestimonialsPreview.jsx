"use client";

import React, { useState } from "react";
import { Quote, ChevronLeft, ChevronRight, Star } from "lucide-react";
import Container from "../common/Container";
import SectionTitle from "../common/SectionTitle";
import Button from "../common/Button";
import { mockTestimonials } from "../../data/mockTestimonials";

export default function TestimonialsPreview() {
  const [activeIndex, setActiveIndex] = useState(0);

  const handleNext = () => {
    setActiveIndex((prevIndex) => (prevIndex + 1) % mockTestimonials.length);
  };

  const handlePrev = () => {
    setActiveIndex((prevIndex) => (prevIndex - 1 + mockTestimonials.length) % mockTestimonials.length);
  };

  const activeTestimonial = mockTestimonials[activeIndex];

  return (
    <section className="bg-[#231f21] text-[#F2EFE9] py-32 relative overflow-hidden border-t border-b border-stone-850">
      
      {/* Decorative Soft Gold Ambient Glows - Optimized using CSS radial-gradient (Eliminates CPU/GPU blur calculations) */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />
      <div className="absolute top-1/3 right-10 w-[500px] h-[500px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(140,107,36,0.06)_0%,transparent_70%)]" />

      <Container>
        <SectionTitle 
          title="Ziyaretçi Defteri" 
          subtitle="Müze Defterinden Satırlar"
          align="center"
        />

        {/* Testimonial Slider Wrapper - Soft rounded parşömen paper look with gold-border glass effect */}
        <div className="max-w-4xl mx-auto relative z-10 px-8 sm:px-20 py-16 bg-[#1b191a]/95 border border-[#bb9743]/20 shadow-[0_30px_60px_rgba(0,0,0,0.7)] rounded-[32px] mt-14 overflow-hidden">
          
          {/* Virtual Book Binding Crease (Spine Line) */}
          <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] bg-gradient-to-b from-transparent via-[#bb9743]/15 to-transparent hidden md:block pointer-events-none" />

          {/* Subtle gold line highlights at the corners */}
          <div className="absolute top-8 left-8 w-10 h-10 border-t border-l border-[#bb9743]/30 rounded-tl-2xl" />
          <div className="absolute top-8 right-8 w-10 h-10 border-t border-r border-[#bb9743]/30 rounded-tr-2xl" />
          <div className="absolute bottom-8 left-8 w-10 h-10 border-b border-l border-[#bb9743]/30 rounded-bl-2xl" />
          <div className="absolute bottom-8 right-8 w-10 h-10 border-b border-r border-[#bb9743]/30 rounded-br-2xl" />

          {/* Artistic Big Quote Mark */}
          <Quote className="absolute top-10 left-10 w-24 h-24 text-[#bb9743]/5 pointer-events-none rotate-180" />
          
          <div className="flex flex-col items-center text-center gap-7 min-h-[240px] justify-center relative z-10">
            {/* Rating Stars - Glowing stars */}
            <div className="flex items-center gap-1.5">
              {[...Array(activeTestimonial.rating)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-[#bb9743] text-[#bb9743] filter drop-shadow-[0_0_4px_#bb9743]" />
              ))}
            </div>

            {/* Testimonial Comment - Enlarged responsively for maximum readability */}
            <p className="font-serif text-2xl sm:text-3xl lg:text-[32px] text-stone-150 font-light leading-relaxed italic max-w-2xl px-2">
              "{activeTestimonial.comment}"
            </p>

            {/* Guest Info */}
            <div className="flex flex-col items-center mt-4">
              <span className="font-serif text-lg tracking-wider text-[#bb9743] font-bold">
                {activeTestimonial.author}
              </span>
              <span className="text-xs sm:text-sm text-[#b5ac98] tracking-widest font-sans uppercase font-bold mt-1">
                {activeTestimonial.role} — {activeTestimonial.location}
              </span>
            </div>
          </div>

          {/* Navigation Controls - Rounded-full & elegant buttons */}
          <div className="flex justify-center gap-6 mt-12 relative z-10">
            <button 
              onClick={handlePrev}
              className="w-14 h-14 rounded-full border-2 border-[#bb9743]/30 hover:border-[#bb9743] flex items-center justify-center text-stone-400 hover:text-[#bb9743] bg-[#231f21] hover:bg-[#bb9743]/10 transition-all duration-300 shadow-md cursor-pointer"
              aria-label="Önceki Yorum"
            >
              <ChevronLeft className="w-7 h-7" />
            </button>
            <button 
              onClick={handleNext}
              className="w-14 h-14 rounded-full border-2 border-[#bb9743]/30 hover:border-[#bb9743] flex items-center justify-center text-stone-400 hover:text-[#bb9743] bg-[#231f21] hover:bg-[#bb9743]/10 transition-all duration-300 shadow-md cursor-pointer"
              aria-label="Sonraki Yorum"
            >
              <ChevronRight className="w-7 h-7" />
            </button>
          </div>
        </div>

        {/* View Comments CTA */}
        <div className="flex justify-center mt-12">
          <Button 
            href="/yorumlar" 
            variant="outline" 
            className="text-xs sm:text-sm font-bold tracking-[0.2em] px-10 py-4.5 border-2 border-[#bb9743]/60 text-[#bb9743] hover:text-[#dcb35c] hover:border-[#bb9743] rounded-full transition-all duration-300 btn-gold-glow"
          >
            Tüm Yorumları Oku
          </Button>
        </div>
      </Container>
    </section>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import { Clock, Users, ArrowRight } from "lucide-react";
import Container from "../common/Container";
import SectionTitle from "../common/SectionTitle";
import Button from "../common/Button";

export default function ExperiencePreview() {
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExperiences = async () => {
      try {
        const res = await fetch("/api/experiences");
        const data = await res.json();
        if (data.success) {
          setExperiences(data.experiences || []);
        }
      } catch (err) {
        console.error("Fetch experiences error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchExperiences();
  }, []);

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
        ) : experiences.length === 0 ? (
          <p className="text-stone-500 text-xs sm:text-sm italic font-sans py-12 text-center">Kayıtlı etkinlik bulunmuyor.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16 mt-14">
            {experiences.slice(0, 4).map((exp) => {
              const expId = exp._id || exp.id;
              return (
                <div 
                  key={expId}
                  className="group bg-[#1b191a] border border-[#bb9743]/12 hover:border-[#bb9743]/35 transition-all duration-500 flex flex-col h-full relative overflow-hidden shadow-2xl rounded-2xl gold-card-hover text-left"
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
                    <span className="w-1 h-1 rotate-45 bg-stone-500 block" />
                    <span className="w-1.5 h-1.5 rotate-45 bg-[#bb9743] block" />
                  </div>

                  {/* Image Frame with zoom effect */}
                  <a href={`/deneyim/${expId}`} className="h-48 relative overflow-hidden block">
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1b191a] via-transparent to-transparent z-10 opacity-80" />
                    <img 
                      src={exp.image} 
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

import React from "react";
import { Clock, Users, CheckCircle } from "lucide-react";
import Container from "../../components/common/Container";
import SectionTitle from "../../components/common/SectionTitle";
import Button from "../../components/common/Button";
import { mockExperiences } from "../../data/mockExperiences";

export const metadata = {
  title: "Atölyeler | Rhapsodos Mozaik Çanakkale",
  description: "Çanakkale'de antik mozaik yapımını öğrenin. Geleneksel doğal taşlarla kendi eserinizi oluşturacağınız günübirlik butik atölyeler.",
};

export default function AtolyePage() {
  return (
    <div className="bg-[#231f21] text-[#F2EFE9] py-20 md:py-28 relative overflow-hidden">
      
      {/* Background Decorative Gold Ambient Glows - Optimized using CSS radial-gradient (Eliminates CPU/GPU blur calculations) */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(140,107,36,0.06)_0%,transparent_70%)]" />

      <Container className="relative z-10">
        <SectionTitle 
          title="Uygulamalı Mozaik Atölyeleri" 
          subtitle="Kendi Ellerinizle Antik Bir Sanat Yaratın"
          align="center"
        />

        {/* Informative Header Panel - Softer rounded corners & drop shadow */}
        <div className="max-w-4xl mx-auto bg-[#1b191a]/80 border border-[#bb9743]/15 p-8 md:p-10 mb-16 text-center rounded-2xl shadow-2xl relative">
          <div className="absolute top-4 left-4 w-4 h-4 border-t border-l border-[#bb9743]/20 rounded-tl-lg" />
          <div className="absolute top-4 right-4 w-4 h-4 border-t border-r border-[#bb9743]/20 rounded-tr-lg" />
          <h3 className="font-serif text-[#bb9743] text-xl mb-4 font-bold">Çekiç, Örs ve Doğal Mermerler</h3>
          <p className="text-[#b5ac98] text-[14.5px] leading-relaxed font-light">
            Atölyelerimize katılmak için herhangi bir sanatsal altyapıya veya deneyime ihtiyacınız yoktur. Emine Özkaya Daloğlu rehberliğinde antik dönem Roma ve Bizans tekniklerini, mermerleri örs üzerinde çekiçle tek tek kırmayı ve kendi özgün eserinizi harçla birleştirmeyi öğreneceksiniz. Günün sonunda kendi ellerinizle yaptığınız mozaik eseri evinize götürebileceksiniz.
          </p>
        </div>

        <div className="flex flex-col gap-14 max-w-4xl mx-auto">
          {mockExperiences.map((exp) => (
            <div 
              key={exp.id}
              className="flex flex-col md:flex-row gap-8 lg:gap-12 items-start border border-[#bb9743]/10 bg-[#1b191a]/30 p-8 rounded-[24px] shadow-xl hover:shadow-2xl transition-all duration-400"
            >
              {/* Image Frame - Rounded-2xl and bordered */}
              <div className="w-full md:w-80 shrink-0 aspect-[4/3] bg-stone-900 overflow-hidden border border-[#bb9743]/15 rounded-2xl shadow-md">
                <img 
                  src={exp.image} 
                  alt={exp.title}
                  className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out hover:scale-105"
                />
              </div>

              {/* Info Frame */}
              <div className="flex flex-col gap-5 flex-1 w-full">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] tracking-[0.2em] text-[#bb9743] uppercase font-sans font-bold">
                    {exp.subtitle}
                  </span>
                  <h3 className="font-serif text-2xl text-[#F2EFE9] font-bold">
                    {exp.title}
                  </h3>
                </div>

                <p className="text-[#b5ac98] text-sm leading-relaxed font-light">
                  {exp.description}
                </p>

                {/* Details list */}
                <div className="grid grid-cols-2 gap-4 py-4 border-t border-b border-stone-850 font-light text-[#b5ac98]">
                  <span className="flex items-center gap-2.5 text-xs">
                    <Clock className="w-4.5 h-4.5 text-[#bb9743]" />
                    <span><strong>Süre:</strong> {exp.duration}</span>
                  </span>
                  <span className="flex items-center gap-2.5 text-xs">
                    <Users className="w-4.5 h-4.5 text-[#bb9743]" />
                    <span><strong>Kapasite:</strong> {exp.capacity}</span>
                  </span>
                </div>

                {/* Privileges list */}
                <div className="flex flex-col gap-3">
                  <span className="font-serif text-xs text-[#bb9743] uppercase tracking-widest font-bold">
                    Atölye Ayrıcalıkları
                  </span>
                  {exp.features.slice(0, 3).map((feat, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs text-[#b5ac98] font-light leading-relaxed">
                      <CheckCircle className="w-4 h-4 text-[#bb9743] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-4">
                  <Button 
                    href="/rezervasyon" 
                    variant="secondary" 
                    className="w-full sm:w-auto px-8 py-3.5 text-xs font-bold tracking-[0.2em] bg-[#bb9743] hover:bg-[#8c6b24] text-stone-950 rounded-full transition-all duration-300 btn-gold-glow cursor-pointer"
                  >
                    Atölyeye Katıl
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}

import React from "react";
import { Clock, Users, CheckCircle } from "lucide-react";
import Container from "../../components/common/Container";
import SectionTitle from "../../components/common/SectionTitle";
import Button from "../../components/common/Button";
import { mockExperiences } from "../../data/mockExperiences";

export const metadata = {
  title: "Deneyimler | Rhapsodos Mozaik Çanakkale",
  description: "Emine Özkaya Daloğlu eşliğinde Troya ve İlyada efsanelerini doğal taşlarla mozaikleştirilmiş sergimizde deneyimleyin.",
};

export default function DeneyimPage() {
  return (
    <div className="bg-[#231f21] text-[#F2EFE9] py-20 md:py-28 relative overflow-hidden">
      
      {/* Background Decorative Gold Ambient Glows - Optimized using CSS radial-gradient (Eliminates CPU/GPU blur calculations) */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(140,107,36,0.06)_0%,transparent_70%)]" />

      <Container className="relative z-10">
        <SectionTitle 
          title="Mitolojik Sergi Deneyimleri" 
          subtitle="Taşların Bin Yıllık Hafızası"
          align="center"
        />

        <div className="flex flex-col gap-16 md:gap-24 mt-16 max-w-5xl mx-auto">
          {mockExperiences.map((exp, idx) => {
            const isEven = idx % 2 === 0;
            return (
              <div 
                key={exp.id}
                className={`flex flex-col lg:flex-row items-center gap-10 lg:gap-16 bg-[#1b191a]/40 border border-[#bb9743]/10 p-8 md:p-12 rounded-[32px] shadow-2xl relative overflow-hidden ${
                  isEven ? "" : "lg:flex-row-reverse"
                }`}
              >
                
                {/* Visual Area - Soft Rounded corners (rounded-[24px]) */}
                <div className="w-full lg:w-1/2 shrink-0 aspect-[4/3] bg-stone-900 relative overflow-hidden rounded-2xl border border-[#bb9743]/15 transition-all duration-500 hover:shadow-[0_15px_35px_rgba(0,0,0,0.5)]">
                  <img 
                    src={exp.image} 
                    alt={exp.title}
                    className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#121011]/90 to-transparent pointer-events-none" />
                </div>

                {/* Content Area */}
                <div className="w-full lg:w-1/2 flex flex-col gap-6">
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] tracking-[0.2em] text-[#bb9743] uppercase font-sans font-bold">
                      {exp.subtitle}
                    </span>
                    <h2 className="font-serif text-2xl md:text-3xl text-stone-150 font-bold tracking-wide">
                      {exp.title}
                    </h2>
                  </div>

                  <p className="text-[#b5ac98] text-[14.5px] leading-relaxed font-light">
                    {exp.description}
                  </p>

                  {/* Specifications grid - rounded borders */}
                  <div className="grid grid-cols-2 gap-4 py-4 border-t border-b border-stone-850 font-light text-[#b5ac98]">
                    <div className="flex items-center gap-2.5 text-xs">
                      <Clock className="w-4 h-4 text-[#bb9743] shrink-0" />
                      <span><strong>Süre:</strong> {exp.duration}</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-xs">
                      <Users className="w-4 h-4 text-[#bb9743] shrink-0" />
                      <span><strong>Kapasite:</strong> {exp.capacity}</span>
                    </div>
                  </div>

                  {/* What is included list */}
                  <div className="flex flex-col gap-3.5">
                    <span className="font-serif text-xs tracking-wider text-[#bb9743] uppercase font-bold mb-0.5">
                      Deneyime Neler Dahil?
                    </span>
                    {exp.features.map((feat, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs text-[#b5ac98] font-light leading-relaxed">
                        <CheckCircle className="w-4 h-4 text-[#bb9743] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-6 flex flex-col sm:flex-row items-center gap-4 mt-auto w-full">
                    <Button 
                      href="/rezervasyon" 
                      variant="secondary" 
                      className="w-full sm:w-auto px-8 py-3.5 text-xs tracking-widest font-bold bg-[#bb9743] hover:bg-[#8c6b24] text-stone-950 rounded-full transition-all duration-300 btn-gold-glow cursor-pointer"
                    >
                      Yer Ayırt
                    </Button>
                    <Button 
                      href="/iletisim" 
                      variant="outline" 
                      className="w-full sm:w-auto px-8 py-3.5 text-xs tracking-widest font-bold border-2 border-[#bb9743]/60 text-[#bb9743] hover:text-[#dcb35c] hover:border-[#bb9743] rounded-full transition-all duration-300 btn-gold-glow cursor-pointer"
                    >
                      Soru Sor
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </div>
  );
}

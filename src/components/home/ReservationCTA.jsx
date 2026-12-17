import React from "react";
import { Calendar, Info } from "lucide-react";
import Container from "../common/Container";
import Button from "../common/Button";

export default function ReservationCTA() {
  return (
    <section className="bg-[#231f21] text-[#F2EFE9] py-28 relative overflow-hidden">
      
      {/* Exquisite Terracotta/Copper Color Block with Backdrop Overlay */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,rgba(187,151,67,0.08)_0%,rgba(35,31,33,1)_85%)] pointer-events-none" />
      
      {/* Decorative Golden Ambient Glows - Optimized using CSS radial-gradient (Eliminates CPU/GPU blur calculations) */}
      <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />

      <Container className="relative z-10">
        <div className="max-w-5xl mx-auto bg-gradient-to-br from-[#1b191a] via-[#161415] to-[#121011] border border-[#bb9743]/15 p-10 md:p-20 text-center shadow-3xl rounded-[32px] relative overflow-hidden">
          
          {/* Subtle Fading Gold Corner Highlights - Curved (Anti-Blocky) */}
          <div className="absolute top-6 left-6 w-8 h-8 border-t border-l border-[#bb9743]/20 rounded-tl-2xl" />
          <div className="absolute top-6 right-6 w-8 h-8 border-t border-r border-[#bb9743]/20 rounded-tr-2xl" />
          <div className="absolute bottom-6 left-6 w-8 h-8 border-b border-l border-[#bb9743]/20 rounded-bl-2xl" />
          <div className="absolute bottom-6 right-6 w-8 h-8 border-b border-r border-[#bb9743]/20 rounded-br-2xl" />

          <div className="max-w-3xl mx-auto flex flex-col items-center gap-6">
            <span className="font-sans text-[10px] md:text-xs tracking-[0.35em] text-[#bb9743] font-bold uppercase">
              Sınırlı Kontenjan • Butik Sanat Deneyimi
            </span>

            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl text-[#F2EFE9] font-bold tracking-wide leading-tight">
              Taşların Çağrısına <br />
              <span className="text-[#bb9743] italic font-normal">Kulak Verin</span>
            </h2>

            <div className="w-16 h-[2px] bg-gradient-to-r from-transparent via-[#bb9743] to-transparent my-1" />

            <p className="text-[#b5ac98] font-sans text-sm md:text-base font-light leading-relaxed max-w-2xl">
              Rhapsodos Mozaik&apos;te sergi gezileri ve mozaik atölyeleri, misafirlerimize en özel anlatıyı ve konforu sunabilmek adına sınırlı kapasiteyle gerçekleştirilmektedir. Çanakkale seyahatinizde bu mistik mitoloji yolculuğunu kaçırmamak için yerinizi şimdiden ayırtın.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-5 w-full sm:w-auto mt-6">
              <Button 
                href="/rezervasyon" 
                variant="secondary" 
                className="w-full sm:w-auto px-10 py-4 text-xs font-bold tracking-[0.2em] bg-[#bb9743] hover:bg-[#8c6b24] text-stone-950 flex items-center justify-center gap-2 rounded-full transition-all duration-300 shadow-[0_6px_20px_rgba(187,151,67,0.3)] btn-gold-glow cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-stone-950" />
                Şimdi Rezervasyon Yap
              </Button>
              <Button 
                href="/hakkinda" 
                variant="outline" 
                className="w-full sm:w-auto px-10 py-4 text-xs font-bold tracking-[0.2em] flex items-center justify-center gap-2 border-2 border-[#bb9743]/60 text-[#bb9743] hover:text-[#dcb35c] hover:border-[#bb9743] rounded-full transition-all duration-300 btn-gold-glow cursor-pointer"
              >
                Atölye Detayları
              </Button>
            </div>

            <p className="text-[11px] text-[#736b5b] font-sans tracking-wide mt-3 font-light flex items-center gap-1.5 justify-center">
              <Info className="w-3.5 h-3.5 text-[#bb9743]/70 shrink-0" />
              Atölyeler için tüm malzemeler tarafımızdan sağlanmaktadır. Özel grup rezervasyonları için bizimle iletişime geçebilirsiniz.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}

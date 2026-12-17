import React from "react";
import Container from "../common/Container";
import Button from "../common/Button";

export default function AboutPreview() {
  return (
    <section className="bg-[#1b191a] text-[#F2EFE9] py-16 md:py-20 relative overflow-hidden border-t border-[#bb9743]/15">
      
      {/* Top Gold Varaks separator */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#bb9743]/50 to-transparent" />
      
      {/* Soft Ambient Gold Glows - Optimized using CSS radial-gradient (Eliminates CPU/GPU blur calculations) */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />

      <Container>
        {/* 🌟 Typographic Masterpiece Layout - Centered, spacious, and extremely eye-catching */}
        <div className="max-w-7xl mx-auto flex flex-col items-center text-center gap-6">
          
          <span className="font-sans text-xs sm:text-sm tracking-[0.35em] text-[#bb9743] uppercase font-bold flex items-center gap-2">
            <span>✦</span> Destanların Taşlaşan Ruhu <span>✦</span>
          </span>
          
          {/* Main Title with gorgeous parıldayan altın degrade geçişi */}
          <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-wide leading-tight uppercase select-none">
            Taşların Gezgin Ozanı: <br />
            <span className="bg-gradient-to-r from-[#bb9743] via-[#dcb35c] to-[#bb9743] bg-clip-text text-transparent italic font-normal">
              Rhapsodos Mozaik
            </span>
          </h2>
          
          {/* Elegant centered fading separator with a gold ornament in the middle */}
          <div className="flex items-center gap-4 w-full justify-center my-1">
            <span className="h-[1px] w-24 bg-gradient-to-r from-transparent to-[#bb9743]/60" />
            <span className="text-[#bb9743] text-sm">✦</span>
            <span className="h-[1px] w-24 bg-gradient-to-l from-transparent to-[#bb9743]/60" />
          </div>

          {/* First Paragraph with premium Gold Drop Cap - Large, readable fonts */}
          <p className="text-[#b5ac98] font-sans text-lg sm:text-xl lg:text-[21px] font-light leading-relaxed text-left sm:text-center gold-drop-cap max-w-6xl mx-auto">
            Adını antik çağda kent kent gezerek epik şiirler, özellikle Homeros&apos;un İlyada destanını okuyan gezgin ozanlardan alan <strong>Rhapsodos Mozaik</strong>, Çanakkale&apos;de bu destanı mermerler ve doğal taşların kalıcılığında yeniden şekillendiriyor.
          </p>

          <p className="text-[#b5ac98] font-sans text-lg sm:text-xl lg:text-[21px] font-light leading-relaxed max-w-6xl mx-auto">
            Kurucusu mozaik sanatçısı <strong>Emine Özkaya Daloğlu</strong>, Kaz Dağları&apos;ndan ve Troya ovasından toplanan doğal taşları geleneksel çekiç ve örs yöntemiyle tek tek şekillendirerek; aşkın, hüznün ve trajedinin portrelerini oluşturuyor.
          </p>

          {/* Centered Kitabe Tarzı Alıntı Paneli - Breathtaking museum placard frame */}
          <div className="w-full relative glass-panel rounded-[28px] p-6 md:p-8 my-4 overflow-hidden shadow-3xl max-w-5xl mx-auto border border-[#bb9743]/10">
            {/* Mitolojik Mühür/Medalyon Efekti */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#1b191a] px-4 py-1 flex gap-1 items-center pointer-events-none border border-[#bb9743]/20 rounded-full z-20">
              <span className="w-1 h-1 rotate-45 bg-[#bb9743]" />
              <span className="w-1.5 h-1.5 rotate-45 bg-[#bb9743]" />
              <span className="w-1 h-1 rotate-45 bg-[#bb9743]" />
            </div>

            {/* Subtle Mosaic Inner Border */}
            <div className="absolute inset-2 border border-[#bb9743]/10 pointer-events-none rounded-[22px]" />

            {/* Antique Corner Ornaments */}
            <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-[#bb9743]/35 rounded-tl-md" />
            <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-[#bb9743]/35 rounded-tr-md" />
            <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-[#bb9743]/35 rounded-bl-md" />
            <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-[#bb9743]/35 rounded-br-md" />
            
            <p className="font-serif text-stone-150 text-xl sm:text-2xl lg:text-[28px] leading-relaxed italic relative z-10">
              &quot;Taşları kırmak, antik Troya destanının dizelerini tek tek hecelemek gibidir. Mozaik, doğanın kırık parçalarıyla oluşturulan en asil şiirdir.&quot;
            </p>
            
            <span className="text-[#bb9743] font-sans text-[10px] sm:text-xs tracking-[0.25em] font-bold uppercase mt-4 block relative z-10">
              — Emine Özkaya Daloğlu
            </span>
          </div>

          {/* Action CTAs - Centered & Rounded-full */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-6 w-full sm:w-auto mt-2">
            <Button 
              href="/hakkinda" 
              variant="outline" 
              className="w-full sm:w-auto px-12 py-4.5 text-xs sm:text-sm font-bold tracking-[0.2em] border-2 border-[#bb9743]/70 hover:border-[#bb9743] text-[#bb9743] hover:text-[#dcb35c] hover:bg-[#bb9743]/10 rounded-full transition-all duration-300 btn-gold-glow cursor-pointer"
            >
              Hikayemizi Oku
            </Button>
            <Button 
              href="/rezervasyon" 
              variant="secondary" 
              className="w-full sm:w-auto px-12 py-4.5 text-xs sm:text-sm font-bold tracking-[0.2em] bg-[#bb9743] hover:bg-[#8c6b24] text-stone-950 rounded-full transition-all duration-300 shadow-[0_6px_20px_rgba(187,151,67,0.25)] btn-gold-glow cursor-pointer"
            >
              Rezervasyon Yap
            </Button>
          </div>

        </div>
      </Container>
    </section>
  );
}

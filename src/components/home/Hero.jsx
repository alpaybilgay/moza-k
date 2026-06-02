import React from "react";
import Button from "../common/Button";
import Container from "../common/Container";

export default function Hero() {
  return (
    <section className="relative min-h-[95vh] flex items-center justify-center bg-[#231f21] text-[#F2EFE9] pt-20 overflow-hidden">
      
      {/* Immersive Background Image - Centered and scaled down for premium control */}
      <div 
        className="absolute inset-0 z-0 bg-[size:92%] sm:bg-[size:85%] md:bg-[size:75%] lg:bg-[size:62%] bg-[position:center_72%] bg-no-repeat opacity-55 transition-all duration-1000"
        style={{
          backgroundImage: `url('https://www.rhapsodosmozaik.com/wp-content/uploads/2018/03/rhapsodos_.jpg')`
        }}
      />

      {/* Dark Vignette and Gradient Overlays for smooth edge fading */}
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#231f21]/20 via-[#231f21]/75 to-[#231f21] pointer-events-none" />
      <div className="absolute inset-0 z-0 radial-vignette opacity-85 pointer-events-none" />

      {/* Gold Ambient Glowing Particles */}
      <div className="absolute top-1/3 left-1/4 w-[450px] h-[450px] bg-[#bb9743]/12 rounded-full filter blur-[140px] pointer-events-none z-0 animate-pulse-glow" />
      <div className="absolute bottom-1/3 right-1/4 w-[350px] h-[350px] bg-[#8c6b24]/10 rounded-full filter blur-[110px] pointer-events-none z-0 animate-pulse-glow" style={{ animationDelay: '3.5s' }} />

      <Container className="relative z-10 text-center py-20">
        <div className="max-w-4xl mx-auto flex flex-col items-center">
          
          {/* Subtle Tagline */}
          <div className="flex flex-col items-center gap-2 mb-6 md:mb-8 text-center px-4">
            <div className="flex items-center gap-3">
              <span className="h-[1px] w-6 sm:w-10 bg-[#bb9743]/50" />
              <span className="w-1.5 h-1.5 rotate-45 bg-[#bb9743]" />
              <span className="font-sans text-[10px] sm:text-xs md:text-sm tracking-[0.3em] text-[#bb9743] font-bold uppercase whitespace-nowrap">
                Çanakkale • Troya Esintili Mozaik Müze Evi
              </span>
              <span className="w-1.5 h-1.5 rotate-45 bg-[#bb9743]" />
              <span className="h-[1px] w-6 sm:w-10 bg-[#bb9743]/50" />
            </div>
            <span className="font-sans text-[10px] sm:text-xs text-[#b5ac98]/90 tracking-[0.18em] uppercase font-light">
              Taş, mitoloji ve el işçiliğini bir araya getiren butik sanat alanı
            </span>
          </div>

          {/* Grand Title: RHAPSODOS */}
          <h1 className="font-serif text-6xl sm:text-7xl md:text-8xl lg:text-[110px] font-bold tracking-[0.12em] text-[#bb9743] leading-none mb-6 md:mb-8 uppercase filter drop-shadow-[0_6px_12px_rgba(0,0,0,0.6)] select-none">
            RHAPSODOS
          </h1>

          {/* Subtitles: Mozaik Portrelerde 'Bir Troya Masalı' */}
          <div className="flex flex-col gap-3.5 mb-10 md:mb-12">
            <h2 className="font-sans text-stone-200 text-base sm:text-lg md:text-2xl lg:text-3xl tracking-[0.28em] uppercase font-light">
              Mozaik Portrelerde
            </h2>
            <h3 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-[#dcb35c] italic tracking-wide font-normal filter drop-shadow-[0_3px_6px_rgba(0,0,0,0.5)]">
              ' B i r   T r o y a   M a s a l ı '
            </h3>
          </div>

          {/* Elegant Narrative Paragraph */}
          <p className="font-sans text-[#b5ac98] text-base sm:text-lg md:text-xl lg:text-2xl font-light leading-relaxed max-w-3xl mb-14 md:mb-16">
            Troya efsanelerinin destanlar ve tragedyaların izinde, doğal mermerler ve çakıl taşlarından oluşan <strong>mozaik portreler</strong>le anlatıldığı eşsiz bir sanat mabedi ve sergi evidir.
          </p>

          {/* Action CTAs - Fully Rounded pill buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 w-full sm:w-auto">
            <Button 
              href="/hakkinda" 
              variant="outline" 
              className="w-full sm:w-auto px-10 py-4.5 text-xs sm:text-sm font-bold tracking-[0.2em] border-2 border-[#bb9743] text-[#bb9743] hover:text-[#dcb35c] hover:bg-[#bb9743]/10 rounded-full transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.3)] btn-gold-glow cursor-pointer"
            >
              Hikayemizi Oku
            </Button>
            <Button 
              href="/rezervasyon" 
              variant="secondary" 
              className="w-full sm:w-auto px-10 py-4.5 text-xs sm:text-sm font-bold tracking-[0.2em] bg-[#bb9743] hover:bg-[#8c6b24] text-stone-950 rounded-full transition-all duration-300 shadow-[0_8px_25px_rgba(187,151,67,0.3)] btn-gold-glow cursor-pointer"
            >
              Rezervasyon Yap
            </Button>
          </div>

        </div>
      </Container>

      {/* 🌟 Responsive Scroll Down Indicator Panel */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 sm:gap-2.5 opacity-80 select-none cursor-pointer">
        <span className="text-[10px] sm:text-xs tracking-[0.35em] uppercase text-stone-400 font-sans font-bold"> Kaydır </span>
        
        {/* 💻 1. DESKTOP ONLY: Bouncing index scroll wheel */}
        <div className="hidden md:flex w-[20px] h-[34px] border-2 border-[#bb9743] rounded-full justify-center p-1 shadow-[0_0_8px_rgba(187,151,67,0.2)]">
          <div className="w-[4px] h-[8px] bg-[#bb9743] rounded-full animate-bounce" />
        </div>

        {/* 📱 2. MOBILE ONLY: Animated Hand finger scrolling on a phone screen */}
        <div className="flex md:hidden relative w-[36px] h-[48px] items-center justify-center">
          {/* Mobile phone frame with elegant details */}
          <div className="w-[20px] h-[36px] border-2 border-[#bb9743]/60 rounded-[6px] absolute flex justify-center shadow-[0_0_8px_rgba(187,151,67,0.15)]">
            {/* Top speaker notch */}
            <div className="w-[6px] h-[1px] bg-[#bb9743]/50 rounded-full mt-[2px]" />
            {/* Bottom home line notch */}
            <div className="w-[6px] h-[0.5px] bg-[#bb9743]/30 rounded-full absolute bottom-[2px]" />
          </div>
          
          {/* Synchronized Touch Ripple effect */}
          <div className="absolute w-[14px] h-[14px] bg-[#bb9743]/20 rounded-full border border-[#bb9743]/40 pointer-events-none left-1/2 z-5 animate-touch-ripple" />
          
          {/* Animated Index finger SVG pointer - touching the screen and sliding up */}
          <svg 
            className="w-6 h-6 text-[#bb9743] absolute left-1/2 z-10 animate-mobile-scroll pointer-events-none filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          >
            {/* Index pointer hand icon */}
            <path d="M12 11V3m0 0a1 1 0 012 0v5h2a1 1 0 011 1v2a4 4 0 01-4 4H9m3-9v3m-3-3v3M6 14v-4a1 1 0 011-1h1v3" />
          </svg>
        </div>
      </div>

    </section>
  );
}

import React from "react";
import { MapPin, Hammer, Compass } from "lucide-react";
import Container from "../common/Container";
import Button from "../common/Button";

export default function VenuePreview() {
  return (
    <section className="bg-[#1b191a] text-[#F2EFE9] py-20 md:py-24 relative overflow-hidden border-t border-[#bb9743]/15">
      
      {/* Soft Ambient Gold Glows - Optimized using CSS radial-gradient (Eliminates CPU/GPU blur calculations) */}
      <div className="absolute top-1/2 right-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />
      <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(140,107,36,0.04)_0%,transparent_70%)]" />

      <Container className="relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center max-w-6xl mx-auto">
          
          {/* Left Column: Editorial Information */}
          <div className="lg:col-span-7 flex flex-col items-start text-left gap-6">
            
            <div className="flex flex-col gap-2">
              <span className="font-sans text-xs sm:text-sm tracking-[0.35em] text-[#bb9743] uppercase font-bold flex items-center gap-2">
                <span className="w-1.5 h-1.5 rotate-45 bg-[#bb9743]" /> Mekânın Ruhu <span className="w-1.5 h-1.5 rotate-45 bg-[#bb9743]" />
              </span>
              
              <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold uppercase leading-tight tracking-wide text-[#F2EFE9]">
                Çanakkale&apos;de Taş, <br />
                <span className="bg-gradient-to-r from-[#bb9743] via-[#dcb35c] to-[#bb9743] bg-clip-text text-transparent italic font-normal">
                  Işık ve Hikâyenin
                </span> Evi
              </h2>
            </div>

            {/* Mosaic Separator */}
            <div className="flex items-center gap-1.5">
              <span className="h-[1px] w-12 bg-[#bb9743]/30" />
              <span className="w-1.5 h-1.5 rotate-45 bg-[#bb9743]" />
              <span className="h-[1px] w-12 bg-[#bb9743]/30" />
            </div>

            <p className="text-[#b5ac98] font-sans text-base sm:text-lg font-light leading-relaxed">
              Rhapsodos Mozaik, Çanakkale’nin tarihi kent merkezinde yer alan, tescilli eski bir taş binanın sıcaklığında hayat buluyor. Burası sadece eserlerin sergilendiği soğuk bir sergi salonu değil; taşların çekiç ve örsle kırıldığı, Homeros destanlarının mum ışığı gölgesinde fısıldandığı canlı ve nefes alan bir atölyedir.
            </p>

            {/* 3 Accentuated Features */}
            <div className="flex flex-col gap-5 w-full mt-2">
              
              {/* Feature 1 */}
              <div className="flex gap-4 items-start p-4 rounded-xl border border-stone-850 bg-stone-900/10 hover:border-[#bb9743]/20 hover:bg-[#1b191a]/30 transition-all duration-300">
                <div className="w-10 h-10 rounded-full bg-[#bb9743]/8 border border-[#bb9743]/20 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-[#bb9743]" />
                </div>
                <div className="flex flex-col gap-0.5 text-left">
                  <h4 className="font-serif text-base text-[#F2EFE9] font-bold tracking-wide">Tarihi Taş Ev</h4>
                  <p className="text-stone-400 text-sm font-sans font-light leading-relaxed">
                    Yeni Havra Sokak&apos;taki aslına uygun korunan tescilli binamız, Çanakkale&apos;nin çok kültürlü kentsel hafızasını yaşatmaktadır.
                  </p>
                </div>
              </div>

              {/* Feature 2 */}
              <div className="flex gap-4 items-start p-4 rounded-xl border border-stone-850 bg-stone-900/10 hover:border-[#bb9743]/20 hover:bg-[#1b191a]/30 transition-all duration-300">
                <div className="w-10 h-10 rounded-full bg-[#bb9743]/8 border border-[#bb9743]/20 flex items-center justify-center shrink-0">
                  <Hammer className="w-5 h-5 text-[#bb9743]" />
                </div>
                <div className="flex flex-col gap-0.5 text-left">
                  <h4 className="font-serif text-base text-[#F2EFE9] font-bold tracking-wide">Yaşayan Atölye Sesi</h4>
                  <p className="text-stone-400 text-sm font-sans font-light leading-relaxed">
                    Geleneksel kesim yöntemi olan çekiç (martellina) ve örs seslerini duyabileceğiniz, antik taşların kokusunu hissedeceğiniz gerçekçi üretim alanı.
                  </p>
                </div>
              </div>

              {/* Feature 3 */}
              <div className="flex gap-4 items-start p-4 rounded-xl border border-stone-850 bg-stone-900/10 hover:border-[#bb9743]/20 hover:bg-[#1b191a]/30 transition-all duration-300">
                <div className="w-10 h-10 rounded-full bg-[#bb9743]/8 border border-[#bb9743]/20 flex items-center justify-center shrink-0">
                  <Compass className="w-5 h-5 text-[#bb9743]" />
                </div>
                <div className="flex flex-col gap-0.5 text-left">
                  <h4 className="font-serif text-base text-[#F2EFE9] font-bold tracking-wide">Mitolojik Sergi Anlatıları</h4>
                  <p className="text-stone-400 text-sm font-sans font-light leading-relaxed">
                    Atölye kurucusu Emine Özkaya Daloğlu&apos;nun her mozaik portrenin ardındaki Hector ve Achilles&apos;in antik trajedilerini anlattığı rehberlik seansları.
                  </p>
                </div>
              </div>

            </div>

            <div className="pt-4 w-full sm:w-auto">
              <Button 
                href="/rezervasyon" 
                variant="secondary" 
                className="w-full sm:w-auto px-10 py-4.5 text-xs font-bold tracking-[0.2em] bg-[#bb9743] hover:bg-[#8c6b24] text-stone-950 rounded-full transition-all duration-300 shadow-[0_6px_20px_rgba(187,151,67,0.25)] btn-gold-glow cursor-pointer"
              >
                Atölyeyi Ziyaret Edin
              </Button>
            </div>

          </div>

          {/* Right Column: Premium Framed Photograph of Space */}
          <div className="lg:col-span-5 flex justify-center w-full">
            <div className="relative w-full aspect-[4/5] max-w-[340px] md:max-w-[360px] group">
              
              {/* Antique Corner Frames */}
              <div className="absolute -top-3 -left-3 w-8 h-8 border-t-2 border-l-2 border-[#bb9743]/40 rounded-tl-lg" />
              <div className="absolute -top-3 -right-3 w-8 h-8 border-t-2 border-r-2 border-[#bb9743]/40 rounded-tr-lg" />
              <div className="absolute -bottom-3 -left-3 w-8 h-8 border-b-2 border-l-2 border-[#bb9743]/40 rounded-bl-lg" />
              <div className="absolute -bottom-3 -right-3 w-8 h-8 border-b-2 border-r-2 border-[#bb9743]/40 rounded-tr-lg" />
              
              {/* Antique Gold Framed Box */}
              <div className="absolute inset-0 border border-[#bb9743]/20 rounded-2xl p-2 bg-[#1b191a]/80 shadow-[0_20px_45px_rgba(0,0,0,0.6)]">
                <div className="w-full h-full overflow-hidden rounded-xl border border-stone-850 relative bg-stone-950">
                  <img 
                    src="https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&q=80&w=800" 
                    alt="Rhapsodos Sergi Evi & Atölye"
                    className="w-full h-full object-cover transition-transform duration-[2.5s] ease-out group-hover:scale-104"
                  />
                  {/* Shadow Mask Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
                </div>
              </div>
              
              {/* Small Museum Placard Label Overlay at the bottom */}
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-[#231f21] border border-[#bb9743]/30 px-5 py-2.5 rounded-lg shadow-xl text-center min-w-[210px] z-10">
                <span className="font-serif text-xs text-[#F2EFE9] tracking-wider block">Yeni Havra Sokak No: 10</span>
                <span className="font-sans text-[9px] text-[#bb9743] tracking-[0.2em] uppercase block mt-0.5 font-bold">Çanakkale Merkez</span>
              </div>
              
            </div>
          </div>

        </div>
      </Container>
    </section>
  );
}

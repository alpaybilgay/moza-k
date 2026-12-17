import React from "react";
import Container from "../../components/common/Container";
import SectionTitle from "../../components/common/SectionTitle";
import Button from "../../components/common/Button";

export const metadata = {
  title: "Hakkımızda | Rhapsodos Mozaik Çanakkale",
  description: "Rhapsodos Mozaik Atölyesi ve kurucusu Emine Özkaya Daloğlu'nun hikayesi. Taşlarla anlatılan antik Troya destanının ve Homeros'un izinde sanatsal yolculuk.",
};

export default function HakkindaPage() {
  return (
    <div className="bg-[#231f21] text-[#F2EFE9] py-12 md:py-20 relative overflow-hidden">
      
      {/* Decorative ambient glowing backdrops - Optimized using CSS radial-gradient (Eliminates CPU/GPU blur calculations) */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(140,107,36,0.06)_0%,transparent_70%)]" />

      <Container className="max-w-6xl relative z-10">
        <SectionTitle 
          title="Rhapsodos Mozaik Hakkında" 
          align="center"
        />

        {/* Narrative content block - Responsively scaled up for excellent readability */}
        <div className="flex flex-col gap-8 font-sans font-normal text-[#c5bcad] leading-relaxed text-[17px] md:text-lg lg:text-[19px] mt-8 max-w-5xl mx-auto">
          
          {/* Section 1: Adın Kökeni */}
          <div className="flex flex-col gap-4 text-left items-start">
            <p className="gold-drop-cap text-left">
              Çanakkale&apos;nin tarihi kent merkezinde, Aynalı Çarşı ve Saat Kulesi&apos;nin yakınındaki tarihi <strong>Yeni Havra Sokak</strong>&apos;ta yer alan <strong>Rhapsodos Mozaik</strong>, sıradan bir sanat atölyesinin çok ötesinde, binlerce yıllık efsanelerin taşlarla hayat bulduğu yaşayan bir mekandır.
            </p>
            <p className="text-left">
              Antik Yunanistan&apos;da kent kent gezerek epik şiirler, özellikle Homeros&apos;un İlyada ve Odysseia destanlarını ezbere okuyan gezgin ozanlara <strong>&quot;Rhapsodos&quot; (Rapsodist)</strong> denirdi. Onlar, destanları dilleriyle söyler, halkı büyüleyici efsanelerle buluştururlardı.
            </p>
            <p className="text-left">
              Biz de bu atölyede antik ozanların gerçekleştirdiği sözlü hikaye anlatıcılığını görsel bir boyuta taşıyoruz. Bizim kelimelerimiz mermer parçaları, çakıl taşları ve cam tesseralardır. Homeros destanlarındaki kahramanların (Achilles, Hector, Helen, Andromahi) duygularını, trajedilerini ve aşklarını sert taşları tek tek kırıp dizerek anlatıyoruz.
            </p>
          </div>

          {/* Glowing Parchment Quote Block with organic soft curves - enlarged text */}
          <div className="w-full max-w-5xl mx-auto relative glass-panel rounded-[28px] p-6 md:p-10 my-2 overflow-hidden shadow-3xl text-center">
            {/* Curved corners highlights */}
            <div className="absolute top-5 left-5 w-6 h-6 border-t border-l border-[#bb9743]/30 rounded-tl-xl" />
            <div className="absolute top-5 right-5 w-6 h-6 border-t border-r border-[#bb9743]/30 rounded-tr-xl" />
            <div className="absolute bottom-5 left-5 w-6 h-6 border-b border-l border-[#bb9743]/30 rounded-bl-xl" />
            <div className="absolute bottom-5 right-5 w-6 h-6 border-b border-r border-[#bb9743]/30 rounded-br-xl" />
            
            <blockquote className="font-serif text-xl sm:text-2xl lg:text-[26px] leading-relaxed italic text-[#F2EFE9] relative z-10 pl-2">
              &quot;Kelimelerin bittiği yerde taşlar konuşmaya başlar. Her bir mermer kırığı, Troya ovasında dökülen gözyaşlarının, edilen yeminlerin ve yaşanan savaşların ebedi sessizliğidir.&quot;
            </blockquote>
          </div>

          {/* Action CTAs - Rounded-full */}
          <div className="pt-6 flex flex-col sm:flex-row justify-center gap-6 border-t border-stone-850 mt-4 w-full">
            <Button 
              href="/rezervasyon" 
              variant="secondary" 
              className="w-full sm:w-auto px-12 py-4.5 text-xs sm:text-sm font-bold tracking-[0.2em] bg-[#bb9743] hover:bg-[#8c6b24] text-stone-950 rounded-full transition-all duration-300 btn-gold-glow cursor-pointer"
            >
              Bizi Ziyaret Edin
            </Button>
            <Button 
              href="/deneyim" 
              variant="outline" 
              className="w-full sm:w-auto px-12 py-4.5 text-xs sm:text-sm font-bold tracking-[0.2em] border-2 border-[#bb9743]/60 text-[#bb9743] hover:text-[#dcb35c] hover:bg-[#bb9743]/10 rounded-full transition-all duration-300 btn-gold-glow cursor-pointer"
            >
              Deneyimleri Keşfedin
            </Button>
          </div>

        </div>
      </Container>
    </div>
  );
}

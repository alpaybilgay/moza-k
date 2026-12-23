import React from "react";
import Container from "../../components/common/Container";
import SectionTitle from "../../components/common/SectionTitle";
import Button from "../../components/common/Button";
import HighlightBlock from "../../components/common/HighlightBlock";

export const metadata = {
  title: "Hakkımızda | Rhapsodos Mozaik Çanakkale",
  description: "Rhapsodos Mozaik Atölyesi ve kurucusu Emine Özkaya Daloğlu'nun hikayesi. Taşlarla anlatılan antik Troya destanının ve Homeros'un izinde sanatsal yolculuk.",
};

export default function HakkindaPage() {
  return (
    <div className="bg-[#231f21] text-[#F2EFE9] py-8 md:py-12 relative overflow-hidden">
      
      {/* Decorative ambient glowing backdrops - Optimized using CSS radial-gradient (Eliminates CPU/GPU blur calculations) */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(140,107,36,0.06)_0%,transparent_70%)]" />

      <Container className="max-w-7xl relative z-10">
        <SectionTitle 
          title="Rhapsodos Mozaik Hakkında" 
          align="center"
        />

        {/* Narrative content block - Responsively scaled up for excellent readability */}
        <div className="flex flex-col gap-6 font-sans font-normal text-[#c5bcad] leading-relaxed text-base md:text-[17px] mt-6 max-w-6xl mx-auto">
          
          {/* Section 1: Rhapsodos Mozaik Sergi Evi ve Atölyesi */}
          <div className="grid items-center gap-5 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-8 lg:gap-10">
            <div className="flex flex-col gap-4 text-left items-start">
              <h2 className="font-serif text-2xl md:text-3xl text-[#bb9743] leading-tight">
                Rhapsodos Mozaik Sergi Evi ve Atölyesi
              </h2>
              <p className="gold-drop-cap text-left">
                2018 yılında Çanakkale&apos;de, Aynalı Çarşı yakınındaki tarihî Yeni Havra Sokak&apos;ta açılan Rhapsodos Mozaik Evi ve Atölyesi, araştırma, sanatsal üretim ve anlatıcılığı bir araya getiren butik bir sanat alanıdır.
              </p>
              <p className="text-left">
                Mekânın merkezinde, 43 mozaik portreden oluşan “Mozaik Portrelerde Bir Troya Masalı” sürekli sergisi yer almaktadır.
              </p>
            </div>
            <figure className="overflow-hidden rounded-2xl border border-[#bb9743]/35 bg-[#1b191a] shadow-lg transition-colors duration-300 hover:border-[#dcb35c]/70 motion-safe:transition-[transform,border-color] motion-safe:hover:scale-[1.015] motion-reduce:transition-none">
              <img
                src="/api/media/uploads/1798023851983-4a2dced5-cff3-4345-a59f-0253a8a88b4f.webp"
                alt="Rhapsodos Mozaik Sergi Evi ve Atölyesi"
                width={2200}
                height={1467}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full"
              />
            </figure>
          </div>

          {/* Section 2: Söz, Yazılı Söz ve İmge */}
          <div className="flex flex-col gap-4 text-left items-start">
            <h2 className="font-serif text-2xl md:text-3xl text-[#bb9743] leading-tight">
              Söz, Yazılı Söz ve İmge
            </h2>
            <p className="text-left">
              Çalışmanın temelini, kültürel belleği coğrafyadan coğrafyaya, yüzyıldan yüzyıla taşıyan üç anlatım biçimi oluşturmaktadır: Söz, Yazılı Söz ve İmge.
            </p>
            <p className="text-left">
              Troya Savaşı&apos;nın yaşandığı düşünülen topraklarda hazırlanan bu sergi için antik destanlardan ve tragedyalardan metinler seçilmiştir. Savaşın kahramanlarına ait mozaik portreler, bu metinler ve kahramanların sanat eserlerindeki ikonografileri ışığında üretilmiştir. Portreler ve metinler, anlatının olay örgüsüne göre sergi mekânında sıralanmıştır.
            </p>
            <p className="text-left">
              Ziyaretçiler, Troya hikâyesini antik kaynakları araştıran ve portreleri üreten kişiden, kendi ilgi ve beklentileri doğrultusunda her seferinde yeniden kurgulanan canlı bir anlatı performansıyla dinleyebilmektedirler.
            </p>
            <p className="text-left">
              Her ziyaretin kendine özgü bir anlatıya dönüşmesi, çalışmanın en ayırt edici özelliklerinden biridir.
            </p>
          </div>

          {/* Glowing Parchment Quote Block with organic soft curves - enlarged text */}
          <HighlightBlock className="max-w-6xl my-2">
            <span className="block">
              <span className="block">Söz – Yazılı Söz – İmge</span>
              <span className="block">Bugüne kadar sizi hangisi etkiledi?</span>
              <span className="block">Gelin, birlikte keşfedelim.</span>
            </span>
          </HighlightBlock>

          {/* Section 3: Mozaik Sanatı ve Atölye Deneyimi */}
          <div className="flex flex-col gap-4 text-left items-start">
            <h2 className="font-serif text-2xl md:text-3xl text-[#bb9743] leading-tight">
              Mozaik Sanatı ve Atölye Deneyimi
            </h2>
            <p className="text-left">
              Sergi anlatısının ardından mozaik sanatı ve sergilenen eserlerin üretim süreçleri hakkında bilgi verilmektedir.
            </p>
            <p className="text-left">
              Tüm ziyaretler bir gezi programının parçası olarak düzenlenebildiğinden, kendi mozaiklerini üretmek isteyen ziyaretçiler için günlük atölye çalışmaları yapılmaktadır. Katılımcılar kendi mozaik eserlerini üretebilmekte ve yanlarında götürebilmektedirler.
            </p>
            <p className="text-left">
              Gruplar için bir diğer etkinlik ise Sanatçı Performansı etkinliğidir. Mozaik yapımının tüm aşamaları sanatçı tarafından gösterilmekte ve dileyen ziyaretçiler bu aşamalara katılabilmektedirler.
            </p>
          </div>

          {/* Section 4: İlgili blog yazılarına yönlendirme */}
          <div className="flex flex-col gap-5 text-left items-start">
            <h2 className="font-serif text-2xl md:text-3xl text-[#bb9743] leading-tight">
              İlgili Blog Yazıları
            </h2>
            <p className="text-left">
              Mekan ve kurucu hakkında daha detaylı bilgi için blog sayfasında <a href="/blog/dusu-kuran-hakkinda" className="font-bold text-[#dcb35c] underline-offset-4 hover:underline">&quot;Düşü Kuran Hakkında&quot;</a>, <strong className="text-[#dcb35c]">&quot;Bir Troya Masalı&quot;</strong>, <strong className="text-[#dcb35c]">“Rhapsodos Mozaik”</strong> başlıklı yazıları da okuyabilirsiniz.
            </p>
            <Button
              href="/blog"
              variant="outline"
              className="w-full sm:w-auto px-10 py-4 text-xs sm:text-sm font-bold tracking-[0.2em] border-2 border-[#bb9743]/60 text-[#bb9743] hover:text-[#dcb35c] hover:bg-[#bb9743]/10 rounded-full transition-all duration-300 btn-gold-glow cursor-pointer"
            >
              Blog Sayfasına Git
            </Button>
          </div>

          {/* Section 5: Ziyaret ve Rezervasyon */}
          <div className="pt-6 flex flex-col items-center gap-6 border-t border-stone-850 mt-4 w-full">
            <h2 className="font-serif text-2xl md:text-3xl text-[#bb9743] leading-tight text-center">
              Ziyaret ve Rezervasyon
            </h2>
            <div className="flex flex-col sm:flex-row justify-center gap-6 w-full">
              <Button 
                href="/rezervasyon" 
                variant="secondary" 
                className="w-full sm:w-auto px-12 py-4.5 text-xs sm:text-sm font-bold tracking-[0.2em] bg-[#bb9743] hover:bg-[#8c6b24] text-stone-950 rounded-full transition-all duration-300 btn-gold-glow cursor-pointer"
              >
                Rezervasyon Yap
              </Button>
            </div>
          </div>

        </div>
      </Container>
    </div>
  );
}

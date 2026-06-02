<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Rhapsodos Mozaik - Web Sitesi Performans Analizi ve Çözüm Önerileri

Bu belgede, Rhapsodos Mozaik web sitesindeki tüm sayfaların baştan sona performans analiz bulguları ve bunları çözmek için uygulanması planlanan/uygulanan teknik stratejiler yer almaktadır.

---

## 1. Tespit Edilen Performans Sorunları

### A. CSS Filtre Bulanıklığı (Filter Blur) Aşırı Yükü
*   **Sorun**: Sitedeki tüm sayfalarda ve birçok bileşende (yaklaşık 25 yerde) arka plan süslemesi olarak kullanılan altın rengi/bakır rengi ışık kürelerinde `filter blur-[80px]`, `blur-[100px]`, `blur-[120px]` ve `blur-[150px]` sınıfları kullanılmaktadır.
*   **Nedeni**: Tarayıcı, büyük boyutlu (`400px`, `500px` vb.) elemanlara CSS filtre blur uyguladığında, kaydırma (scroll) veya yeniden çizim (repaint) esnasında her karede CPU/GPU üzerinde ağır bir piksel kutu bulanıklaştırma (box-blur) işlemi yapar. Bu durum, özellikle mobil cihazlarda ve orta seviye bilgisayarlarda ciddi takılmalara (jank/lag) neden olur.
*   **Bulunduğu Dosyalar**:
    *   [yorumlar/page.jsx](file:///c:/Users/alpay/Desktop/WORKS/Web-Sites/rhapsodos-next/src/app/yorumlar/page.jsx)
    *   [atolye/page.jsx](file:///c:/Users/alpay/Desktop/WORKS/Web-Sites/rhapsodos-next/src/app/atolye/page.jsx)
    *   [basinda/page.jsx](file:///c:/Users/alpay/Desktop/WORKS/Web-Sites/rhapsodos-next/src/app/basinda/page.jsx)
    *   [blog/page.jsx](file:///c:/Users/alpay/Desktop/WORKS/Web-Sites/rhapsodos-next/src/app/blog/page.jsx)
    *   [deneyim/page.jsx](file:///c:/Users/alpay/Desktop/WORKS/Web-Sites/rhapsodos-next/src/app/deneyim/page.jsx)
    *   [hakkinda/page.jsx](file:///c:/Users/alpay/Desktop/WORKS/Web-Sites/rhapsodos-next/src/app/hakkinda/page.jsx)
    *   [iletisim/page.jsx](file:///c:/Users/alpay/Desktop/WORKS/Web-Sites/rhapsodos-next/src/app/iletisim/page.jsx)
    *   [rezervasyon/page.jsx](file:///c:/Users/alpay/Desktop/WORKS/Web-Sites/rhapsodos-next/src/app/rezervasyon/page.jsx)
    *   [AboutPreview.jsx](file:///c:/Users/alpay/Desktop/WORKS/Web-Sites/rhapsodos-next/src/components/home/AboutPreview.jsx)
    *   [BlogPreview.jsx](file:///c:/Users/alpay/Desktop/WORKS/Web-Sites/rhapsodos-next/src/components/home/BlogPreview.jsx)
    *   [ExperiencePreview.jsx](file:///c:/Users/alpay/Desktop/WORKS/Web-Sites/rhapsodos-next/src/components/home/ExperiencePreview.jsx)
    *   [Hero.jsx](file:///c:/Users/alpay/Desktop/WORKS/Web-Sites/rhapsodos-next/src/components/home/Hero.jsx)
    *   [PressPreview.jsx](file:///c:/Users/alpay/Desktop/WORKS/Web-Sites/rhapsodos-next/src/components/home/PressPreview.jsx)
    *   [ReservationCTA.jsx](file:///c:/Users/alpay/Desktop/WORKS/Web-Sites/rhapsodos-next/src/components/home/ReservationCTA.jsx)
    *   [TestimonialsPreview.jsx](file:///c:/Users/alpay/Desktop/WORKS/Web-Sites/rhapsodos-next/src/components/home/TestimonialsPreview.jsx)
    *   [VenuePreview.jsx](file:///c:/Users/alpay/Desktop/WORKS/Web-Sites/rhapsodos-next/src/components/home/VenuePreview.jsx)
    *   [Footer.jsx](file:///c:/Users/alpay/Desktop/WORKS/Web-Sites/rhapsodos-next/src/components/layout/Footer.jsx)
*   **Çözüm**: `rounded-full filter blur-[...] bg-[color]/[opacity]` yerine doğrudan CSS `radial-gradient` kullanmak. Örneğin: `bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]`. Bu gradyanlar tarayıcı tarafından statik birer katman olarak çizilir ve sıfır performans kaybı ile çalışır.

### B. Kahraman Görsel Mozaik Parçacıkları (Hero Mosaic Visual Grid)
*   **Sorun**: [HeroMosaicVisual.jsx](file:///c:/Users/alpay/Desktop/WORKS/Web-Sites/rhapsodos-next/src/components/home/HeroMosaicVisual.jsx) bileşeni, masaüstü görünümde 18x18 (toplam 324 adet) ayrı div elemanından oluşan mozaik gridini DOM'da her an tutar ve her birine statik olarak `will-change: transform, opacity` tanımlar.
*   **Nedeni**: 324 elemanın tamamına aynı anda `will-change` verilmesi, tarayıcıyı ekran kartında (GPU) 324 ayrı kompozisyon katmanı (compositor layer) açmaya zorlar. Bu da aşırı GPU bellek tüketimine ve sayfa kaydırılırken kare hızının düşmesine (FPS drop) yol açar.
*   **Bulunduğu Dosyalar**:
    *   [HeroMosaicVisual.jsx](file:///c:/Users/alpay/Desktop/WORKS/Web-Sites/rhapsodos-next/src/components/home/HeroMosaicVisual.jsx)
*   **Çözüm**:
    1.  `will-change` tanımını tamamen kaldırmak (modern tarayıcılar `transform` ve `opacity` geçişlerini zaten donanım hızlandırmalı olarak optimize eder) veya yalnızca bileşene hover yapıldığında (animasyon başladığında) dinamik olarak eklemek.
    2.  Asimetrik animasyon gecikmesini optimize etmek.

### C. Google Harita (Google Maps) Kaydırma Yakalama Sorunu
*   **Sorun**: İletişim sayfasında yer alan Google Haritalar iframe'i tam genişlikte yer alır ve `pointer-events-auto` özelliğine sahiptir.
*   **Nedeni**: Mobil cihazlarda veya masaüstünde fare tekerleğiyle sayfayı aşağı kaydırmak isteyen kullanıcılar harita üzerine denk geldiğinde haritanın yakınlaşmasına veya harita içinde kaymaya başlar (scroll trapping). Bu durum kullanıcı deneyimini bozar ve tarayıcının kaydırma mekanizmasında anlık donma hissi yaratır.
*   **Bulunduğu Dosyalar**:
    *   [iletisim/page.jsx](file:///c:/Users/alpay/Desktop/WORKS/Web-Sites/rhapsodos-next/src/app/iletisim/page.jsx)
*   **Çözüm**: Harita iframe'ine varsayılan olarak `pointer-events-none` vermek ve haritayı aktif etmek için "Haritada Keşfet" gibi bir tıklama tetikleyicisi veya haritayı tam ekran açan temiz bir buton kullanmak. Alternatif olarak, iframe yerine statik bir görsel yerleştirip tıklandığında Google Haritalar'a yönlendirmek performansı ve deneyimi katbekat artıracaktır.

### D. Yorumlar Sayfası ve Yanıt Sistemi
*   **Sorun**: Yorumlar sayfasında her yoruma yanıt yazma alanı açıldığında ve dinamik eklemeler yapıldığında tüm yorum listesi baştan aşağı render edilmektedir.
*   **Bulunduğu Dosyalar**:
    *   [yorumlar/page.jsx](file:///c:/Users/alpay/Desktop/WORKS/Web-Sites/rhapsodos-next/src/app/yorumlar/page.jsx)
*   **Çözüm**:
    1.  Yorum elemanlarını ayrı bir `ReviewCard` alt bileşenine bölmek ve bunu `React.memo` ile sarmalamak. Böylece sadece yanıtı değişen veya formu açılan yorum kartı re-render edilir.
    2.  Ziyaretçi defteri carousel görselleri için `onError` fallback mekanizması ekleyerek dinamik eklenen resimlerin kırık görünmesini engellemek.

### E. Görsel Boyut Optimizasyonu eksikliği
*   **Sorun**: Sitede kullanılan birçok Unsplash görseli doğrudan yüksek çözünürlüklerde (en-boy sınırlandırması veya boyut filtresi olmadan) çekilmektedir.
*   **Çözüm**: Next.js `next/image` bileşenini kullanmak veya harici Unsplash URL'lerine otomatik genişlik/sıkıştırma parametreleri (`&w=800&q=80&auto=format&fit=crop`) ekleyerek veri boyutunu optimize etmek.

---

## 2. Çözüm Yol Haritası

1.  **Aşama 1**: Tüm `filter blur` özellikli elemanları `radial-gradient` sınıfları ile güncelleyerek anında 60 FPS pürüzsüz kaydırma elde etmek.
2.  **Aşama 2**: `HeroMosaicVisual.jsx` dosyasındaki `will-change` katman yükünü optimize etmek.
3.  **Aşama 3**: `yorumlar/page.jsx` altındaki yanıt verme sistemini optimize etmek ve ziyaretçi defteri resim yüklemelerini dinamik görsel hata kontrolü ile koruma altına almak.
4.  **Aşama 4**: İletişim sayfasındaki harita etkileşim mekanizmasını janksiz hale getirmek.
5.  **Aşama 5**: Next.js derlemesi alarak performans çıktısını test etmek.


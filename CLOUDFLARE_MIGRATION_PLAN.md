# Rhapsodos Mozaik · Native Cloudflare geçişi

17 Aralık 2026 · cloudflare · başlangıç 845f74c · yerel geri dönüş etiketi opennext-baseline-845f74c

React Router ve Hono sürümü yerel workerd ortamında doğrulandı. main, uzak branch'ler, müşteri R2 hesabı, MongoDB, Vercel ve DNS değiştirilmedi. Uzak hesap veya üretim denemesi yapılmadı. [Yayın kılavuzu](CLOUDFLARE_DEPLOYMENT.md) ve [yerel kurulum](README.md).

## Önce ve sonra

| Ölçüm | 845f74c | Native sürüm |
|---|---:|---:|
| Sayfa ve API katmanı | Next 16.5.3, OpenNext 1.21.1 | React Router 8.5.5, Hono 5.0.3 |
| Kilit dosyasında paket kaydı, kök hariç | 801 | 493 |
| Doğrudan uygulama / geliştirme bağımlılıkları | 6 / 10 | 6 / 16 |
| Aynı makinede tam derleme | 10,337 sn | 0,856 sn |
| Wrangler Total Upload | 3468,23 KiB | 665,71 KiB |
| Gzip | 1113,96 KiB | 206,42 KiB |
| Statik dosya sayısı | 92 | 36 |
| Geliştirme | Derleme ve önizleme | Vite HMR, ilk açılış 1,72 sn |
| Görsel senaryolar | 42 yeni referans | 42 eşleşme, 0 farklı piksel |

Node 24.24.0 ve Wrangler 4.175.0 ile aynı bilgisayarda ölçüldü. Eski komut npm run cf:build, yeni komut npm run build. Vite ilk geçişte 1,434 saniye sürdü. Tablodaki son süre yerel önbelleklerin mevcut olduğu tek bir koşuya ait. Paket boyutu yaklaşık %80,8 azaldı. Bu ölçümler üretim yanıt süresini veya CPU uygunluğunu kanıtlamaz.

## Uygulama

- [Cloudflare Vite eklentisi](https://developers.cloudflare.com/workers/vite-plugin/) 1.72.2 ve Vite 8.4.4 kullanılıyor. Eklentinin 2.1.1 sürümü yerel denemede wrangler.jsonc okumadığı için Wrangler ile doğrudan uyumlu 1.x sürümü seçildi. Yeni bir Cloudflare CLI veya ayrı platform yapılandırması yok.
- [React Router SSR](https://reactrouter.com/start/data/custom) için worker/index.jsx içinde StaticRouter, tarayıcıda BrowserRouter ve hydrateRoot çalışır. src/routes.jsx aynı sayfa listesini iki ortamla paylaşır. Vite, index.html içindeki dosya adreslerini üretir. Hono, ASSETS üzerinden şablonu alır ve başlıklarla sunucu HTML'ini yerleştirir.
- [Hono](https://hono.dev/docs/getting-started/cloudflare-workers) /api/* isteklerini mevcut Worker işleyicisine iletir. HTTP metotları, oturum çerezleri, Origin kontrolü, hız sınırı, D1 sorguları, R2 doğrulama ve moderasyon korunur. Yerel origin yalnızca localhost ve 127.0.0.1 üzerinde portu takip eder.
- Dinamik detay bağlantıları sunucuya gider. worker/content-detail.mjs yayımlanmış kaydı D1'den okur ve HTML'i temizler. Kayıp içerik 404 döner. Başlık, açıklama, canonical ve blog JSON-LD ilk HTML'dedir. Sitemap ve robots doğrudan Worker'dan gelir. Yönetim sayfalarında noindex uygulanır.
- Abhaya Libre ve Open Sans için eski sürümde kullanılan 19 WOFF2 dosyası, Unicode aralıkları, ağırlıklar ve fallback ölçüleri korundu. OFL lisansları public/fonts içindedir. Gerçek içerik görsellerinin URL'leri değişmedi. Hero hesaplaması, geçişler ve görünür Tailwind sınıfları korundu. Yorum sayfasında herhangi bir JSX öğesine bağlı olmayan eski dosya seçme yardımcıları temizlendi. R2 uçları ve yönetim galerisi yerinde duruyor.
- Next, OpenNext, eslint-config-next ve ilgili yapılandırma dosyaları kaldırıldı. npm ls next @opennextjs/cloudflare boş döndü. Lucide, Tailwind, sanitize-html ve dışa aktarma için geliştirme bağımlılığı olan MongoDB sürücüsü korundu.

## D1 ve veri koruması

0001_initial.sql 11 tablo oluşturur. 0002_visibility.sql onaylı görsel ve görünür deneyim sorgularını indeksler.

| Tablo | Sorumluluk |
|---|---|
| admins, sessions, limits | benzersiz e-posta, devre dışı taşınan hesaplar, oturum özeti ve süreli sayaçlar |
| blogs, press, experiences | benzersiz slug, yayın bayrağı, sıralı görsel dizileri ve atölyeler |
| settings | benzersiz anahtar ve karma JSON değeri |
| testimonials | yorumlar, onay, ziyaretçi defteri görselleri, parent ilişkisi ve Google yanıtları |
| media | yeni nesnelerin anahtarı, URL, MIME, boyut, tarih ve anonim yükleyici |
| visits, daily | ham ziyaret ve UTC+3 gün/sayfa toplamları |

JSON belgelerinde alanlar korunur. Sorgulanan alanlar üretilmiş sütun ve indeksler kullanır. ObjectId metin, Date ISO biçiminde taşınır. Görsel dizileri ve URL'ler yeniden yazılmaz. Yorum yanıtı kimliği yoksa üst kimlik ve dizin kullanılır. Özgün sıra replyIndex ile saklanır. Kaynakta özel BSON türleri, model dışı koleksiyonlar, yinelenmiş kimlikler veya eksik yayın bayrakları varsa gerçek veri provasında inceleyin. Tanınmayan koleksiyonlarda export durur. Eksik blog ve basın yayın bayrağı taslak kabul edilir. Admin parola özetleri taşınmaz.

## Doğrulanan davranışlar

| Kontrol | Sonuç |
|---|---|
| Derleme, lint, bağımlılıklar | Vite build ve Wrangler dry-run geçti. ESLint sıfır hata ve uyarı, npm audit sıfır bilinen açık |
| Geliştirme | Çalışan sayfada geçici CSS özelliği eklendi ve kaldırıldı. Sayfa içi kontrol değeri korunarak HMR doğrulandı. .dev.vars ve private-data/test.json istekleri 403 döndü |
| D1 | Var olan yerel veritabanında bekleyen migration yoktu. Ayrı yerel cache provasında iki migration sıfırdan uygulandı. Mevcut veritabanı sıfırlanmadı |
| Aktarım | Sekiz sentetik koleksiyon, iki import, sayım, tarih, yanıt ilişkileri, çakışma ve bozulma kontrolleri geçti |
| API | İçerik CRUD, taslak gizleme, ayarlar, gerçek yerel istatistikler, yetkisiz erişim, CSRF, login/logout, oturum iptali ve moderasyon geçti |
| R2 | Yerel yükleme, byte karşılaştırması, listeleme, geçersiz biçim ve dış host engeli, onay öncesi fotoğraf gizleme doğrulandı |
| Panel | Login, dashboard, blog arama ve yayın filtresi, blog/basın/etkinlik oluşturma, düzenleme ve silme, galeri seçimi, mobil formdan yorum, onay/ret/silme, defter fotoğrafı ve çıkış geçti |
| SSR | Sekiz public rota ve iki yönetim URL'si, dinamik detay başlığı ve h1, canonical, OG, JSON-LD, sitemap, robots ve 404 kontrolleri geçti |
| Rezervasyon | WhatsApp adresi ve metin parametresi üretildi. Dışarı mesaj gönderilmedi |
| Önbellek | Ayrı yerel workerd üzerinde ikinci ana sayfa ve blog API isteği HIT oldu. Admin HTML private/no-store, korunan API 401 ve no-store döndü |

## Görsel regresyon

İlk olarak 845f74c yeniden derlendi ve 42 ekran alındı. Bunlar da önceki tests/baseline ile eşleşti. Son koşu yeni alınan visual/opennext-845f74c referanslarını visual/after ile karşılaştırdı. PNG karşılaştırması Pixelmatch threshold 0 ve includeAA true ile yapıldı. [Piksel raporu](tests/visual-results.json) aynı kaldı.

- 1440×900, 820×1180 ve 390×844 boyutlarında ana sayfa, hakkında, deneyim, blog, basın, iletişim, rezervasyon, yorumlar, yönetim girişi ve beş yönetim görünümü kontrol edildi. İki detay sayfasının 6 ek görüntüsü ayrı tutulur.
- 42 ekran aynı Chromium headless shell 1148, Türkçe, İstanbul saati, denetimli API yanıtları, harici istekler engellenmiş, animasyon ve geçişler durdurulmuş olarak karşılaştırıldı. Eski içerik testleri git geçmişinde 70914c7 kaydını kullanır. Sığ klonda ilgili kaydı getirin. Başka işletim sistemi veya tarayıcı farklı rasterizasyon üretebilir.
- Ayrı testte hareketler açıktı. 324 karonun farklı gecikmeleri, 450 ms geçişleri, kısmi ve tam birleşme, fare çıkışında dağılma, azaltılmış hareket, menü hover rengi, mobil menü ve carousel çift yönlü gezinme doğrulandı. İki yerel font ailesi, hero JPEG ve iki gerçek Unsplash görseli tarayıcıda yüklendi. Müşteri bucket'ı, harita içeriği, Google Places ve gerçek müşteri verisi kontrol edilmedi. Tüm animasyon karelerinin birebir karşılaştırması yapılmadı.

## Free plan ve yayın sınırları

[Workers limitleri](https://developers.cloudflare.com/workers/platform/limits/) günlük 100.000 istek, HTTP isteği başına 10 ms CPU ve 64 MiB sıkıştırılmamış Worker sınırı bildiriyor. Paket boyutu bu sınır içinde. Hızlı yerel yanıt, soğuk SSR veya büyük belge işlemlerinin canlı CPU süresini göstermez. Canlı testte CPU dağılımını, hata oranını ve trafik artışını ölçün.

Hash'li statik dosyalar ve fontlar bir yıl önbelleğe alınır. Genel statik sayfa HTML'i derlemeye özel anahtarla 300 saniye saklanır. Yönetim ve dinamik detaylar bu önbelleğe girmez. Genel API 20 saniye, Google yanıtları 300 saniye saklanabilir. Moderasyon güncellemelerinde bu gecikmeyi hesaba katın.

[D1 Free](https://developers.cloudflare.com/d1/platform/pricing/) günlük 5 milyon okunan ve 100.000 yazılan satır, toplam 5 GB depolama sunar. Sayaçlar, indeksler ve günlük özetler aynı ziyarette ek yazımlar tüketir. Büyük veriyle liste sorgularını ve ziyaret saklama süresini ölçün. [R2 kotası](https://developers.cloudflare.com/r2/pricing/) müşterinin mevcut hesap kullanımına bağlıdır. Ücretli özellik etkinleştirilmedi.

Gerçek dağıtım için hesap kimliği, Worker adı, alan adı, D1 adı ve ID'si, mevcut R2 adı ve genel origin, AUTH_SECRET ve ilk admin gerekir. Google entegrasyonu için isteğe bağlı Places anahtarı ve Place ID kullanılır. [Yayın kılavuzu](CLOUDFLARE_DEPLOYMENT.md) geri dönüşü de kapsar. Bu çalışma sırasında uzak dağıtım, push veya DNS işlemi yapılmadı.

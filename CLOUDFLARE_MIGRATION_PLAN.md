# Rhapsodos Next · Cloudflare geçiş raporu

17 Aralık 2026 · Başlangıç `70914c7` · Dal `cloudflare`

Yerel dönüşüm ve kabul testleri tamamlandı. Uzaktaki müşteri hesabı, MongoDB, R2, DNS ve Vercel üzerinde işlem yapılmadı. Gerçek kayıt sayıları, kaynak adları ve müşteri hesabının kalan kotası bilinmiyor. Canlıya çıkış için [yayın kılavuzunu](CLOUDFLARE_DEPLOYMENT.md) izleyin.

## Mimari karar

Başlangıçta Next 16.2.6, React 19.2.4, Mongoose, MongoDB, S3 istemcisi, bcryptjs ve JWT vardı. API'nin bazı yolları veritabanı olmadan bellek içi örnek veri döndürüyordu. Yönetim oturumu localStorage kullandığından erişim kontrolleri yeterli değildi. Blog detay klasörü gerçek dinamik segment yerine yüzde kodlu sabit bir URL üretiyordu.

[Cloudflare Next.js rehberi](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/) Vinext'i beta olarak tanımlıyor. Mevcut JSX, App Router, next/font, metadata ve SSR davranışını korumak için [OpenNext](https://opennext.js.org/cloudflare/get-started) seçildi. Vinext üzerinde ikinci bir uygulama veya performans kıyaslaması yapılmadı. OpenNext 1.21.1 kurulumundaki Next 16 eş bağımlılığı en az 16.5.2 gerektiriyor. Kilitte Next 16.5.3 ve React 19.3.1 var. Yerel çalışma zamanı Node 22.23.5, Wrangler 4.175.0 ve workerd.

- Worker /api isteklerini doğrudan işliyor. Sayfalar OpenNext üzerinden sunuluyor. Static Assets dosyaları ASSETS binding'i kullanıyor. Medya bucket'ı ISR önbelleği olarak kullanılmıyor.
- Doğrudan mongoose, @aws-sdk/client-s3, bcryptjs, jsonwebtoken ve sharp bağımlılıkları kaldırıldı. Adaptörün geçişli derleme bağımlılıkları kalabilir. Uygulamanın Worker kodunda MongoDB veya S3 istemcisi bulunmuyor.
- @opennextjs/cloudflare ve sanitize-html eklendi. Geliştirme araçları Wrangler, MongoDB dışa aktarma sürücüsü, Playwright, PNGJS, Pixelmatch ve Prettier. Terser sürümü derleme aracında güvenlik düzeltmesi için 5.51.4'e sabitlendi.

## Dosya ve API envanteri

| Konum | Uygulanan değişiklik |
|---|---|
| worker/index.mjs, wrangler.jsonc, open-next.config.ts, public/_headers | Worker giriş noktası, yerel binding'ler, statik dosya önbelleği |
| worker/api.mjs, worker/content.mjs | public blogs, experiences, press, testimonials, admin CRUD ve settings. D1 parametreleri ve sabit tablo listesi |
| worker/security.mjs, src/lib/password.mjs | auth POST, GET, DELETE, hız sınırı ve sunucu oturumu |
| worker/media.mjs | admin upload GET/POST, public review-image POST ve kontrollü media GET |
| worker/stats.mjs | visits POST, admin/visits/summary GET ve google-reviews GET |
| src/app/admin, src/components/admin | çerezle giriş ve çıkış, onay/red, yükleme ve galeri, bekleyen yorum sayısı |
| src/app/yorumlar, src/app/rezervasyon | D1 yorumu, onay bekleyen yanıtlar, API'den gelen deneyimler ve Google puanı |
| src/app/blog/[slug], src/app/deneyim/[id], src/lib/content.js | D1 detayları, SSR, bulunamayan içerik için 404, HTML temizleme ve blog JSON-LD |
| src/app/layout.js, robots.js, sitemap.js, admin/layout.jsx | canonical, yayınlanmış dinamik URL'ler, admin noindex |
| scripts/admin.mjs, transfer.mjs, release.mjs | çevrimdışı admin üretimi, veri hazırlama, denetimli yayın |
| tests/ | yerel API, tarayıcı, veri aktarımı, referans görüntüleri ve piksel raporu |

Eski src/app/api ve src/models uygulamaları, bellek içi depolar, kullanılmayan örnek önizlemeler, seed ve HTTP import kaldırıldı. Eski sistemden aktarma artık erişim kontrollü komut satırında yapılır. Dosya listesinin tamamı için `git diff --name-status 70914c7 HEAD` çalıştırılabilir.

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

## Güvenlik ve görünür farklar

- Tarayıcı ve çevrimdışı yönetici aracı PBKDF2-SHA256 ile 600.000 tur uygular. Worker gizli anahtar ve kullanıcıya ait rastgele tuzla HMAC doğrular. Gönderilen proof parola eşdeğeridir. Yalnızca HTTPS kullanın, istek gövdesini loglamayın. Oturumun yalnızca özeti saklanır. Sekiz saatlik HttpOnly, SameSite=Strict çerezine HTTPS üzerinde Secure eklenir.
- Yazmalarda Origin eşleşmesi, admin uçlarında oturum denetimi ve anonim sayaçlar kullanılır. 10 dakikada giriş 8, yorum 8, yorum görseli 5, admin yükleme 80, ziyaret 120 istekle sınırlıdır. Paylaşılan IP'lerde yanlış pozitifleri gözlemleyin.
- JPEG, PNG ve WebP için 5 MiB sınırı, bildirilen biçim, imza ve yapı kontrolleri uygulanır. Tam piksel çözümleme veya zararlı yazılım taraması yapılmaz. Dış kaynaklar kesin HTTPS host listesi ile kısıtlıdır, yönlendirmeler izlenmez. Bekleyen görsellerde doğrudan nesne anahtarı kullanıcıya verilmez. Mevcut bucket'ın erişim kuralları uzaktan doğrulanmadı.
- Ziyaretçi yorum ve yanıtları pending başlar. Yönetimde daha önce yalnızca silme düğmesi görüldüğü için onay ve ret düğmeleri eklendi. Başarı mesajı onay sırasını belirtir. Sabit Google puanı ve örnek içerik kaldırıldı. Kaynak yoksa ilgili bölümler boş kalabilir. Bunlar statik karşılaştırmadaki eş içerik koşulundan farklıdır.
- Tailwind renkleri, düzen, animasyon süreleri ve mozaik hesabı değiştirilmedi. JSX karakter kaçışları, koşullu hook sırası ve bazı efektlerin başlama sırası lint için düzeltildi.

## Test bulguları

| Kontrol | Sonuç |
|---|---|
| Next webpack ve OpenNext | Başarılı. Dinamik blog ve deneyim yolları üretildi |
| Wrangler dry-run | 92 statik dosya, 3468,23 KiB paket, gzip 1113,94 KiB |
| ESLint | 0 hata, 23 uyarı. Görsel etiketleri, bir hook bağımlılık listesi ve yönlendirme uyarısı kaldı |
| npm audit | Son tam bağımlılık taramasında 0 bilinen açık |
| Yerel D1 ve workerd | İki migration başarılı. Blog, deneyim, basın, ayarlar, taslak görünürlüğü, SSR, sitemap ve ziyaret toplamları geçti |
| Güvenlik | Hatalı giriş, yetkisiz uçlar, CSRF, geçersiz dosya, yasak URL, gizli taslak, HTML temizleme ve oturum iptali geçti. Tekrarlı girişte 429 görüldü |
| Yerel R2 | Yükleme, byte karşılaştırması, listeleme, onaysız görsel erişim engeli ve onay sonrası okuma geçti |
| Yönetim | Playwright ile giriş, dashboard, üç içerik türünde oluşturma/düzenleme/silme, galeri, yorum onay/red/silme, görsel defter ve çıkış geçti |
| Aktarım | Sekiz sentetik koleksiyon, iki import, yedi hedefte eşleşen sayılar, sıfır kopuk ilişki, doğru günlük toplam. SQLite çakışma ve bozulma testleri geçti |
| Google ve WhatsApp | Anahtarsız boş sonuç ve WhatsApp bağlantı üretimi doğrulandı. Canlı Google sorgusu, harici indirme ve mesaj gönderimi yapılmadı |

### Görsel karşılaştırma

İlk 42 ekran dönüşümden önce alındı. Zamanlama ve sabit içerik farklılıklarını ayırmak için başlangıç commit'inin arşivinden ayrıca temiz derleme yapıldı. Son karşılaştırma her iki tarafta aynı Chromium headless shell 1148, İstanbul saati, Türkçe, sabit veri, harici istekler kapalı, animasyon/geçişler durdurulmuş, GPU ve LCD metin yumuşatma kapalı olarak tekrarlandı. Tarayıcı testinde kullanıcının bucket'ına erişilmedi.

1440×900, 820×1180 ve 390×844 boyutlarında sekiz public rota, admin giriş ve beş yönetim görünümü test edildi. **42/42 eşleşti, farklı piksel sayısı sıfır.** Pixelmatch eşik değeri sıfır, kenar yumuşatma dahil. Referanslar tests/baseline, sonuçlar [tests/visual-results.json](tests/visual-results.json) altında. Son görüntüler yerel visual/after dizininde. Gerçek D1 ile iki detay sayfası ayrıca üç boyutta doğrulandı. Başlangıçta blog yolu hatalı olduğu için bunlar eşleştirilen 42 görüntüye dahil değildir. Canlı içerik, harici görseller, dolu moderasyon paneli ve hareketli animasyonun kareleri için birebir eşlik iddiası yoktur.

```sh
node tests/capture.cjs after http://127.0.0.1:8787
node tests/compare.mjs
```

Test verisi başlangıç commit'inden okunur. Sığ klonda ilgili commit bulunmalıdır. Başlangıç sunucusunu tekrar çalıştırırsanız 3472 portunu kullanın ve capture komutuna before ile bu origin'i verin. Başka işletim sistemi veya tarayıcıda yeniden iki taraflı referans alın.

## Ücretsiz plan ve kalan risk

[Workers limitleri](https://developers.cloudflare.com/workers/platform/limits/) günlük 100.000 istek, HTTP isteği başına 10 ms CPU ve 64 MiB sıkıştırılmamış paket sınırı bildiriyor. Paket bu sınıra uyuyor. Yerel yanıt süresi, Cloudflare CPU ölçümü değildir. Özellikle soğuk SSR, büyük bloglarda HTML temizleme, büyük medya ve uzun listeler canlı testte ölçülmelidir.

[D1 fiyatlandırması](https://developers.cloudflare.com/d1/platform/pricing/) Free için günlük 5 milyon okunan satır, 100.000 yazılan satır ve toplam 5 GB depolama gösteriyor. Ziyaret başına sayaç, günlük toplam ve indeksler ek yazım tüketir. Kullanıcı sayısı bu kotalarla birebir eşdeğer değildir. Statik hash'li dosyalar bir yıl değişmez önbellek alır. Üretimde genel API için 20 saniye, Google için 300 saniye bölgesel cache uygulanır. Moderasyon değişikliği bu sürede gecikebilir. Admin verisi önbelleğe girmez. Trafik artarsa uzun listelerde sayfalama, ziyaret saklama süresi ve yetim yüklemelerin kontrollü yönetimi değerlendirilmelidir. Otomatik medya silme yoktur.

[R2 maliyeti](https://developers.cloudflare.com/r2/pricing/) mevcut hesap kullanımına bağlıdır. Ücretsiz kalma garantisi verilmez. Ücretli Cloudflare bileşeni zorunlu tutulmadı. Canlı hesap yetkileri, kaynaklar, kota, içerik doğruluğu, özel alan adı, gerçek Google erişimi, müşterinin R2 origin'i ve canlı CPU ölçümleri yayın öncesi bekliyor.

## Git

- 182d9d5 — Görsel yakalama ve ilk şema
- 5dee75a — Worker, API, SSR, R2, oturum ve moderasyon
- ef2dbcd — Güvenli aktarım, yayın kontrolleri ve medya
- 1d63351 — API ve tarayıcı testleri, referans ekranları

Belgeler ayrı commit ile kaydedilir. main başlangıç noktasında bırakıldı. Uzak depoya gönderim veya birleştirme yapılmadı.

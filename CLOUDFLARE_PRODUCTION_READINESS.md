# Rhapsodos Cloudflare yayın hazırlığı

17 Aralık 2026 · `cloudflare` · Referans commit `9ba97e1`

## Değişiklikler

- PageTracker yalnız HTTP başarılı ve yanıt gövdesinde `success: true` olduğunda oturumu işaretler. Ağ hatası, zaman aşımı, geçici sunucu hatası veya başarıyı doğrulamayan 2xx yanıtı için aynı kimlikle 1 ve 3 saniye sonra en fazla iki ek deneme yapar. Kalıcı istemci hatası veya hız sınırı denemeleri durdurur. D1 benzersiz anahtarı eşzamanlı tekrarların sadece birini sayar.
- Yeni ziyaretçi fotoğrafları `REVIEW_MEDIA` özel bucket'ına yazılır. Onaylı yorum veya aktif admin oturumu görsel erişimine izin verir. Görsel reddedilince genel Worker adresi yeniden 404 verir. Yerel R2 kontrolü örnek dosyayı özel bucket'ta ve aynı nesne anahtarının genel bucket'ta bulunmadığını doğruladı.
- Deneyim kartı ve detayından rezervasyona seçilen atölyenin kimliği aktarılır. Worker yalnız yayındaki atölyenin adını çözer. SSR detayı, rezervasyon butonu ve yüzen WhatsApp bağlantısı aynı mesajı kullanır. Doğrudan rezervasyon ziyaretinde genel mesaj kullanılabilir.
- GitHub Actions push ve pull request'te Node 24, `npm ci`, lint, build, yerel D1/R2, aktarım, geri yükleme ve tarayıcı testlerini çalıştırır. İş akışının müşteri secret'larına veya Cloudflare hesabına ihtiyacı yoktur.
- Aktarım doğrulaması boş hedef tablolarını da kontrol eder ve ziyaret gruplarını İstanbul günü ile rota bazında karşılaştırır. Ayrı yerel D1 hedefinde Wrangler SQL export ve restore provası başarılıdır. [Yayın, temizlik ve rollback kılavuzu](CLOUDFLARE_DEPLOYMENT.md)

## D1 maliyeti

Önceki özet `daily` tablosunu iki kez baştan sona tarıyordu. Yeni sorgu son 7 gün grafiğini gün indeksinin aralığından okur ve tüm zamanların toplamını, son 30 günü ve en çok ziyaret edilen rotaları kalan tek taramada toplar. Son 10 ziyaret için `visit_time` indeksi kullanılır. İlk ölçüm noktasında yerel `EXPLAIN QUERY PLAN` bu iki indeks kullanımını doğruladı.

Kullanılmayan `visit_path` indeksi kaldırıldı. Her kabul edilen ziyaret için bir ikincil indeks yazımı azalır. Benzersizlik için ilk isteğe bir indeks araması eklenir. Önceden kabul edilmiş tekrarlar hız sınacı, ziyaret ve günlük sayaç yazımı yapmadan döner. Yeni istekler mevcut D1 hız sınacından geçer. Üretim trafik hacmi ve faturalandırılan satırlar henüz ölçülmedi. [Cloudflare D1 Free kotaları ve satır maliyeti](https://developers.cloudflare.com/d1/platform/pricing/)

## Yerel sonuçlar

Node 24.22.0 ve kilitli Playwright 1.66.0 ile `npm ci`, lint, build, D1 migration, sekiz koleksiyonluk aktarım testi ve bağımsız yedek geri yükleme provası geçti. Yerel Worker API ve tarayıcı testlerinde oturum, CSRF, admin CRUD, görünürlük, moderasyon, R2 izolasyonu, ziyaret tekrarı, SSR, SEO, mozaik etkileşimi ve atölye adına göre WhatsApp mesajı doğrulandı.

Arşivdeki 42 PNG'nin ölçüleri yerel çekimlerle eşleşti. Arşiv piksel verisi, referans commit'in bu Windows/Chromium ortamında yeniden alınan çekimleriyle de eşleşmedi. Bu nedenle aynı 42 senaryo `9ba97e1` ve yeni derleme üzerinde aynı tarayıcı, işletim sistemi ve origin ile karşılaştırıldı. Son koşuda **42 ekran piksel düzeyinde eşleşti**. İlk karşılaştırmalarda mobil rezervasyon kartının kenarında görülen 36 piksellik fark son karşılaştırmada çıkmadı. Piksel eşiği ve arşiv PNG'leri aynı kaldı.

## Kalan yayın koşulları

- Özel bucket'ın `r2.dev` ve özel alan adı erişimi kapalı olmalıdır. Eski bir ziyaretçi fotoğrafı hâlihazırda genel bucket üzerinden açık ise yeni Worker o doğrudan adresi gizleyemez. Eski nesnelerin durumu bu çalışmada doğrulanmadı.
- Geçici ve reddedilmiş fotoğraflar için kılavuzda aday çıkarma, referans kontrolü, yedek ve geri alınabilir inceleme adımları bulunur. Silme işletim kararıdır.
- Uzak Worker CPU ve D1 sayaçları, gerçek bucket erişim politikası ve GitHub'da çalışan ilk iş akışı yerel testlerle ölçülemez. Özel fotoğraf alanını önceki Worker sürümüyle geri dönüş sırasında erişime açmamak için kılavuzdaki yazma dondurma ve uzlaştırma adımlarını uygulayın.

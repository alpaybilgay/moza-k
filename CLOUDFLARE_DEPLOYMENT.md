# Cloudflare yayın kılavuzu

17 Aralık 2026 · `alpaybilgay/moza-k` · `cloudflare`

Şu ana kadar yalnızca yerel kaynaklar kullanıldı. Aşağıdaki uzak komutlar ileride müşteri onayıyla uygulanacak işletim adımlarıdır. Uzak komutlara başlamadan [yerel doğrulamayı](README.md) tamamlayın. Üretim için erişim kontrollü temiz bir çalışma dizini kullanın. Yerel test hesaplarını, .dev.vars dosyasını ve .wrangler durumunu taşımayın.

## Yerel prova

`npm run dev` 5173 portunda geliştirme sunucusunu açar. `npm run build` ardından `npm run preview` 4173 portunda yerel workerd önizlemesini açar. `npm run dry-run` açıkça dist/rhapsodos_local/wrangler.json dosyasını kullanır. Bu işlemler için Cloudflare girişi gerekmez. Proje kökündeki wrangler.jsonc dosyası mevcut yerel D1 kimliğini ve R2 adını korur. Derlenmiş dizinden ayrı bir wrangler dev komutu çalıştırırsanız yerel depolama yolu değişebilir. Var olan veritabanını sıfırlamayın.

## 1. Hesap ve yapılandırma

Node 24 LTS ve kilitli bağımlılıklarla çalışın. React Router sayfaları Worker içinde SSR ile oluşturulur. Hono aynı Worker içinde API isteklerini işler. Cloudflare hesabının, mevcut bucket sahibinin ve alan adının eşleştiğini doğrulayın. Wrangler'da farklı bir müşterinin oturumunu kullanmayın.

```sh
git branch --show-current
git status --short
nvm install
nvm use
npm ci
npx wrangler login
npx wrangler whoami
cp .env.production.example .env.release
```

.env.release içine yalnızca hassas olmayan ayarları girin. CLOUDFLARE_ACCOUNT_ID müşterinin hesap kimliğidir. WORKER_NAME bu uygulamaya ayrılmış olmalıdır. SITE_URL protokol dahil tek tam origin olmalı ve sonunda eğik çizgi bulunmamalı. İlk deneme için gerçek workers.dev adresini kullanın. MEDIA_URL mevcut R2 genel origin değeridir. R2_BUCKET_NAME müşterinin halen kullandığı bucket adıdır. R2_REVIEW_BUCKET_NAME yalnız ziyaretçi fotoğraflarına ayrılan ayrı ve özel bucket adıdır. Bu bucket'ta r2.dev ve özel alan adı üzerinden genel erişimin kapalı olduğunu yayın öncesinde doğrulayın. IMAGE_HOSTS, güvenilen HTTPS görsel hostlarının virgülle ayrılmış tam adlarıdır. GOOGLE_PLACE_ID isteğe bağlıdır.

## 2. D1

Önce müşteri hesabında bu site için ayrılmış bir D1 olup olmadığını doğrulayın. Yoksa yalnızca onaylı yayın aşamasında oluşturun. Mevcut bir veritabanında işlemden önce D1 dışa aktarımı ve geri dönüş noktası alın.

```sh
npx wrangler d1 list
npx wrangler d1 create <onaylanan-veritabani-adi>
```

D1_DATABASE_ID ve D1_DATABASE_NAME alanlarını gerçek sonuçla doldurun. Aşağıdaki komut takip edilmeyen wrangler.production.jsonc dosyasını üretir. Hesap, D1, Worker, SITE_URL ve MEDIA_URL değerlerini gözden geçirin. Bağlantılar DB, MEDIA, REVIEW_MEDIA ve ASSETS adlarını kullanır. Vite statik dosya dizinini derleme sırasında belirler.

```sh
node --env-file=.env.release scripts/release.mjs configure
npx wrangler d1 migrations list DB --remote --config wrangler.production.jsonc
npx wrangler d1 migrations apply DB --remote --config wrangler.production.jsonc
```

Yerel wrangler.jsonc içindeki local-only ve rhapsodos-local değerleri gerçek kaynak değildir. Düz wrangler deploy kullanmayın. Yayın betiği otomatik kaynak oluşturmayı kapatır.

## 3. MongoDB aktarımı

Yazma trafiğini durdurduğunuz bir bakım aralığı veya tutarlı bir salt okunur kopya kullanın. Önce bağımsız MongoDB yedeği alın. Betik tek başına anlık görüntü garantisi vermez. Veritabanı adını içeren MONGODB_URI değerini gizli ortam değişkeni olarak yalnızca dışa aktarma işlemine verin. URI'yi terminal geçmişine, Git'e veya Worker'a eklemeyin.

```sh
node scripts/transfer.mjs export ilk-kopya
unset MONGODB_URI
node scripts/transfer.mjs prepare ilk-kopya
```

private-data/ilk-kopya altında NDJSON, SHA-256 ve sayım manifesti, import.sql ve verify.sql oluşur. Bu klasör kişisel veri içerir. Şifreli ve erişimi sınırlı bir yerde saklayın. Yeni export için yeni klasör adı gerekir. Tanınmayan koleksiyon, tekrarlı kimlik, tutarsız onay bilgisi, bozuk özet veya 99.000 baytı aşan SQL komutunda aktarımı durdurun. Hatanın nedenini çözmeden eski SQL dosyasını kullanmayın.

Önce ayrı ve boş bir yerel D1 üzerinde prova yapın. Büyük dosyalarda D1 içe aktarma sınırlarını kontrol edin. Gerekirse SQL ifadelerini bozmadan dosya bazında bölün.

```sh
npx wrangler d1 migrations apply DB --local --persist-to .wrangler/rehearsal
npx wrangler d1 execute DB --local --persist-to .wrangler/rehearsal --file private-data/ilk-kopya/import.sql
npx wrangler d1 execute DB --local --persist-to .wrangler/rehearsal --file private-data/ilk-kopya/verify.sql
```

Doğrulanmış dosyaları ancak hedef hesap ve yedek teyidinden sonra kullanın.

```sh
npx wrangler d1 execute DB --remote --config wrangler.production.jsonc --file private-data/ilk-kopya/import.sql
npx wrangler d1 execute DB --remote --config wrangler.production.jsonc --file private-data/ilk-kopya/verify.sql
```

Tüm matches ve visit_totals_match sonuçları 1 olmalı. orphan_replies, orphan_sessions ve visit_groups_mismatched değerleri 0 olmalı. Ziyaret grupları İstanbul gün sınırı ve rota bazında doğrulanır. Doğrulama yeni bir hedef ve ilk admin eklenmeden önceki sayıları esas alır. Eski atölyeler deneyimlere, iç içe yanıtlar ayrı yorum satırlarına dahil edilir. İlk ve son kayıtları, Türkçe karakterleri, tarihleri, slug ve görsel adreslerini kaynakla örnekleyin. Aynı veri yeniden yüklenebilir. Aynı kimlikte farklı veri bulunursa işlem durur. Kısmi başarısızlıkta doğrulayın ve aynı dosyayı yeniden çalıştırın. Eski parolalar ve oturumlar taşınmaz.

## 4. Secrets ve ilk admin

En az 32 rastgele bayttan üretilmiş AUTH_SECRET değerini bir parola yöneticisinde oluşturun. Wrangler gizli giriş ekranını kullanın. İlk secret komutu Worker kaydı oluşturabilir. Google yorumları istenirse yalnızca Places erişimi kısıtlanmış anahtarı ekleyin ve Google tarafındaki maliyetleri ayrıca kontrol edin.

```sh
npx wrangler secret put AUTH_SECRET --config wrangler.production.jsonc
npx wrangler secret put GOOGLE_PLACES_API_KEY --config wrangler.production.jsonc
```

İkinci satır isteğe bağlıdır. Aynı AUTH_SECRET ile ADMIN_EMAIL ve en az 16 karakterlik benzersiz ADMIN_PASSWORD değerlerini yalnızca yerel admin üretim sürecine güvenli biçimde sağlayın. Kabuk komutuna düz metin parola yazmayın.

```sh
node scripts/admin.mjs
unset AUTH_SECRET ADMIN_EMAIL ADMIN_PASSWORD
npx wrangler d1 execute DB --remote --config wrangler.production.jsonc --file private-data/admin.sql
```

Betik aynı e-postada mevcut kimliği korur, doğrulayıcıyı yeniler ve eski oturumları iptal eder. Dosyayı işlem sonrası güvenli biçimde kaldırın. Secret değişirse admin doğrulayıcılarını tekrar üretin. Test hesabı SQL'ini asla kullanmayın.

## 5. Deneme ve alan adı

```sh
node --env-file=.env.release scripts/release.mjs dry-run
```

Gerçek dağıtım öncesi CONFIRM_WORKER ortam değişkenini incelenen WORKER_NAME ile aynı değere ayarlayın. Sadece yetkili yayın anında aşağıdaki komutu çalıştırın.

```sh
npm run deploy
```

npm run deploy .env.release dosyasını okur. scripts/release.mjs gerçek yapılandırmayı Vite eklentisine WORKER_CONFIG ile aktarır. Derlenmiş dist/<worker_adı>/wrangler.json içindeki Worker, origin, DB ve MEDIA değerlerini doğrular. Sonra aynı yapılandırmayla dry-run, secret adı ve CONFIRM_WORKER kontrolleri yapar. Kontroller geçerse otomatik kaynak oluşturmayı kapatarak yayınlar. Ham kaynak kodu veya dist klasörünü elle yüklemeyin. Yerel .dev.vars, Vite tarafından yerel Worker çıktı klasörüne kopyalanabilir. Yalnızca müşteriye ayrılmış temiz yayın dizininden çalışın. workers.dev adresinde gerçek müşteri verisini izinsiz açmayın. Erişimi sınırlandırın. R2'ye test dosyası göndermeyin. İlave test için yerel binding kullanın. Soğuk ve sıcak isteklerde CPU, hata oranı, D1 satır tüketimi, önbellek, R2 adresleri, sitemap ve admin oturumunu gözden geçirin.

Alan adı değişikliğinden önce DNS kayıtlarını, geçerli Vercel sürümünü ve D1 geri dönüş noktasını kaydedin. SITE_URL değerini nihai HTTPS origin ile güncelleyin, tekrar derleyip yayınlayın. Cloudflare Workers & Pages altında ilgili Worker'ın Domains & Routes bölümünden yalnızca onaylanan alan adını bağlayın. DNS ve TLS doğrulaması tamamlanınca canonical, robots, giriş, çerez, yönlendirme ve görsel adreslerini kontrol edin. Önceki dağıtımı koruyun.

## 6. Geri dönüş

Yazmaları geçici durdurun ve geçişten sonra D1'e gelen yeni kayıtları ayrı yedekleyin. Kod hatasında Wrangler sürüm geçmişinden bilinen sağlam Worker sürümüne dönün. İlk geçişte önceki Worker yoksa alan adı rotasını kaldırıp kaydettiğiniz önceki DNS ve Vercel yönlendirmesini geri kurun. Worker geri dönüşü D1 ve R2 içeriğini geri almaz. D1 için gerekirse yedeği ayrı bir hedefte doğrulayın, yeni kayıtları uzlaştırıp bağlantıyı değiştirin. Eski MongoDB'ye dönmeden önce yeni yazımları uzlaştırın. R2 dosyalarını silmeyin, yeniden adlandırmayın veya topluca kopyalamayın. Giriş, içerik ve rezervasyon kontrolleri bitmeden yazma trafiğini açmayın.

Migration 0003 öncesinde doğru D1 için Time Travel bookmark'ını alın ve SQL export'u hedef kimliği, Worker sürümü, migration listesi ve SHA-256 ile şifreli saklayın. İlk restore provasını ayrı ve boş bir hedefte yapın. Tam SQL yedeği şemayı içerir, bu nedenle boş restore hedefine önce migration uygulamayın. Tablo sayımları, referanslar, ziyaret toplamları ve tetikleyicinin yeni ziyareti sayması doğrulanmalıdır. `npm run test:backup` bu akışı iki ayrı yerel D1 üzerinde çalıştırır. Time Travel uzak D1'i yerinde değiştirir ve R2 yedeği değildir. [D1 Time Travel ve yedekleme](https://developers.cloudflare.com/d1/reference/time-travel/)

0003 öncesi Worker, yeni `media.storage` sütunuyla eski konumsal insert'i kullanır ve ziyaretçi fotoğraflarını genel bucket'a yazar. Bu sürüme geri dönmek gerekirse ziyaretçi yüklemeleri ve moderasyon yazmaları kapalı kalmalıdır. Yeni özel fotoğraflar varsa D1 export ve özel bucket nesnelerini birlikte koruyun. Uyumlu sürüme geçmeden veya yazmaları açmadan önce bu kayıtları uzlaştırın.

## 7. Ziyaretçi fotoğrafları ve temizlik

Yeni ziyaretçi fotoğrafları onaydan sonra da REVIEW_MEDIA içinde kalır. Worker görseli yalnız aktif admin oturumuyla veya D1'de onaylı bir yorum referansı olduğunda sunar. Yanıtlar cache dışıdır. Eski `legacy` kayıtlar mevcut bucket'ta kalır. Eski bir dosya zaten genel R2 adresinden erişilebiliyorsa Worker bunu geriye dönük olarak kapatamaz. Yayın öncesi eski `legacy` ziyaretçi dosyaları için ayrı bir envanter ve gizlilik kararı gerekir. [R2 genel erişim ayarları](https://developers.cloudflare.com/r2/buckets/public-buckets/)

Önerilen temizlik düzeni haftalık salt-okunur aday raporudur. Yaşı 14 günü aşan referanssız özel yüklemeleri ve son moderasyon değişikliği en az 30 gün önce yapılmış, yalnız reddedilmiş yorumların referans verdiği özel yüklemeleri aday sayın. Pending veya approved bir referansı bulunan anahtarları, durumu belirsiz kayıtları ve `legacy` satırlarını hariç tutun. R2'ye yazılıp D1'e kaydedilememiş nesneleri özel bucket listesiyle karşılaştırın ve en az 14 gün bekletin. Listede yalnız özel bucket, tam anahtar ve beklenen ETag yer almalıdır.

Silme penceresinde yorum yükleme ve moderasyon yazmalarını durdurun. Yedek ve aday listesini doğrulayın, D1 referanslarını ve ETag'i tekrar kontrol edin, sonra yalnız listelenen özel anahtarları küçük gruplar hâlinde silin. Nesne yokluğu doğrulanınca ilgili media satırını kaldırın ve yorum kaydını koruyun. Kısmi hatada aynı anahtar listesini tekrar uzlaştırın. Onaylı, bekleyen ve reddedilmiş nesneler aynı prefix altında durduğu için bu prefix'e toplu lifecycle kuralı uygulanmaz. [R2 lifecycle davranışı](https://developers.cloudflare.com/r2/buckets/object-lifecycles/)


## Git geri dönüş noktası

Yerel `opennext-baseline-845f74c` etiketi, dönüşümden önce çalışan sürümü gösterir. `git show --no-patch opennext-baseline-845f74c` ile doğrulayın. İncelemek için `git archive opennext-baseline-845f74c | tar -x -C <boş-dizin>` kullanabilirsiniz. Eski sürümün kendi README ve kilit dosyasını izleyin. Etiketin başka bir bilgisayarda kullanılabilmesi için ayrıca paylaşılması gerekir. Bu kaynak kod referansı Cloudflare sürüm veya D1 yedeği yerine geçmez.

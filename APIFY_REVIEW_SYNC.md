# Google Maps ve Tripadvisor yorum aktarımı

Bu kurulum Worker'a gelen iki ayrı Apify bildirimiyle çalışır. Worker Actor başlatmaz. Apify Console'daki zamanlama çalıştırmayı başlatır. Cloudflare Cron veya Queue gerekmez. Apify çalıştırma ve veri maliyetlerini kendi hesabınızda kontrol edin.

## 1. Cloudflare hazırlığı

Müşteri Worker'ı `rhapsodos-mozaik`, profil `mozaik-client`, hesap `024e3a348a4a12c0a5c4ccb598fb1d99`, yapılandırma `wrangler.client.jsonc`. D1 `rhapsodos-mozaik-production` üzerinde 0004 tabloları mevcut. Migration tekrarlanmaz. İki kaynak aynı mevcut `APIFY_API_TOKEN` ve `APIFY_WEBHOOK_SECRET` değerlerini kullanır. Üretim derlemesi için `node scripts/build-client.mjs` kullanılır. Yayın ayrıca onay gerektirir.

Yerel geliştirme için aynı adlar Git dışında kalan `.dev.vars` tarafından desteklenir. `.dev.vars.example` yalnızca isimleri içerir. Testler gerçek anahtar gerektirmez. Anahtarları VITE_ değişkenlerine, URL'ye, JSON gövdesine, Wrangler vars alanına veya Git'e yazmayın.

## 2. Mevcut Task ayarları

Task ve zamanlama kopyası oluşturmayın. Google görevini değiştirmeyin.

### [Google Maps](https://apify.com/kaix/google-maps-reviews-scraper)

`kaix/google-maps-reviews-scraper` · [Actor ID](https://api.apify.com/v2/acts/kaix~google-maps-reviews-scraper) `VpQAf550Awe9ey24X`

```json
{
  "urls": ["ChIJTzBgZsWpsRQRJms_x8Ixuvc"],
  "maxReviews": 100,
  "sort": "newest"
}
```

Her seferinde en yeni 100 kayıt istenir. Actor'ın newest düzeni son düzenlemeyi hesaba katar. Kaynak kimliği `place.placeId` ile doğrulanır. Kartta `publishedAt` gösterilir. `text`, `originalLanguage` veya yoksa `language`, `author.name`, `rating`, `url` ve `ownerResponse.text` kullanılır. Yalnızca puan verilmiş kayıtların metni boş kalabilir.

### [Tripadvisor](https://apify.com/maxcopell/tripadvisor-reviews/input-schema)

`maxcopell/tripadvisor-reviews` · [Actor ID](https://api.apify.com/v2/acts/maxcopell~tripadvisor-reviews) `Hvp4YfFGyLM635Q2F`

Haftalık görev için örnek girdi aşağıdadır. Çalışma başına üst sınır ayrıca Run options içindeki `maxTotalChargeUsd` alanında 0.10 USD olmalıdır.

```json
{
  "startUrls": [{"url":"https://www.tripadvisor.com.tr/Attraction_Review-g297979-d13792703-Reviews-Rhapsodos_Mozaik-Canakkale_Canakkale_Province_Turkish_Aegean_Coast.html"}],
  "maxItemsPerQuery": 10,
  "lastReviewDate": "1 week",
  "disableMachineTranslations": true
}
```

### Özgün metin kurtarma

Tek seferlik aktarım tamamlandı. `JjOxPAEaq9ik5aC17` çalışmasının `aa67dDy4zosNtn7XS` Dataset’i 10 özgün Türkçe yorum içeriyor. Dört çevirinin yalnızca başlık, metin, dil ve çeviri işareti aynı kimliklerle düzeltildi. Bu çalışmayı tekrar başlatmayın. Aşağıdaki adımlar benzer bir durum için başvuru amaçlıdır.

İlk Run `XjVskK7NzDbleAHZR` zaten işlendi. Dataset `2VHagrY2BbFEDdUyF` dört yorumda yalnızca İngilizce çeviri içeriyor. `originalLanguage` dil kodudur. Aynı Run tekrar gönderilirse işlem duplicate olarak sonuçlanır. Haftalık filtre eski yorumları kapsamaz.

1. Ücretli tek çalışma onayından sonra Task `bJqu8ydoFBHYxBNqc` girdisinin bir kopyasını alın. Yalnızca kopyadan `lastReviewDate` alanını çıkarın. Tek Rhapsodos URL’sini, `disableMachineTranslations: true` ve `maxItemsPerQuery: 10` değerlerini doğrulayın. Kayıtlı Task ve Schedule `hg03gQ7ookBkejVKs` değişmemeli.
2. Actor genelinde çalışan bir webhook olmadığını tekrar kontrol edin. [Task çalıştırmak](https://docs.apify.com/api/v2/actor-task-runs-post) eksik alanları kayıtlı girdiden devralır ve başarılı olursa canlı Task webhook’unu tetikler. Bunun yerine [doğrudan Actor](https://docs.apify.com/api/v2/actors-runs-post) için `POST /v2/actors/Hvp4YfFGyLM635Q2F/runs?maxTotalChargeUsd=0.10&restartOnError=false` isteğini özel webhook eklemeden yalnızca bir kez gönderin. Belirsiz yanıtta yeniden başlatmayın.
3. Başarılı Run’ın Actor kimliğini, çalışma girdisini ve kendi `defaultDatasetId` değerini doğrulayın. En fazla 10 benzersiz satırda `placeInfo.id = 13792703` olmalı. `966856706`, `918678006`, `909973653`, `909968153` kimliklerinin her biri bir kez bulunmalı. Dördünde de `lang` ve `originalLanguage` Türkçe, `isMachineTranslated` false, `text` dolu olmalı. Başlıkları ve metinleri Türkçe olduklarını doğrulamak için okuyun. İşletme yanıtlarını kendi dilinde kontrol edin. Eksik veya şüpheli sonuçta durun. Canlı webhook’a göndermeyin.
4. Gerçek verilerle yerel D1 kopyasında önceki ve sonraki sonuçları karşılaştırın. Dört hedef dışında kayıt değişmeyecekse, testler ve yayın onayı tamamlandığında `cloudflare` dalında yalnızca ilgili değişiklikleri yayınlayın. Müşteri profili `mozaik-client`, Worker `rhapsodos-mozaik`, derleme `node scripts/build-client.mjs`. Önceki Worker sürümünü kaydedin ve D1 yedeğini doğrulayın.
5. Canlı veri onayından sonra yalnızca dört mevcut `source='tripadvisor'` satırını aynı ID’lerle tek işlemde güncelleyin. Tüm Dataset’i otomatik göndermeyin. Normalizasyonu ve önceki satır sürümlerini kontrol edin. Diğer altı yorum, Google ve manuel kayıtlar korunmalı. Son olarak API’de 10 benzersiz özgün yorum, iki ekran boyutunda yanıt açma ve kapama, Task’ta `1 week` ve zamanlamada pazartesi 06.00 İstanbul saatini doğrulayın.

İşletme `placeInfo.id = 13792703` ile doğrulanır. Aynı işletmenin gruplandırılmış sonuçlarında `locationId` farklı olabilir. Yorumun `id`, `url`, `user.name` veya `user.username`, `publishedDate`, `rating`, `title`, `text`, `lang`, `isMachineTranslated` alanları ve varsa `ownerResponse` nesnesinin `text`, `responder`, `lang`, `publishedDate` alanları kullanılır.

## 3. Webhook ve zamanlama

Tripadvisor Task ID’sini doğrulayın. Yalnızca o göreve bağlı webhook eksikse bağlayın. Olay olarak yalnızca **Run succeeded** (`ACTOR.RUN.SUCCEEDED`) seçin. [Varsayılan JSON payload ve Headers template](https://docs.apify.com/platform/integrations/webhooks/actions) kullanın. Yönlendirme veya giriş sayfası olmamalı.

| Task | POST adresi |
| --- | --- |
| Google | `https://rhapsodos-mozaik.rhapsodosmozaik.workers.dev/api/webhooks/apify/google` |
| Tripadvisor | `https://rhapsodos-mozaik.rhapsodosmozaik.workers.dev/api/webhooks/apify/tripadvisor` |

Headers template alanına aşağıdaki JSON'u girin. Yer tutucuyu yalnızca eksik webhook'ta Cloudflare'daki APIFY_WEBHOOK_SECRET değeriyle değiştirin. API token burada kullanılmaz.

```json
{"X-Apify-Secret":"<APIFY_WEBHOOK_SECRET değeri>"}
```

Worker [eventData.actorId ve eventData.actorRunId](https://docs.apify.com/platform/integrations/webhooks/events) alanlarını okur. [Run](https://docs.apify.com/api/v2/actor-run-get) kaydından kimliği, Actor'ı, SUCCEEDED durumunu ve defaultDatasetId'yi doğrular. [Dataset](https://docs.apify.com/api/v2/dataset-items-get) sadece bu kimlikle alınır. Webhook içindeki URL ve veri kümesi bilgilerine güvenilmez. Console'daki örnek test olayları gerçek başarılı Run ID içermiyorsa reddedilir.

Mevcut etkin Schedule içinde `Europe/Istanbul`, `0 6 * * 1` ve doğru Tripadvisor Task ID’siyle `RUN_ACTOR_TASK` eylemini doğrulayın. Google zamanlamasını değiştirmeyin. Yayından sonra admin → Yorumlar, `/api/tripadvisor-reviews` ve `/yorumlar` sonuçlarını karşılaştırın.

## İşletim ve hata kurtarma

- Admin oturumu gerektiren `GET /api/admin/review-sync` her kaynak için son webhook işlemini döndürür. `fetched` alınan satır sayısıdır. Başarısız doğrulamada alınan satırlar kaydedilmez. Actor hiç tamamlanmazsa veya webhook ulaşmazsa bu panel güncellenmez. Apify Runs ve webhook teslimatlarını ayrıca kontrol edin.
- Boş sonuç önceki kayıtları korur. Hatalı işletme, geçersiz tarih, eksik veri, 100'den büyük veya 8 MiB üzeri sonuç, API hatası ya da D1 hatası mevcut akışı değiştirmez. Hata aşaması run, dataset, validation veya database olarak görünür. Bildirim anahtarının geçersiz olduğu istekler veritabanına yazılmaz.
- Başarısız teslimatı nedenini giderdikten sonra **aynı Run ID ile** yeniden gönderin. Özellikle Tripadvisor'da yalnızca yeni bir çalıştırma başlatmak kaçırılan kayıtları getirmeyebilir. Dataset süresi dolmuşsa ücretli çalıştırma için ayrıca onay alın.
- `external_reviews` kaynak ve yorum ID'si ile güncellenir. Google ID yoksa kaynak, işletme, yazar kimliği veya adı, tarih, başlık ve özgün metinden SHA-256 üretilir. Kimliksiz yorumun metni değişirse yeni kayıt sayılabilir. İşletme yanıtı parmak izine dahil edilmez. Google son 100, Tripadvisor son 10 kaydı tutar. `review_sync_runs` teslimat geçmişini saklar. Başarılı ve boş çalıştırmaların tekrarları etkisizdir. Eski çalıştırma yeni sürümün üzerine yazamaz.
- Tripadvisor durdurulacaksa yalnızca ilgili eylemi devre dışı bırakın. D1'deki son başarılı yorumlar gösterilmeye devam eder.
- `npm run test:sync` geçici Miniflare D1 ve sahte Apify yanıtları kullanır. `npm test` buna ek olarak mevcut yerel Worker testlerini çalıştırır. Paylaşılan veya canlı veritabanında test çalıştırmayın.

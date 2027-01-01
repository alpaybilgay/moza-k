# Rhapsodos Mozaik

React 19, React Router SSR, Hono ve Tailwind CSS. Vite, tarayıcı dosyalarını ve Cloudflare Worker'ı birlikte derler. Worker, D1 ve R2'ye doğrudan bağlanır. Ayrı bir uygulama sunucusu gerekmez.

## Yerel geliştirme

Node 24 LTS kullanın. .nvmrc ile 24.24.0 sabitlendi. Proje kökünden çalıştırın.

```sh
nvm install
nvm use
npm ci
node -e 'require("fs").writeFileSync(".dev.vars","AUTH_SECRET="+require("crypto").randomBytes(32).toString("hex")+"\n",{flag:"wx",mode:384})'
npm run migrate
npm run dev
```

Mevcut .dev.vars dosyası varsa anahtar oluşturma satırını atlayın. Anahtarı değiştirmek eski oturumları ve ilgili admin doğrulayıcılarını geçersiz kılar. [Geliştirme sunucusu](http://127.0.0.1:5173) hızlı yenileme kullanır. Önceden derleme gerektirmez. Arayüz ve API aynı origin üzerinden sunulur.

| Komut | İşlem |
|---|---|
| `npm run dev` | Vite HMR, yerel workerd, D1 ve R2 |
| `npm run build` | dist/client ve dist/rhapsodos_local üretimi |
| `npm run preview` | [Derlenmiş Worker önizlemesi](http://127.0.0.1:4173) |
| `npm run migrate` | Yalnızca yerel D1'de eksik migration'ları uygular |
| `npm run dry-run` | Derlenmiş yerel Worker'ı yüklemeden Wrangler ile paketler |
| `npm run deploy` | Onaylı üretim yapılandırmasıyla derler, denetler ve yayınlar |

Yerel D1 ve R2 durumu .wrangler/state altında kalır. Önizlemede kaynak değişiklikleri için tekrar derleyin ve önizlemeyi yeniden başlatın. Açık geliştirme sunucusunu internete açmayın. Hassas dosyaları ve dist dizinini paylaşmayın.

## Testler

Testler yerel D1 ve R2'ye test kaydı yazar. Gerçek müşteri verilerini içeren bir provayı ayrı `--persist-to` dizininde tutun. `test:setup` yalnızca ilk kurulumda veya kullanıcı yenilemek için gereklidir. Geçici giriş bilgileri takip edilmeyen private-data/test.json dosyasındadır.

```sh
npm run test:setup
npm run build
npm run preview
```

Önizleme açıkken ikinci terminalde aşağıdaki kontrolleri çalıştırın.

```sh
nvm use
npx playwright install chromium
npm run lint
npm run test:transfer
npm run test:backup
npm test
npm run test:browser
npm run test:native
npm run test:first-render
npm run test:visual
npm run dry-run
```

Kurulu bir Chromium için CHROMIUM_PATH kullanılabilir. `CHECK_EXTERNAL=1 npm run test:native` yönetim formlarındaki iki Unsplash adresini ayrıca yükler. Normal testler dışarıya görsel isteği göndermez. Çok sık giriş denemeleri 10 dakikalık hız sınırına takılabilir.

GitHub Actions push ve pull request'te Node 24 ile kurulum, lint, build, aktarım, yedek geri yükleme, API ve tarayıcı kontrollerini çalıştırır. Test Worker'ı yerel D1 ve iki yerel R2 bucket kullanır. Piksel karşılaştırmasında tarayıcı ve işletim sistemi farkları oluşursa eski ve yeni kaynakları aynı tarayıcıda ve aynı origin'de yakalayın. `node tests/compare.mjs visual/before-same-origin` yerel referansı kullanır.

`npm run test:first-render -- dev` aynı ilk çizim ve admin navigasyonu kontrollerini 5173 portundaki Vite sunucusunda çalıştırır. Test, önbelleksiz CSS ve JavaScript isteklerini ayrı ayrı bekletir. Hydration öncesi ekran görüntüleri `visual/first-render/` dizinine kaydedilir.

- [Geçiş raporu ve ölçümler](CLOUDFLARE_MIGRATION_PLAN.md)
- [Hesap, veritabanı, mevcut R2, yayın ve geri dönüş](CLOUDFLARE_DEPLOYMENT.md)
- [42 ekranın karşılaştırma sonuçları](tests/visual-results.json)

[SEO ve yayın kılavuzu](SEO.md) otomatik içerik alanlarını, D1 migration’ını ve Search Console adımlarını açıklar.

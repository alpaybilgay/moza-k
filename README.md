# Rhapsodos Mozaik

Next.js App Router ve OpenNext, Cloudflare Workers üzerinde çalışır. Worker içindeki API doğrudan D1 ve R2 kullanır. Statik dosyaları Workers Static Assets sunar. Ayrı bir Node sunucusu gerekmez.

## Yerel geliştirme

Node 22.19 veya daha yeni bir 22.x sürümü ve npm kullanın. Tüm işlemler proje kökünden yapılır. İlk komutlar müşteri hesabına bağlanmaz. Derleme mevcut Google fontlarını indirebilmek için ağ erişimi ister.

```sh
npm ci
node -e 'require("fs").writeFileSync(".dev.vars","AUTH_SECRET="+require("crypto").randomBytes(32).toString("hex")+"\n",{flag:"wx",mode:384})'
npm run migrate
npm run test:setup
npm run dev
```

Mevcut bir `.dev.vars` varsa anahtar üretimini atlayın. Test kurulumu geçici yerel kullanıcıyı `private-data/test.json` dosyasına yazar. Dosyayı paylaşmayın. [Yerel site](http://127.0.0.1:8787) ve [yönetim](http://127.0.0.1:8787/admin/login) aynı Worker'dadır. CSRF denetimi bu adresi bekler. JSX değişikliklerinden sonra önizlemeyi durdurup yeniden derleyin. Worker modülleri Wrangler tarafından izlenir.

## Doğrulama

Açık yerel önizlemeyle ikinci terminalde çalıştırın. Testler yalnızca yerel kaynaklara kayıt yazar. Tekrarlı girişlerde hız sınırı uygulanır.

```sh
npm run lint
npm run test:transfer
npm test
npx playwright install chromium
npm run test:browser
npm run dry-run
```

Önceden kurulu tarayıcı için CHROMIUM_PATH kullanılabilir. Standart Next derlemesi `npm run build`, Worker paketi `npm run cf:build` ile üretilir. Üretim derlemesini hesap bilgileri olmadan dağıtmayın.

## Yayına geçiş sırası

1. [Yayın kılavuzundaki](CLOUDFLARE_DEPLOYMENT.md) hesap ve kimlik kontrollerini tamamlayın. D1 oluşturup iki migration'ı uygulayın. Müşterinin mevcut R2 bucket adını ve genel adresini bağlayın.
2. Salt okunur MongoDB kopyasından aktarımı hazırlayın. Sayıları doğrulayın, Worker secret'larını ve ilk admin hesabını tanımlayın.
3. Ayrı test adresinde doğrulama yapın. Alan adını ancak kontrollerden sonra bağlayın. Hata durumunda önceki sürümü ve veri tutarlılığını geri yüklemek için kılavuzdaki geri dönüş adımlarını izleyin.

[Geçiş raporu, kapsam ve sınırlamalar](CLOUDFLARE_MIGRATION_PLAN.md)

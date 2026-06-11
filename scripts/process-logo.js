const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const rootDir = process.cwd();
const sourcePath = path.join(rootDir, 'logo-kare.png');

if (!fs.existsSync(sourcePath)) {
  console.error("Hata: logo-kare.png kök dizinde bulunamadı!");
  process.exit(1);
}

console.log("logo-kare.png görseli işleniyor...");

async function run() {
  try {
    // 1. Web sitesi Hero ve genel logo gösterimleri için 500x500 piksel WebP (Son derece sıkıştırılmış ve hızlı)
    await sharp(sourcePath)
      .resize(500, 500)
      .webp({ quality: 85 })
      .toFile(path.join(rootDir, 'public', 'rhapsodos-logo.webp'));
    console.log("✓ public/rhapsodos-logo.webp oluşturuldu ve optimize edildi.");

    // 2. Google Arama sonuçları ve Android için 192x192 piksel PNG
    await sharp(sourcePath)
      .resize(192, 192)
      .png({ compressionLevel: 9 })
      .toFile(path.join(rootDir, 'src', 'app', 'icon.png'));
    console.log("✓ src/app/icon.png oluşturuldu.");

    // 3. Apple iOS ikonları için 180x180 piksel PNG
    await sharp(sourcePath)
      .resize(180, 180)
      .png({ compressionLevel: 9 })
      .toFile(path.join(rootDir, 'src', 'app', 'apple-icon.png'));
    console.log("✓ src/app/apple-icon.png oluşturuldu.");

    // 4. Tarayıcı sekme Favicon'u için 32x32 piksel PNG (Modern tarayıcılar favicon.ico ismindeki PNG dosyalarını tam olarak destekler)
    // Önce varsa eski dosyayı silelim
    const faviconPath = path.join(rootDir, 'src', 'app', 'favicon.ico');
    if (fs.existsSync(faviconPath)) {
      fs.unlinkSync(faviconPath);
    }
    await sharp(sourcePath)
      .resize(32, 32)
      .png({ compressionLevel: 9 })
      .toFile(faviconPath);
    console.log("✓ src/app/favicon.ico güncellendi.");

    console.log("🎉 Tüm logo ve favicon varlıkları başarıyla oluşturuldu ve optimize edildi!");
  } catch (error) {
    console.error("Görsel işleme hatası:", error);
  }
}

run();

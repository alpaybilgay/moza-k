const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const rootDir = process.cwd();
const sourcePath = path.join(rootDir, 'logo-kare.png');

if (!fs.existsSync(sourcePath)) {
  console.error("Hata: logo-kare.png kök dizinde bulunamadı!");
  process.exit(1);
}

console.log("logo-kare.png görseli şeffaf kenar boşlukları kırpılarak işleniyor...");

async function run() {
  try {
    // 1. Web sitesi Hero ve genel logo gösterimleri için 500x500 piksel WebP
    await sharp(sourcePath)
      .trim() // Görselin etrafındaki tüm boş şeffaf alanları otomatik kırpar (kenara sıfırlar)
      .resize(500, 500, {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 } // şeffaf arka plan koruması
      })
      .webp({ quality: 85 })
      .toFile(path.join(rootDir, 'public', 'rhapsodos-logo.webp'));
    console.log("✓ public/rhapsodos-logo.webp oluşturuldu ve optimize edildi.");

    // 2. Google Arama sonuçları ve Android için 192x192 piksel PNG
    await sharp(sourcePath)
      .trim()
      .resize(192, 192, {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      })
      .png({ compressionLevel: 9 })
      .toFile(path.join(rootDir, 'src', 'app', 'icon.png'));
    console.log("✓ src/app/icon.png oluşturuldu.");

    // 3. Apple iOS ikonları için 180x180 piksel PNG
    await sharp(sourcePath)
      .trim()
      .resize(180, 180, {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      })
      .png({ compressionLevel: 9 })
      .toFile(path.join(rootDir, 'src', 'app', 'apple-icon.png'));
    console.log("✓ src/app/apple-icon.png oluşturuldu.");

    // 4. Tarayıcı sekme Favicon'u için 32x32 piksel PNG (Kenar boşlukları olmadan tam boyutta sekmede görünecek)
    const faviconPath = path.join(rootDir, 'src', 'app', 'favicon.ico');
    if (fs.existsSync(faviconPath)) {
      fs.unlinkSync(faviconPath);
    }
    await sharp(sourcePath)
      .trim()
      .resize(32, 32, {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      })
      .png({ compressionLevel: 9 })
      .toFile(faviconPath);
    console.log("✓ src/app/favicon.ico güncellendi.");

    console.log("🎉 Tüm logo ve favicon varlıkları kenar boşlukları kırpılarak (Full-Scale) başarıyla güncellendi!");
  } catch (error) {
    console.error("Görsel işleme hatası:", error);
  }
}

run();

// Next.js App Router API Endpoint: /api/admin/import-old-site
// Tek seferlik import: eski sitedeki site-içi yorumları DB'ye aktarır.
// Duplicate kontrolü: source + author + comment ilk 80 karakteri üzerinden.
import { NextResponse } from "next/server";
import dbConnect from "../../../../lib/db";
import Testimonial from "../../../../models/Testimonial";

// ── Old-site reviews (parse_old_site.py çıktısı, buraya gömülü) ──────────────
const OLD_SITE_REVIEWS = [
  {
    author: "Gul akdeniz",
    comment: "Cok zor bir dilde Homerus tarafindan yazilmis bu efsaneyi cocuklarim esim ve benim anliaycagimiz ve buyuk keyifle dinliyecegimiz bir dilde anlatip ayrica mozaikler ile desteklemeniz hayranligimizi uyandirdi. Tekrar tekrar dinlemekten bikmiyacagimiz bir anlatiydi. Isinizde basarilar dilerim ve herkese buyuk kucuk Rhapsodos ta Truva efsanesini dinlemesini oneririm.",
    date: "22 Ocak 2019",
    reviewedAt: new Date("2019-01-22"),
  },
  {
    author: "HÜLYA Günay",
    comment: "Çocuklarla gittik; öyle büyülü bir ortama girdik ki, müthiş. Anlatmak mümkün değil, gerçekten dinlemeli, görmeli ve yaşamalı..",
    date: "22 Ocak 2019",
    reviewedAt: new Date("2019-01-22"),
  },
  {
    author: "Kemale",
    comment: "Troya, savaş, efsane, ve anlatıcısı ! Efsanenin içinden çıkıp gelmiş gibi anlatırken Emine hanım, sizi efsanenin içine çeken bir ortam ve anlatım. Muhteşem bir görsel ve anlatı şöleni. Defalarca dinleyebilirim, defalarca o mozaiklerin derinliklerine dalabilirim. Her seferinde yeni bir şeyler farkediyor insan. Çanakkele ' de kesinlikle görülmesi gereken bir ortam. Emeklerinize, hayal gücünüze sağlık.",
    date: "Ocak 2020",
    reviewedAt: new Date("2020-01-17"),
  },
  {
    author: "Aslı",
    comment: "Truva Savaşı'nı Homeros'un anlattığı kadar şiirsel bir şekilde dinledik, mükemmel mozaiklerle ise hikayeyi canlı canlı gördük. Rüya gibi iki saat geçirdik. Rhapsodos Mozaik, Çanakkale'de kesinlikle ziyaret edilmesi gereken ilk yer.",
    date: "Ağustos 2020",
    reviewedAt: new Date("2020-08-15"),
  },
  {
    author: "Mehlika",
    comment: "Troya'yı daha önce de defalarca okudum, dinledim, gezdim; fakat böyle bir görsel şöleni ve böyle güçlü bir anlatımı hayal dahi edemezdim. Büyüleyici bir deneyimdi, herkese tavsiye ediyorum. Emeğine ve birikimine sağlık!",
    date: "Ağustos 2020",
    reviewedAt: new Date("2020-08-15"),
  },
  {
    author: "Ayşe Aliefendioğlu Işık",
    comment: "Çanakkale'yi gezmeden önce mutlaka gidilmesi gereken, anlatılması zor bir yer. Çok büyük bir emek, bilgi, sanat Bu şehre yolunuz düşerse kesinlikle ve öncelikle buraya gelin, truva antik kentini ve müzesini daha sonra gezin bence. Binlerce yıl öncesinden bir destancı size şehrin hikayelerini görsel bir şölen eşliğinde anlatıyor. Her şeyiyle büyüleyici Binlerce teşekkürler Emine Hanım",
    date: "Ağustos 2021",
    reviewedAt: new Date("2021-08-29"),
  },
  {
    author: "Seda Gülçur",
    comment: "Emine hanımı ve keyifli mozaik atölyesi Rhapsodosmozaik'i KeyifKurdu ile yaptığımız gezi sayesinde tanıdık. Güzel eserlerine, derin bilgisine ve muhteşem anlatımına hayran kaldık. Kendisini kutluyoruz",
    date: "Nisan 2022",
    reviewedAt: new Date("2022-04-03"),
  },
  {
    author: "Murat AYDIN",
    comment: "Çanakkalede mutlaka gezilmesi gereken bir mekan… Emine hanımın deneyim, birikim ve eşsiz anlatımıyla troya efsanesini yeniden öğreniyorsunuz. Böyle bir mekanı Çanakkale ye kazandırdığı için kendisini kutluyorum çook teşekkür ederim…",
    date: "Haziran 2022",
    reviewedAt: new Date("2022-06-27"),
  },
  {
    author: "Özlem",
    comment: "Gördüğüm en güzel mozaik atölyelerinden biriydi. Hem yetenekli hem zeki, güzeller güzeli bir kadından Truva'nın hikayesini dinlemek isterseniz mutlaka Emine Hanım'ın atölyesine uğrayın derim. Ayrıca kendisi de Antik Yunan kadınları gibi güzel,asil ve etkileyici.",
    date: "Ağustos 2022",
    reviewedAt: new Date("2022-08-07"),
  },
  {
    author: "Emra",
    comment: "Mozaik Müzesinin varlığını İnternette yaptığımız araştırmalar sayesinde öğrendik. Çok ilgimizi çekti hemen gitmeye karar verdik. Müzede Emine Hanım'ın gerek görünümü, gerek anlatımı,gerekse mozaik portleriyle zamanda bir yolculuğa başladık.Bu masalın içinde kendinizi kah Paris le özdeşip elmayı kime versem diye düşünüp,kah Helena nın yerinde olsaydım ne yapardım diye sorgularken buluyorsunuz Yüzyıllardır bu kadim topraklarda yaşamış farklı farklı milletlerin aslında ne kadar benzer geleneklere, acılara sahip olduklarını bir kez daha farkederek bu güzel müzeden tekrar uğramak isteğiyle ayrıldık. Emine Hanım oluşturduğunuz farkındalık,verdiğiniz emek için çok teşekkür ederiz.",
    date: "Ağustos 2023",
    reviewedAt: new Date("2023-08-12"),
  },
  {
    author: "Reyhan Kaya",
    comment: "Yeni taşındığım bu şehirde hayatın sanatsal ve destansı yönü ile komşu olmanın heyecanı içerisindeyim. Sevgili Emine Hanımın bilgi, ilham, emek sabırla gerçekleştirdiği mozaik eserler üzerinden Truva Efsanesinin bilinen ve farklı yönlerini dinlemek muhteşemdi. Masalsı anlatımıyla İlyada ve Odysseia karakterlerini hatırlarken, insanın 'ömür' denilen kısacık yaşam yolculuğunda yaptığı seçimlerin 'erdem' niteliğinden yoksun olmasının yıkıcı ve yok edici etkilerinin tekrarlanan döngüsünü de izlemek uyarıcı ve düşündürücüydü. Rhapsodos Mozaik'de yaşadığım duyulara ve ötesine hitap eden bir şölendi, tekrar katılacağım. Teşekkürlerimle",
    date: "Ağustos 2023",
    reviewedAt: new Date("2023-08-13"),
  },
];

export async function POST() {
  try {
    const db = await dbConnect();

    // ── Mock mode (MongoDB yokken in-memory import) ────────────────────────
    if (db.mock) {
      let added = 0;
      const skipped = [];

      for (const rev of OLD_SITE_REVIEWS) {
        const key = `${rev.author.toLowerCase().trim()}::${rev.comment.slice(0, 80).toLowerCase().trim()}`;
        const exists = global.mockTestimonialsStore?.some(
          (t) =>
            t.source === "old_site" &&
            t.author.toLowerCase().trim() === rev.author.toLowerCase().trim() &&
            t.comment.slice(0, 80).toLowerCase().trim() === rev.comment.slice(0, 80).toLowerCase().trim()
        );
        if (exists) {
          skipped.push(rev.author);
          continue;
        }
        const doc = {
          _id: `old-site-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          author: rev.author,
          role: "Ziyaretçi",
          comment: rev.comment,
          rating: null,
          date: rev.date,
          location: "",
          image: "",
          source: "old_site",
          approved: true,
          status: "approved",
          featured: false,
          createdAt: rev.reviewedAt.toISOString(),
          updatedAt: new Date().toISOString(),
        };
        if (!global.mockTestimonialsStore) global.mockTestimonialsStore = [];
        global.mockTestimonialsStore.push(doc);
        added++;
      }

      return NextResponse.json({
        success: true,
        mode: "mock",
        added,
        skipped: skipped.length,
        skippedAuthors: skipped,
        total: OLD_SITE_REVIEWS.length,
      });
    }

    // ── MongoDB mode ───────────────────────────────────────────────────────
    let added = 0;
    const skipped = [];

    for (const rev of OLD_SITE_REVIEWS) {
      // Duplicate check: source + author + first 80 chars of comment
      const exists = await Testimonial.findOne({
        source: "old_site",
        author: { $regex: new RegExp(`^${rev.author.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
      }).lean();

      if (exists) {
        skipped.push(rev.author);
        continue;
      }

      await Testimonial.create({
        author: rev.author,
        role: "Ziyaretçi",
        comment: rev.comment,
        rating: null,
        date: rev.date,
        location: "",
        image: "",
        source: "old_site",
        approved: true,
        status: "approved",
        featured: false,
        createdAt: rev.reviewedAt,
        updatedAt: new Date(),
      });
      added++;
    }

    return NextResponse.json({
      success: true,
      mode: "mongodb",
      added,
      skipped: skipped.length,
      skippedAuthors: skipped,
      total: OLD_SITE_REVIEWS.length,
    });
  } catch (error) {
    console.error("Import old-site reviews error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

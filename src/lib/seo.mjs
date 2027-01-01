import {
  calendarDate, cleanText, contentMetadata, contentSections, defaultImage,
  detailPath, optimizedImage, publicationDate, siteName, siteUrl, timestamp,
} from "./contentSeo.mjs";
import { business } from "./business.mjs";

export const publicPages = {
  "/": [
    "Çanakkale Mozaik Sergisi ve Atölyesi",
    "Çanakkale’nin tarihi merkezinde Emine Özkaya Daloğlu’nun Troya konulu mozaik sergisini keşfedin. Sergi anlatısı ve mozaik atölyeleri rezervasyonla sunulur.",
  ],
  "/hakkinda": [
    "Emine Özkaya Daloğlu ve Rhapsodos Mozaik Evi",
    "Emine Özkaya Daloğlu’nun Çanakkale’de kurduğu Rhapsodos Mozaik Evi’ni, Troya efsanelerini anlatan mozaik portreleri ve serginin ortaya çıkışını keşfedin.",
  ],
  "/blog": [
    "Troya, Mitoloji ve Mozaik Sanatı Yazıları",
    "Troya mitolojisi, mozaik sanatı ve Çanakkale’deki Rhapsodos Mozaik sergisinin hikâyesi üzerine yazılar.",
  ],
  "/deneyim": [
    "Çanakkale Mozaik Atölyesi ve Sergi Deneyimleri",
    "Troya sergi anlatısını, kendi mozaiğinizi yapabileceğiniz atölyeyi ve Rhapsodos Mozaik’te sunulan diğer Çanakkale deneyimlerini inceleyin.",
  ],
  "/basinda": [
    "Basında Rhapsodos Mozaik",
    "Çanakkale’deki Rhapsodos Mozaik sergisi ve atölyesi hakkında yayımlanan haberleri, söyleşileri ve özgün basın arşivi notlarını inceleyin.",
  ],
  "/iletisim": [
    "İletişim ve Konum",
    "Rhapsodos Mozaik’in Çanakkale Merkez’deki adresi, harita bağlantısı ve telefon numarası. Sergi ve atölye ziyaretleri için rezervasyon yapın.",
  ],
  "/rezervasyon": [
    "Sergi ve Atölye Rezervasyonu",
    "Çanakkale’deki Rhapsodos Mozaik sergisi ve mozaik atölyeleri için telefon veya WhatsApp üzerinden uygun gün ve saatleri öğrenin.",
  ],
  "/yorumlar": [
    "Ziyaretçi Yorumları ve Ziyaretçi Defteri",
    "Çanakkale’de Rhapsodos Mozaik sergisini ve atölyelerini deneyimleyen ziyaretçilerin yorumlarını, fotoğraflarını ve ziyaretçi defterini inceleyin.",
  ],
};

const businessId = siteUrl + "/#rhapsodos-mozaik";

function localBusiness() {
  return {
    "@type": ["LocalBusiness", "TouristAttraction"],
    "@id": businessId,
    name: business.name,
    url: siteUrl + "/",
    image: siteUrl + defaultImage,
    description: publicPages["/"][1],
    telephone: business.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: business.streetAddress,
      addressLocality: business.locality,
      addressRegion: business.region,
      addressCountry: "TR",
    },
    hasMap: business.maps,
    sameAs: [business.instagram, business.facebook, business.twitter, business.tripadvisor],
    potentialAction: {
      "@type": "ReserveAction",
      target: siteUrl + "/rezervasyon",
    },
  };
}

function breadcrumb(trail) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map(([name, path], index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: siteUrl + path,
    })),
  };
}

export function blogModified(item) {
  const published = publicationDate(item);
  const modified = timestamp(item.contentUpdatedAt || (Object.hasOwn(item, "seoUpdatedAt") ? null : item.updatedAt));
  return modified && (!published || Date.parse(modified) >= Date.parse(published)) ? modified : undefined;
}

function detailSchema(kind, item, canonical, meta) {
  const name = cleanText(item.title);
  const image = meta.contentImage && optimizedImage(meta.contentImage, 1200);
  const base = { "@id": canonical + "#content", url: canonical, image };
  if (kind === "blogs")
    return {
      ...base, "@type": "BlogPosting", headline: name, inLanguage: "tr-TR",
      mainEntityOfPage: canonical,
      description: cleanText(item.excerpt) || meta.description,
      datePublished: publicationDate(item), dateModified: blogModified(item),
      publisher: { "@id": businessId },
    };
  if (kind === "press")
    return {
      ...base, "@type": "WebPage", name, inLanguage: "tr-TR",
      description: cleanText(item.originalDescription),
      publisher: { "@id": businessId },
      mentions: {
        "@type": "Article", url: item.url, headline: name,
        datePublished: calendarDate(item.sourceDate),
        publisher: { "@type": "Organization", name: cleanText(item.source) },
      },
    };
  return {
    ...base, "@type": "Service", name,
    description: cleanText(item.description),
    provider: { "@id": businessId },
    areaServed: { "@type": "City", name: business.region },
    potentialAction: {
      "@type": "ReserveAction",
      target: siteUrl + "/rezervasyon?atolye=" + encodeURIComponent(item._id || item.id),
    },
  };
}

export function pageMetadata({ path, kind, item, missing, hidden, bodyText }) {
  const page = Object.hasOwn(publicPages, path) ? publicPages[path] : undefined;
  const detail = kind && item;
  const canonical = missing || (!page && !detail)
    ? undefined : siteUrl + (detail ? detailPath(kind, item) : path);
  const [headline, summary] = page || (missing
    ? ["Sayfa bulunamadı", "Aradığınız sayfa bulunamadı."]
    : ["Yönetim Paneli", "Rhapsodos Mozaik yönetim paneli."]);
  const meta = detail ? contentMetadata(kind, item, bodyText) : {
    title: headline.includes(siteName) ? headline : headline + " | " + siteName,
    description: summary,
    image: siteUrl + defaultImage,
  };
  const image = optimizedImage(meta.image, 1200);
  const robots = hidden || !canonical ? "noindex, nofollow" : "index, follow, max-image-preview:large";
  const graph = detail ? [
    localBusiness(),
    detailSchema(kind, item, canonical, meta),
    breadcrumb([["Ana Sayfa", "/"], [contentSections[kind].label, contentSections[kind].path], [item.title, detailPath(kind, item)]]),
  ] : canonical ? [
    localBusiness(),
    ...(path === "/" ? [{
      "@type": "WebSite", "@id": siteUrl + "/#website",
      url: canonical, name: siteName, inLanguage: "tr-TR", publisher: { "@id": businessId },
    }] : [breadcrumb([["Ana Sayfa", "/"], [headline, path]])]),
  ] : [];
  return {
    title: meta.title,
    canonical,
    names: {
      description: meta.description,
      robots,
      ...(canonical ? {
        "twitter:card": "summary_large_image", "twitter:title": meta.title,
        "twitter:description": meta.description, "twitter:image": image,
        "twitter:image:alt": detail ? cleanText(item.title) : siteName,
      } : {}),
    },
    properties: canonical ? {
      "og:title": meta.title, "og:description": meta.description,
      "og:url": canonical, "og:type": kind === "blogs" ? "article" : "website",
      "og:site_name": siteName, "og:locale": "tr_TR", "og:image": image,
      "og:image:alt": detail ? cleanText(item.title) : siteName,
      ...(kind === "blogs" && publicationDate(item) ? { "article:published_time": publicationDate(item) } : {}),
      ...(kind === "blogs" && blogModified(item) ? { "article:modified_time": blogModified(item) } : {}),
    } : {},
    structured: graph.length ? { "@context": "https://schema.org", "@graph": graph } : undefined,
  };
}

export const scriptJson = (value) => JSON.stringify(value).replaceAll("<", "\\u003c");

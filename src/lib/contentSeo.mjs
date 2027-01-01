import { slugify } from "./slugify.js";

export const siteUrl = "https://rhapsodosmozaik.com";
export const siteName = "Rhapsodos Mozaik";
export const defaultImage = "/rhapsodos_original.jpg";
export const contentSections = {
  blogs: { path: "/blog", label: "Blog" },
  press: { path: "/basinda", label: "Basında Rhapsodos Mozaik" },
  experiences: { path: "/deneyim", label: "Deneyimler" },
};
export const seoFields = { seoTitle: 120, seoDescription: 320, seoImage: 2048 };
export const pressDescriptionMin = 120;

export const cleanText = (value) => String(value ?? "").replace(/\s+/gu, " ").trim();

export function absoluteHttpUrl(value, base) {
  if (!value) return undefined;
  try {
    const url = new URL(value, base);
    if (["https:", "http:"].includes(url.protocol) && !url.username && !url.password)
      return url.href;
  } catch {
    return undefined;
  }
}

const months = "Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık".split(" ");

export function calendarDate(value) {
  if (typeof value !== "string") return undefined;
  const turkish = cleanText(value).match(/^(\d{1,2}) (\p{L}+) (\d{4})$/u);
  if (turkish) {
    const month = months.findIndex((name) =>
      name.toLocaleLowerCase("tr") === turkish[2].toLocaleLowerCase("tr"));
    if (month < 0) return undefined;
    value = `${turkish[3]}-${String(month + 1).padStart(2, "0")}-${turkish[1].padStart(2, "0")}`;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString().startsWith(value)
    ? value : undefined;
}

export function timestamp(value) {
  if (calendarDate(value) && /^\d{4}-/.test(value)) return value;
  if (typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(value) ||
    !calendarDate(value.slice(0, 10)) || !Number.isFinite(Date.parse(value)))
    return undefined;
  return value;
}

export const publicationDate = (item) => calendarDate(item.date) || timestamp(item.publishedAt);

export function dateLabel(value) {
  return new Intl.DateTimeFormat("tr-TR", {
    dateStyle: "long", timeZone: "Europe/Istanbul",
  }).format(new Date(value));
}

export const normalizeSlug = (value) => slugify(value).slice(0, 100).replace(/-+$/, "");
export const contentSlug = (kind, item) => item.slug || (kind === "blogs" ? "" : item._id || item.id);
export function detailPath(kind, item) {
  const slug = contentSlug(kind, item);
  if (!slug || /^\.{1,2}$|[/\\?#]/.test(slug)) return undefined;
  return contentSections[kind].path + "/" + encodeURIComponent(slug);
}

export function hasDetail(kind, item) {
  if (!item || !cleanText(item.title) || !detailPath(kind, item)) return false;
  if (kind === "blogs") return item.published === true || item.published === 1;
  if (kind === "experiences")
    return item.isPublished !== false && item.isPublished !== 0 && !!cleanText(item.description);
  return (item.isPublished === true || item.isPublished === 1) &&
    !!cleanText(item.source) && !!calendarDate(item.sourceDate) &&
    !!absoluteHttpUrl(item.url) && !!absoluteHttpUrl(item.image, siteUrl) &&
    cleanText(item.originalDescription).length >= pressDescriptionMin;
}

function snippet(value) {
  const text = cleanText(value);
  if (text.length <= 160) return text;
  const words = text.slice(0, 157).replace(/\s+\S*$/, "");
  return (words || text.slice(0, 157)) + "…";
}

export function contentMetadata(kind, item, bodyText = "") {
  const summary = {
    blogs: item.excerpt || bodyText,
    press: item.originalDescription,
    experiences: item.description || item.subtitle,
  }[kind];
  const cover = kind === "experiences" ? item.detailImage || item.image : item.image;
  const contentImage = absoluteHttpUrl(cover, siteUrl);
  return {
    title: cleanText(item.seoTitle) || (item.title ? cleanText(item.title) + " | " + siteName : siteName),
    description: cleanText(item.seoDescription) ||
      snippet(summary || item.title) || siteName,
    image: absoluteHttpUrl(item.seoImage, siteUrl) || contentImage || siteUrl + defaultImage,
    contentImage,
  };
}

export function optimizedImage(value, width) {
  try {
    const url = new URL(value);
    if (url.hostname !== "images.unsplash.com" || url.searchParams.has("s"))
      return value;
    if (!url.searchParams.has("w") || Number(url.searchParams.get("w")) > width)
      url.searchParams.set("w", width);
    if (!url.searchParams.has("q")) url.searchParams.set("q", "80");
    if (!url.searchParams.has("auto")) url.searchParams.set("auto", "format");
    return url.href;
  } catch {
    return value;
  }
}

export function articleText(html) {
  const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
  return cleanText(String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (match, entity) => {
      if (Object.hasOwn(entities, entity)) return entities[entity];
      if (!entity.startsWith("#")) return match;
      const code = /^#x/i.test(entity)
        ? Number.parseInt(entity.slice(2), 16)
        : Number(entity.slice(1));
      return code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }));
}

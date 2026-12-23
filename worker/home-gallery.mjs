import { check, json } from "./security.mjs";

const key = "home-gallery";

function isPublicImage(url, mediaOrigin) {
  if (typeof url !== "string" || url.length > 2048) return false;
  const prefix = mediaOrigin.replace(/\/$/, "") + "/uploads/";
  return url.startsWith(prefix) && /^[\w.-]+\.(?:jpe?g|webp|png|gif|avif)$/i.test(url.slice(prefix.length));
}

export async function homeGallery(env, req, admin) {
  if (req.method === "GET") {
    const row = await env.DB.prepare("SELECT doc FROM settings WHERE name=?").bind(key).first();
    return json({ images: row ? JSON.parse(row.doc).value : [] });
  }

  check(admin && req.method === "PUT", 405);
  const { images } = await req.json();
  check(Array.isArray(images) && images.length <= 4);
  check(images.every((image) => image && isPublicImage(image.url, env.MEDIA_URL) &&
    typeof image.alt === "string" && image.alt.length <= 160));
  check(new Set(images.map((image) => image.url)).size === images.length);
  const value = images.map(({ url, alt }) => ({ url, alt: alt.trim() }));
  const doc = { _id: key, key, value };
  await env.DB.prepare(
    "INSERT INTO settings(doc) VALUES(?) ON CONFLICT(name) DO UPDATE SET doc=json_set(settings.doc,'$.value',json_extract(excluded.doc,'$.value'))",
  ).bind(JSON.stringify(doc)).run();
  return json({ images: value });
}

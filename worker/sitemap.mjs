export default async function sitemap(env) {
  const { results } = await env.DB.prepare(
    "SELECT '/blog/' || slug path FROM blogs WHERE published=1 UNION ALL SELECT '/deneyim/' || id FROM experiences WHERE json_extract(doc,'$.isPublished') IS NOT 0 UNION ALL SELECT '/basinda/' || id FROM press WHERE published=1",
  ).all();
  return [
    "/",
    "/blog",
    "/deneyim",
    "/hakkinda",
    "/iletisim",
    "/basinda",
    "/rezervasyon",
    "/yorumlar",
    ...results.map((r) => r.path),
  ].map((path) => ({ url: new URL(path, env.SITE_URL).href }));
}

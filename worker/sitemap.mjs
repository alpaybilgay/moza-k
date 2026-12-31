export default async function sitemap(env) {
  const { results } = await env.DB.prepare(
    "SELECT '/blog/' || slug path FROM blogs WHERE published=1",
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

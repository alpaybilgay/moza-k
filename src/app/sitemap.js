import { getCloudflareContext } from "@opennextjs/cloudflare";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const { env } = getCloudflareContext();
  const { results } = await env.DB.prepare(
    "SELECT '/blog/' || slug path FROM blogs WHERE published=1 UNION ALL SELECT '/deneyim/' || id FROM experiences WHERE json_extract(doc,'$.isPublished') IS NOT 0",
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

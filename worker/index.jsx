import { Hono } from "hono";
import { StaticRouter } from "react-router";
import { renderToString, renderToStaticMarkup } from "react-dom/server.browser";
import { App, resolvePage, pageMeta, openGraphTags } from "../src/routes";
import { api } from "./api.mjs";
import { content } from "./content-detail.mjs";
import sitemap from "./sitemap.mjs";

const app = new Hono();
app.use("*", async (c, next) => {
  if (c.env.DEMO_MODE !== "1") return next();
  c.header("X-Robots-Tag", "noindex, nofollow");
  c.header("Cache-Control", "private, no-store");
  // Crawlers must be able to read the noindex header on public demo pages.
  if (c.req.path === "/robots.txt") return c.text("User-agent: *\nAllow: /\n");
  await next();
  c.header("X-Robots-Tag", "noindex, nofollow");
  c.header("Cache-Control", "private, no-store");
});
app.use("*", async (c, next) => {
  const env = c.env;
  const url = new URL(c.req.url);
  if (env.LOCAL === "1" && !["127.0.0.1", "localhost"].includes(url.hostname))
    return c.body(null, 503);
  if (
    !env.AUTH_SECRET ||
    env.AUTH_SECRET.length < 32 ||
    !env.DB ||
    !env.MEDIA ||
    !env.MEDIA_URL ||
    !env.SITE_URL
  )
    return c.body(null, 503);
  c.set("bindings", env.LOCAL === "1" ? { ...env, SITE_URL: url.origin } : env);
  await next();
});
app.all("/api/*", (c) => api(c.req.raw, c.get("bindings"), c.executionCtx));
app.get("/robots.txt", (c) =>
  c.text(
    "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: " +
      c.get("bindings").SITE_URL +
      "/sitemap.xml\n",
  ),
);
app.get("/sitemap.xml", async (c) => {
  if (c.env.DEMO_MODE === "1") return c.body(null, 404);
  const entries = await sitemap(c.get("bindings"));
  return c.body(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      entries
        .map(
          ({ url }) =>
            "<url><loc>" + url.replaceAll("&", "&amp;") + "</loc></url>",
        )
        .join("") +
      "</urlset>",
    200,
    { "Content-Type": "application/xml; charset=utf-8" },
  );
});
function Head({ meta }) {
  const og = meta.openGraph;
  return (
    <>
      <title>{meta.title}</title>
      <meta name="description" content={meta.description} />
      <meta
        name="robots"
        content={meta.hidden ? "noindex, nofollow" : "index, follow"}
      />
      <link rel="canonical" href={meta.canonical} />
      {og &&
        Object.entries(openGraphTags(og)).map(([key, val]) => (
          <meta key={key} property={"og:" + key} content={val} />
        ))}
    </>
  );
}
app.get("/index.html", (c) => c.redirect("/", 301));
app.get("*", async (c) => {
  const env = c.get("bindings"),
    path = c.req.path,
    search = new URL(c.req.url).search;
  // Old event links must bypass both detail lookups and cached HTML.
  if (/^\/deneyim\/[^/]+\/?$/i.test(path)) return c.redirect("/deneyim", 301);
  const { route, params } = resolvePage(path);
  if (env.DEMO_MODE === "1" && route.path === "*") {
    const asset = await env.ASSETS.fetch(c.req.raw);
    if (asset.status !== 404) return asset;
  }
  const workshopId =
    route.path === "/rezervasyon"
      ? new URLSearchParams(search).get("atolye")
      : null;
  // Cache only public page shells. Private sessions and D1 details never enter this cache.
  const cacheable =
    env.LOCAL !== "1" &&
    env.DEMO_MODE !== "1" &&
    c.req.method === "GET" &&
    !route.kind &&
    !workshopId &&
    route.path !== "*" &&
    !route.metadata?.robots &&
    path === route.path;
  const cacheKey = cacheable
    ? new Request(
        env.SITE_URL + path + "?shell=" + import.meta.env.VITE_BUILD_ID,
      )
    : null;
  if (cacheKey) {
    const hit = await caches.default.match(cacheKey);
    if (hit) return hit;
  }
  const [template, item, workshop] = await Promise.all([
    env.ASSETS.fetch(new URL("/index.html", c.req.url)).then((r) => r.text()),
    route.kind ? content(env, route.kind, params.slug || params.id) : null,
    workshopId?.length <= 250
      ? env.DB.prepare(
          "SELECT id, json_extract(doc,'$.title') title FROM experiences WHERE id=? AND json_extract(doc,'$.isPublished') IS NOT 0",
        )
          .bind(workshopId)
          .first()
      : null,
  ]);
  const state = { item, workshop, site: env.SITE_URL, demo: env.DEMO_MODE === "1" };
  const meta = pageMeta(path, item, state.site);
  if (state.demo) meta.hidden = true;
  const head =
    renderToStaticMarkup(<Head meta={meta} />) +
    '<script type="application/json" id="page-data">' +
    JSON.stringify(state).replaceAll("<", "\\u003c") +
    "</script>";
  const body = renderToString(
    <StaticRouter location={path + search}>
      <App {...state} />
    </StaticRouter>,
  );
  if (
    !template.includes("<!--page-body-->") ||
    !template.includes("<!--page-head-->")
  )
    return c.body(null, 503);
  const response = c.html(
    template
      .replace("<!--page-head-->", () => head)
      .replace("<!--page-body-->", () => body),
    meta.missing ? 404 : 200,
    {
      "Cache-Control": meta.hidden
        ? "private,no-store"
        : cacheable
          ? "public,max-age=0,s-maxage=300"
          : "no-cache",
    },
  );
  if (cacheKey)
    c.executionCtx.waitUntil(caches.default.put(cacheKey, response.clone()));
  return response;
});
export default app;

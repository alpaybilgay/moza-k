import { Hono } from "hono";
import { StaticRouter } from "react-router";
import { renderToString, renderToStaticMarkup } from "react-dom/server.browser";
import { App, resolvePage, pageMeta } from "../src/routes";
import { detailPath, siteUrl } from "../src/lib/contentSeo.mjs";
import { scriptJson } from "../src/lib/seo.mjs";
import { api } from "./api.mjs";
import { publishedDocument, publishedListing, parseContent } from "./content-detail.mjs";
import { sanitizeBlogContent } from "./blog-content.mjs";
import sitemap, { escapeXml } from "./sitemap.mjs";

/**
 * @typedef {{ SITE_URL: string, MEDIA_URL: string, DEMO_MODE?: string, LOCAL?: string,
 * AUTH_SECRET: string, ASSETS: {fetch(input: Request | URL): Promise<Response>},
 * DB: {prepare(sql: string): { bind(...values: string[]): { first(): Promise<unknown> } }},
 * MEDIA: object }} Bindings
 * @type {Hono<{ Bindings: Bindings, Variables: {bindings: Bindings} }>}
 */
const app = new Hono();
function indexableHost(env, origin) {
  return env.DEMO_MODE !== "1" && env.LOCAL !== "1" && origin === siteUrl;
}

app.use("*", async (c, next) => {
  const env = c.env;
  const url = new URL(c.req.url);
  const hidden = !indexableHost(env, url.origin);
  if (hidden) c.header("X-Robots-Tag", "noindex, nofollow");
  if (env.DEMO_MODE === "1") c.header("Cache-Control", "private, no-store");
  if (env.LOCAL === "1" && !["127.0.0.1", "localhost"].includes(url.hostname))
    return c.body(null, 503);
  if (
    env.LOCAL !== "1" && env.DEMO_MODE !== "1" &&
    ["rhapsodosmozaik.com", "www.rhapsodosmozaik.com"].includes(url.hostname) &&
    url.origin !== siteUrl && ["GET", "HEAD"].includes(c.req.method) &&
    !url.pathname.startsWith("/api/")
  ) {
    c.header("X-Robots-Tag", undefined);
    return c.redirect(siteUrl + url.pathname + url.search, 301);
  }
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
  if (hidden) c.header("X-Robots-Tag", "noindex, nofollow");
  if (env.DEMO_MODE === "1") c.header("Cache-Control", "private, no-store");
});
app.all("/api/*", async (c) => {
  const response = await api(c.req.raw, c.get("bindings"));
  response.headers.set("Cache-Control", "private, no-store");
  return response;
});
app.get("/robots.txt", (c) =>
  c.text(
    "User-agent: *\nAllow: /\nDisallow: /api/\nAllow: /api/media/\n" +
      (indexableHost(c.env, new URL(c.req.url).origin) ? "Sitemap: " + siteUrl + "/sitemap.xml\n" : ""),
  ),
);
app.get("/sitemap.xml", async (c) => {
  if (!indexableHost(c.env, new URL(c.req.url).origin)) return c.body(null, 404);
  const entries = await sitemap(c.get("bindings"));
  return c.body(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      entries.map(({ url, lastmod }) =>
        "<url><loc>" + escapeXml(url) + "</loc>" +
        (lastmod ? "<lastmod>" + escapeXml(lastmod) + "</lastmod>" : "") + "</url>",
      ).join("") +
      "</urlset>",
    200,
    { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "no-cache" },
  );
});
function Head({ meta }) {
  return (
    <>
      <title>{meta.title}</title>
      {Object.entries(meta.names).map(([key, val]) =>
        <meta data-page-seo="" key={key} name={key} content={val} />)}
      {Object.entries(meta.properties).map(([key, val]) =>
        <meta data-page-seo="" key={key} property={key} content={val} />)}
      {meta.canonical && <link data-page-seo="" rel="canonical" href={meta.canonical} />}
      {meta.structured && <script data-page-seo="" type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: scriptJson(meta.structured) }} />}
    </>
  );
}
const publicPaths = new Set([
  "/",
  "/blog",
  "/deneyim",
  "/basinda",
  "/hakkinda",
]);
const shells = globalThis.__RH_SHELLS__ ?? {};
function htmlResponse(response) {
  const result = new Response(response.body, response);
  // Only the explicit Worker cache may reuse HTML, never an outer CDN cache.
  result.headers.set("Cache-Control", "private, no-store");
  return result;
}
app.get("/index.html", (c) => c.redirect("/" + new URL(c.req.url).search, 301));
app.get("*", async (c) => {
  const env = c.get("bindings");
  const { pathname: path, search, origin } = new URL(c.req.url);
  const hidden = !indexableHost(env, origin);
  const { route, params } = resolvePage(path);
  if (env.DEMO_MODE === "1" && route.path === "*") {
    const asset = await env.ASSETS.fetch(c.req.raw);
    if (asset.status !== 404) return asset;
  }
  const workshopId =
    route.path === "/rezervasyon"
      ? new URLSearchParams(search).get("atolye")
      : null;
  // Always check publication on D1 before any detail lookup. The exact document
  // versions the key across all PoPs, including edits, unpublishing and deletes.
  const doc = route.kind && params.slug
    ? await publishedDocument(env, route.kind, params.slug)
    : null;
  const item = parseContent(route.kind, doc);
  const preferredPath = route.kind ? item && detailPath(route.kind, item)
    : route.path !== "*" ? route.path : null;
  if (preferredPath && path !== preferredPath) {
    c.header("Cache-Control", "private, no-store");
    return c.redirect(preferredPath + search, 301);
  }
  const listing = route.listing ? await publishedListing(env, route.listing) : undefined;
  const cacheable =
    !hidden &&
    c.req.method === "GET" &&
    !search &&
    !c.req.header("Cookie") &&
    !c.req.header("Authorization") &&
    (publicPaths.has(path) || Boolean(item));
  const year = new Date().getUTCFullYear();
  let cacheKey;
  if (cacheable) {
    const versionedContent = doc || (listing && JSON.stringify(listing));
    const revision = versionedContent
      ? Array.from(
          new Uint8Array(
            await crypto.subtle.digest(
              "SHA-256",
              new TextEncoder().encode(versionedContent),
            ),
          ),
          (byte) => byte.toString(16).padStart(2, "0"),
        ).join("")
      : "static";
    cacheKey = new Request(
      siteUrl +
        path +
        "?shell=" +
        import.meta.env.VITE_BUILD_ID +
        "-" +
        year +
        "-" +
        revision,
    );
    const hit = await caches.default.match(cacheKey);
    if (hit) return htmlResponse(hit);
  }
  const [template, workshop] = await Promise.all([
    env.ASSETS.fetch(new URL("/index.html", c.req.url)).then((r) => r.text()),
    workshopId?.length <= 250
      ? env.DB.prepare(
          "SELECT id, json_extract(doc,'$.title') title FROM experiences WHERE id=? AND json_extract(doc,'$.isPublished') IS NOT 0",
        )
          .bind(workshopId)
          .first()
      : null,
  ]);
  if (route.kind === "blogs" && item) item.content = sanitizeBlogContent(item.content);
  const state = { dataPath: path, item, listing, workshop, hidden };
  const meta = pageMeta(path, item, hidden);
  const head =
    renderToStaticMarkup(<Head meta={meta} />) +
    '<script type="application/json" id="page-data">' +
    scriptJson(state) + "</script>";
  const body =
    (!search &&
      Object.hasOwn(shells, path) &&
      shells[path].replace("__RH_YEAR__", String(year))) ||
    renderToString(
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
    preferredPath ? 200 : 404,
    {
      "Cache-Control": cacheKey ? "public, max-age=300" : "private, no-store",
      ...(meta.names.robots.startsWith("noindex") ? { "X-Robots-Tag": meta.names.robots } : {}),
    },
  );
  if (cacheKey && response.ok && !response.headers.has("Set-Cookie")) {
    c.executionCtx.waitUntil(caches.default.put(cacheKey, response.clone()));
    return htmlResponse(response);
  }
  return response;
});
export default app;

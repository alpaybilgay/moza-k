import { Hono } from "hono";
import { StaticRouter } from "react-router";
import { renderToString, renderToStaticMarkup } from "react-dom/server.browser";
import { App, resolvePage, pageMeta } from "../src/routes";
import { api } from "./api.mjs";
import { content } from "./content-detail.mjs";
import sitemap from "./sitemap.mjs";

const app = new Hono();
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
        Object.entries({
          title: og.title,
          description: og.description,
          locale: og.locale,
          type: og.type,
          image: og.images[0].url,
          "image:width": og.images[0].width,
          "image:height": og.images[0].height,
          "image:alt": og.images[0].alt,
        }).map(([key, val]) => (
          <meta key={key} property={"og:" + key} content={val} />
        ))}
    </>
  );
}
app.get("/index.html", (c) => c.redirect("/", 301));
app.get("*", async (c) => {
  const env = c.get("bindings"),
    path = c.req.path;
  const { route, params } = resolvePage(path);
  const [template, item] = await Promise.all([
    env.ASSETS.fetch(new URL("/index.html", c.req.url)).then((r) => r.text()),
    route.kind ? content(env, route.kind, params.slug || params.id) : null,
  ]);
  const state = { item, site: env.SITE_URL };
  const meta = pageMeta(path, item, state.site);
  const head =
    renderToStaticMarkup(<Head meta={meta} />) +
    '<script type="application/json" id="page-data">' +
    JSON.stringify(state).replaceAll("<", "\\u003c") +
    "</script>";
  const body = renderToString(
    <StaticRouter location={path}>
      <App {...state} />
    </StaticRouter>,
  );
  return c.html(
    template
      .replace("<!--page-head-->", () => head)
      .replace("<!--page-body-->", () => body),
    meta.missing ? 404 : 200,
    {
      "Cache-Control": meta.hidden
        ? "private,no-store"
        : "public,max-age=0,s-maxage=30",
    },
  );
});
export default app;

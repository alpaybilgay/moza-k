import { auth, session, check, json } from "./security.mjs";
import { crud } from "./content.mjs";
import { media, bounded } from "./media.mjs";
import { visit, summary, google } from "./stats.mjs";
import { tripadvisor } from "./tripadvisor.mjs";
import { homeGallery } from "./home-gallery.mjs";
export async function api(req, env, ctx) {
  try {
    const url = new URL(req.url);
    const parts = url.pathname.slice(5).split("/").map(decodeURIComponent);
    const admin = parts[0] === "admin";
    if (admin) {
      parts.shift();
      check(await session(env, req), 401);
    }
    const [kind, id] = parts;
    if (req.method !== "GET") {
      // Trust the Worker request URL, never a forwarded host. Even trusted
      // origins must submit to themselves, not to another site alias.
      const allowed = url.origin === env.SITE_URL ||
        (url.protocol === "https:" && Array.isArray(env.ADDITIONAL_ORIGINS) &&
          env.ADDITIONAL_ORIGINS.includes(url.origin));
      check(
        allowed && req.headers.get("origin") === url.origin,
        403,
      );
      if (
        !["upload", "review-image"].includes(kind) ||
        req.headers.get("content-type")?.includes("application/json")
      ) {
        if (req.method !== "DELETE") {
          check(
            req.headers.get("content-type")?.split(";")[0] ===
              "application/json",
            415,
          );
          const blob = await bounded(req, admin ? 512000 : 16384);
          req = new Request(req.url, {
            method: req.method,
            headers: req.headers,
            body: blob,
          });
        }
      }
    }
    if (!admin && ["upload", "review-image", "media"].includes(kind))
      return await media(env, req, kind, parts.slice(1).join("/"));
    check(parts.length <= 2, 404);
    if (kind === "home-gallery") {
      check(!id, 404);
      return await homeGallery(env, req, admin);
    }
    if (!admin && kind === "auth") return await auth(env, req);
    if (!admin && kind === "visits") {
      if (env.DEMO_MODE === "1" && req.method === "POST") return json();
      return await visit(env, req);
    }
    if (admin && kind === "visits" && id === "summary" && req.method === "GET")
      return await summary(env.DB);
    if (kind === "seed" || kind === "import-old-site") check(false, 404);
    const reviewFeed = !admin && (
      kind === "google-reviews" ? google :
      kind === "tripadvisor-reviews" ? tripadvisor : null
    );
    if (reviewFeed)
      check(req.method === "GET" && !id && !url.search, 404);
    const cached =
      !admin && kind !== "testimonials" && req.method === "GET" && env.LOCAL !== "1" && env.DEMO_MODE !== "1" && !url.search;
    if (cached) {
      const hit = await caches.default.match(req);
      if (hit) return hit;
    }
    const result =
      reviewFeed
        ? await reviewFeed(env)
        : await crud(env, req, admin, kind, id);
    if (cached) {
      result.headers.set(
        "Cache-Control",
        "public,max-age=0,s-maxage=" + (reviewFeed ? 300 : 20),
      );
      ctx.waitUntil(caches.default.put(req, result.clone()));
    }
    return result;
  } catch (e) {
    const status =
      e.status ||
      (/UNIQUE constraint/.test(e.message)
        ? 409
        : e instanceof SyntaxError || e instanceof TypeError
          ? 400
          : 500);
    if (status === 500)
      console.error(
        "Worker API failure",
        e.name,
        new URL(req.url).pathname.split("/")[2],
      );
    return Response.json(
      { success: false, error: e.status ? e.message : "İşlem tamamlanamadı." },
      { status, headers: { "Cache-Control": "no-store" } },
    );
  }
}

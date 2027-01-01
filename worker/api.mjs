import { auth, session, check, json } from "./security.mjs";
import { crud } from "./content.mjs";
import { media, bounded } from "./media.mjs";
import { visit, summary, google } from "./stats.mjs";
import { tripadvisor } from "./tripadvisor.mjs";
import { tripadvisorEnabled } from "../src/lib/reviewSources.mjs";
import { webhook, syncedReviews, syncStatus } from "./review-sync.mjs";
import { homeGallery } from "./home-gallery.mjs";
export async function api(req, env) {
  try {
    const url = new URL(req.url);
    const hook = url.pathname.match(/^\/api\/webhooks\/apify\/(google|tripadvisor)$/);
    if (hook) {
      check(hook[1] !== "tripadvisor" || tripadvisorEnabled, 404);
      return await webhook(env, req, hook[1]);
    }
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
    if (admin && kind === "review-sync" && !id && req.method === "GET")
      return await syncStatus(env.DB, tripadvisorEnabled ? undefined : ["google"]);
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
      tripadvisorEnabled && kind === "tripadvisor-reviews" ? tripadvisor : null
    );
    if (reviewFeed)
      check(req.method === "GET" && !id && !url.search, 404);
    return reviewFeed
      ? await reviewFeed(env, await syncedReviews(env.DB, kind.split("-")[0]))
      : await crud(env, req, admin, kind, id);
  } catch (e) {
    const slugConflict = /SEO slug already reserved|UNIQUE constraint failed: blogs\.slug/.test(e.message);
    const status =
      e.status ||
      (slugConflict || /UNIQUE constraint/.test(e.message)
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
      { success: false, error: slugConflict ? "Bu URL adı başka bir içerik için ayrılmış." : e.status ? e.message : "İşlem tamamlanamadı." },
      { status, headers: { "Cache-Control": "no-store" } },
    );
  }
}

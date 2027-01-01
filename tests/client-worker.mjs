import { checkSeo } from "./seo.mjs";
import { checkPublicUpdates } from "./public-cache.mjs";
// Run after node scripts/build-client.mjs. No remote bindings or real credentials.
import assert from "node:assert/strict";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";
import { adminSQL } from "../scripts/admin.mjs";
import { derive } from "../src/lib/password.mjs";

const dir = "dist/rhapsodos_mozaik/";
const config = JSON.parse(fs.readFileSync(dir + "wrangler.json"));
const workerOrigin = config.vars.SITE_URL;
const origin = "https://rhapsodosmozaik.com";
assert.equal(config.account_id, "024e3a348a4a12c0a5c4ccb598fb1d99");
assert.equal(config.name, "rhapsodos-mozaik");
assert.equal(workerOrigin, "https://rhapsodos-mozaik.rhapsodosmozaik.workers.dev");
assert.equal(config.d1_databases.length, 1);
assert.equal(config.d1_databases[0].binding, "DB");
assert.equal(
  config.d1_databases[0].database_name,
  "rhapsodos-mozaik-production",
);
assert.equal(config.vars.DEMO_MODE, "0");
assert.equal(
  config.d1_databases[0].database_id,
  "d8e4042e-c40d-4aac-9642-2fe003a70e60",
);
assert.deepEqual(
  config.r2_buckets.map((b) => [b.binding, b.bucket_name]),
  [
    ["MEDIA", "rhapsodos-mozaik-media"],
    ["REVIEW_MEDIA", "rhapsodos-mozaik-review-private"],
  ],
);
const template = fs.readFileSync("dist/client/index.html", "utf8");
const secret = crypto.randomUUID();
let renders = 0;
const mf = new Miniflare(
  convertV4MiniflareOptions({
    modules: true,
    scriptPath: dir + "index.mjs",
    compatibilityDate: config.compatibility_date,
    compatibilityFlags: config.compatibility_flags,
    bindings: {
      ...config.vars,
      AUTH_SECRET: secret,
      APIFY_WEBHOOK_SECRET: crypto.randomUUID(),
      APIFY_API_TOKEN: crypto.randomUUID(),
    },
    d1Databases: ["DB"],
    r2Buckets: ["MEDIA", "REVIEW_MEDIA"],
    serviceBindings: {
      ASSETS: () => {
        renders++;
        return new Response(template);
      },
    },
    outboundService: () => new Response(null, { status: 403 }),
  }),
);
try {
  const db = await mf.getD1Database("DB");
  const email = "test@example.invalid",
    password = crypto.randomUUID();
  const schema = new DatabaseSync(":memory:");
  for (const file of fs
    .readdirSync("migrations")
    .filter((f) => f.endsWith(".sql"))
    .sort())
    schema.exec(fs.readFileSync("migrations/" + file, "utf8"));
  for (const { sql } of schema
    .prepare(
      "SELECT sql FROM sqlite_schema WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%' ORDER BY rowid",
    )
    .all())
    await db.prepare(sql).run();
  schema.close();
  await db
    .prepare((await adminSQL(email, password, secret)).split(";")[0])
    .run();
  async function request(path, status = 200, options = {}) {
    const res = await mf.dispatchFetch(origin + path, options);
    assert.equal(res.status, status, path + " status " + res.status);
    assert.match(res.headers.get("cache-control") || "", /no-store/);
    return res;
  }
  const html = async (path, opts) => (await request(path, 200, opts)).text();
  const cached = async (path) => {
    const first = await html(path);
    assert.ok(!first.includes("__RH_YEAR__") && first.includes("page-data"));
    await new Promise((resolve) => setTimeout(resolve, 80));
    const before = renders;
    assert.ok(first === (await html(path)));
    assert.equal(renders, before, path + " cache miss");
  };
  await cached("/");
  for (const path of [
    "/",
    "/admin/login",
    "/yorumlar",
    "/blog",
    "/deneyim",
    "/hakkinda",
    "/basinda",
  ]) {
    assert.ok(
      (await html(path)) === (await html(path + "?ssr=1")),
      path + " prerender mismatch",
    );
  }
  for (const [path, headers] of [
    ["/", { cookie: "rh_session=x" }],
    ["/", { authorization: "Bearer test" }],
    ["/?ref=test"],
    ["/yorumlar"],
    ["/admin"],
    ["/admin/login"],
    ["/iletisim"],
    ["/rezervasyon"],
  ]) {
    const before = renders;
    await html(path, { headers });
    await html(path, { headers });
    assert.equal(renders, before + 2, path);
  }
  console.log(
    "PASS HTML cache hit, cookie, authorization, query, admin and form exclusions",
  );
  const post = (body, site = origin) => ({
    method: "POST",
    headers: { origin: site, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const proof = await derive(email, password);
  const apex = origin;
  const www = "https://www.rhapsodosmozaik.com";
  for (const site of [apex, www]) {
    const endpoint = site + "/api/auth";
    const login = await mf.dispatchFetch(endpoint, post({ email, proof }, site));
    assert.equal(login.status, 200, site);
    const set = login.headers.get("set-cookie");
    assert.ok(set.includes("Secure") && set.includes("HttpOnly") &&
      set.includes("SameSite=Strict") && !/domain=/i.test(set));
    const cookie = set.split(";")[0];
    const session = (method, from) => mf.dispatchFetch(endpoint, {
      method, headers: { cookie, origin: from },
    });
    assert.equal((await session("DELETE", site === www ? apex : www)).status, 403);
    assert.equal((await session("GET", site)).status, 200);
    assert.equal((await session("DELETE", site)).status, 200);
    assert.equal((await session("GET", site)).status, 401);
  }
  for (const [site, from] of [
    [apex, www], [www, apex], [apex, workerOrigin], [workerOrigin, apex],
    [apex, null], [apex, "null"], [apex, "https://example.invalid"],
    ...["http://rhapsodosmozaik.com", apex + ":8443", apex + ".example.invalid",
      "https://other.rhapsodosmozaik.com"].map(site => [site, site]),
  ]) {
    const options = post({ email, proof }, from);
    if (from === null) delete options.headers.origin;
    options.headers["x-forwarded-host"] = "rhapsodosmozaik.com";
    const denied = await mf.dispatchFetch(site + "/api/auth", options);
    assert.equal(denied.status, 403, site + " from " + from);
    assert.ok(!denied.headers.has("set-cookie"));
  }
  console.log("PASS custom domains, host-only sessions, logout and CSRF isolation");
  await request(
    "/api/auth",
    403,
    post({ email, proof }, "https://example.invalid"),
  );
  await request("/api/auth", 401, post({ email, proof: "0".repeat(64) }));
  const login = await request("/api/auth", 200, post({ email, proof }));
  const set = login.headers.get("set-cookie");
  assert.ok(
    ["Secure", "HttpOnly", "SameSite=Strict", "Path=/"].every((s) =>
      set.includes(s),
    ) && !set.includes("Domain="),
  );
  const headers = { origin, cookie: set.split(";")[0] };
  await request("/api/auth", 200, { headers });
  const blog = {
    _id: "abc",
    title: "First title",
    published: true,
    slug: "test",
    image: "/rhapsodos_original.jpg",
    content: "<script>evil()</script><p>Body</p>",
  };
  const update = () =>
    db
      .prepare("INSERT OR REPLACE INTO blogs(doc) VALUES(?)")
      .bind(JSON.stringify(blog))
      .run();
  await update();
  await cached("/blog/test");
  assert.ok(!(await html("/blog/test")).includes("evil()"));
  blog.title = "Changed title";
  await update();
  assert.ok((await html("/blog/test")).includes(blog.title));
  await request("/api/admin/blogs/abc", 200, {
    method: "PATCH",
    headers: { ...headers, "content-type": "application/json" },
    body: "{}",
  });
  const legacySitemap = await (await mf.dispatchFetch(origin + "/sitemap.xml")).text();
  assert.ok(legacySitemap.includes(origin + "/blog/test</loc></url>"));
  blog.published = false;
  await update();
  await request("/blog/test", 404);
  console.log("PASS blog sanitization, cache hit, edit and unpublish");
  await request("/api/webhooks/apify/google", 401, post({}));
  await request("/api/webhooks/apify/tripadvisor", 401, post({}));
  const tripFeed = async () => (await (await request("/api/tripadvisor-reviews")).json()).reviews;
  assert.deepEqual(await tripFeed(), []);
  for (let i = 1; i <= 11; i++)
    await db.prepare("INSERT INTO external_reviews VALUES('tripadvisor',?,?,1,0,?)")
      .bind(String(i), i, JSON.stringify({id: String(i), source:"tripadvisor", comment:"Test "+i, author:"Visitor", rating:5, date:"16 Temmuz 2025", replies:[]})).run();
  assert.deepEqual((await tripFeed()).map(item=>item.id), Array.from({length:10}, (_,i)=>String(11-i)));
  console.log("PASS Tripadvisor endpoint, empty feed, webhook denial and 10 newest");
  for (const comment of ["Before Google", "After Google"]) {
    await db
      .prepare(
        "INSERT OR REPLACE INTO external_reviews VALUES('google','sample',1,1,0,?)",
      )
      .bind(JSON.stringify({ id: "sample", comment }))
      .run();
    const feed = await (await request("/api/google-reviews")).json();
    assert.equal(feed.reviews[0].comment, comment);
  }
  console.log("PASS Google feed refresh without external calls");
  await checkSeo({ request, mf, headers, origin, workerOrigin });
  await checkPublicUpdates({ request, cached, headers, origin });
  await request("/api/auth", 200, { headers, method: "DELETE" });
  await request("/api/auth", 401, { headers });
  console.log(
    "PASS HTTPS session, logout, CSRF, Google API and webhook denial",
  );
} finally {
  await mf.dispose();
}

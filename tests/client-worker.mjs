// Run after WORKER_CONFIG=wrangler.client.jsonc npm run build. No remote bindings or real credentials.
import assert from "node:assert/strict";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";
import { adminSQL } from "../scripts/admin.mjs";
import { derive } from "../src/lib/password.mjs";

const dir = "dist/rhapsodos_mozaik/";
const config = JSON.parse(fs.readFileSync(dir + "wrangler.json"));
const origin = config.vars.SITE_URL;
assert.equal(config.account_id, "024e3a348a4a12c0a5c4ccb598fb1d99");
assert.equal(config.name, "rhapsodos-mozaik");
assert.equal(origin, "https://rhapsodos-mozaik.rhapsodosmozaik.workers.dev");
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
  const post = (body, site = origin) => ({
    method: "POST",
    headers: { origin: site, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const proof = await derive(email, password);
  const apex = "https://rhapsodosmozaik.com";
  const www = "https://www.rhapsodosmozaik.com";
  for (const site of [apex, www, origin]) {
    const endpoint = site + "/api/auth";
    const login = await mf.dispatchFetch(
      endpoint,
      post({ email, proof }, site),
    );
    assert.equal(login.status, 200, site);
    const set = login.headers.get("set-cookie");
    assert.ok(
      set.includes("Secure") &&
        set.includes("HttpOnly") &&
        set.includes("SameSite=Strict") &&
        !/domain=/i.test(set),
    );
    const cookie = set.split(";")[0];
    const session = (method, from) =>
      mf.dispatchFetch(endpoint, {
        method,
        headers: { cookie, origin: from },
      });
    assert.equal(
      (await session("DELETE", site === www ? apex : www)).status,
      403,
    );
    assert.equal((await session("GET", site)).status, 200);
    assert.equal((await session("DELETE", site)).status, 200);
    assert.equal((await session("GET", site)).status, 401);
  }
  for (const [site, from] of [
    [apex, www, origin],
    [www, apex],
    [apex, origin],
    [origin, apex],
    [apex, null],
    [apex, "null"],
    [apex, "https://example.invalid"],
    ...[
      "http://rhapsodosmozaik.com",
      apex + ":8443",
      apex + ".example.invalid",
      "https://other.rhapsodosmozaik.com",
    ].map((site) => [site, site]),
  ]) {
    const options = post({ email, proof }, from);
    if (from === null) delete options.headers.origin;
    options.headers["x-forwarded-host"] = "rhapsodosmozaik.com";
    const denied = await mf.dispatchFetch(site + "/api/auth", options);
    assert.equal(denied.status, 403, site + " from " + from);
    assert.ok(!denied.headers.has("set-cookie"));
  }
  console.log(
    "PASS custom domains, host-only sessions, logout and CSRF isolation",
  );
} finally {
  await mf.dispose();
}

import fs from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
if (fs.existsSync(".env.release")) process.loadEnvFile(".env.release");
const {
  CLOUDFLARE_ACCOUNT_ID: account_id,
  WORKER_NAME: name,
  SITE_URL,
  D1_DATABASE_ID: database_id,
  D1_DATABASE_NAME: database_name,
  R2_BUCKET_NAME: bucket_name,
  R2_REVIEW_BUCKET_NAME: review_bucket,
  MEDIA_URL,
  RELEASE_SECRETS_FILE,
  DEMO_MODE = "0",
  IMAGE_HOSTS = "images.unsplash.com",
  GOOGLE_PLACE_ID = "",
} = process.env;
const config = "wrangler.production.jsonc";
const mode = process.argv[2];
assert.ok(
  ["configure", "dry-run", "deploy"].includes(mode),
  "Use configure, dry-run or deploy",
);
assert.match(
  account_id || "",
  /^[a-f0-9]{32}$/i,
  "Missing or invalid account ID",
);
assert.match(
  database_id || "",
  /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i,
  "Missing or invalid database ID",
);
for (const value of [name, database_name, bucket_name, review_bucket]) {
  assert.match(value || "", /^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/);
  assert.ok(!value.startsWith("rhapsodos-local"), "Local resource name");
}
assert.notEqual(
  review_bucket,
  bucket_name,
  "Review uploads require a separate private bucket",
);
for (const value of MEDIA_URL === "/api/media" ? [SITE_URL] : [SITE_URL, MEDIA_URL]) {
  const url = new URL(value);
  assert.ok(
    url.protocol === "https:" &&
      url.origin === value &&
      url.hostname.includes(".") &&
      !/\.(invalid|test|localhost|local)$/.test(url.hostname),
    "Expected HTTPS origin without path",
  );
}
assert.ok(
  IMAGE_HOSTS.split(",").every((host) => /^[a-z0-9.-]+\.[a-z]{2,}$/.test(host)),
);
const out = JSON.parse(fs.readFileSync("wrangler.jsonc"));
assert.ok(["0", "1"].includes(DEMO_MODE), "Invalid DEMO_MODE");
const demo = DEMO_MODE === "1";
Object.assign(out, {
  name,
  account_id,
  vars: { SITE_URL, MEDIA_URL, IMAGE_HOSTS, GOOGLE_PLACE_ID, ...(demo ? { DEMO_MODE } : {}) },
  secrets: { required: ["AUTH_SECRET"] },
  r2_buckets: [
    { binding: "MEDIA", bucket_name },
    { binding: "REVIEW_MEDIA", bucket_name: review_bucket },
  ],
  d1_databases: [
    { binding: "DB", database_name, database_id, migrations_dir: "migrations" },
  ],
});
if (demo) out.assets.run_worker_first = true;
out.workers_dev = SITE_URL.endsWith(".workers.dev");
fs.writeFileSync(config, JSON.stringify(out, null, 2), { mode: 0o600 });
if (mode !== "configure") {
  const secretArgs = [];
  if (RELEASE_SECRETS_FILE) {
    const secrets = JSON.parse(fs.readFileSync(RELEASE_SECRETS_FILE, "utf8"));
    assert.ok(typeof secrets.AUTH_SECRET === "string" && secrets.AUTH_SECRET.length >= 32,
      "Release secrets file is missing AUTH_SECRET");
    secretArgs.push("--secrets-file", RELEASE_SECRETS_FILE);
  }
  execFileSync(process.execPath, ["node_modules/vite/bin/vite.js", "build"], {
    stdio: "inherit",
    env: { ...process.env, WORKER_CONFIG: config },
  });
  const output = "dist/" + name.replaceAll("-", "_") + "/wrangler.json";
  const built = JSON.parse(fs.readFileSync(output));
  assert.equal(built.name, name);
  assert.equal(built.vars.SITE_URL, SITE_URL);
  assert.equal(built.vars.MEDIA_URL, MEDIA_URL);
  assert.equal(built.d1_databases[0].database_id, database_id);
  assert.equal(built.r2_buckets[0].bucket_name, bucket_name);
  assert.deepEqual(built.r2_buckets[1], {
    binding: "REVIEW_MEDIA",
    bucket_name: review_bucket,
  });
  assert.ok(!built.vars.LOCAL);
  if (demo) {
    assert.equal(built.vars.DEMO_MODE, "1");
    assert.equal(built.assets.run_worker_first, true);
    assert.equal(built.preview_urls, false);
  }
  const wrangler = (args, options = { stdio: "inherit" }) =>
    execFileSync(process.execPath, ["node_modules/wrangler/bin/wrangler.js", ...args], options);
  wrangler([
    "deploy",
    "--dry-run",
    "--no-experimental-provision",
    "--no-experimental-auto-create",
    "--config", output,
    ...secretArgs,
  ]);
  if (mode === "deploy") {
    assert.equal(
      process.env.CONFIRM_WORKER,
      name,
      "Set CONFIRM_WORKER to the reviewed Worker name",
    );
    if (!secretArgs.length) {
      const secrets = JSON.parse(wrangler(
        ["secret", "list", "--format", "json", "--config", config],
        { encoding: "utf8" },
      ));
      assert.ok(secrets.some((s) => s.name === "AUTH_SECRET"), "AUTH_SECRET missing");
    }
    wrangler([
      "deploy",
      "--no-experimental-provision",
      "--no-experimental-auto-create",
      "--config", output,
      ...secretArgs,
    ]);
  }
}

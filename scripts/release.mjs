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
for (const value of [SITE_URL, MEDIA_URL]) {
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
Object.assign(out, {
  name,
  account_id,
  vars: { SITE_URL, MEDIA_URL, IMAGE_HOSTS, GOOGLE_PLACE_ID },
  secrets: { required: ["AUTH_SECRET"] },
  r2_buckets: [
    { binding: "MEDIA", bucket_name },
    { binding: "REVIEW_MEDIA", bucket_name: review_bucket },
  ],
  d1_databases: [
    { binding: "DB", database_name, database_id, migrations_dir: "migrations" },
  ],
});
out.workers_dev = SITE_URL.endsWith(".workers.dev");
fs.writeFileSync(config, JSON.stringify(out, null, 2), { mode: 0o600 });
if (mode !== "configure") {
  execFileSync("npm", ["run", "build"], {
    stdio: "inherit",
    env: { ...process.env, WORKER_CONFIG: config },
  });
  const output = "dist/" + name.replaceAll("-", "_") + "/wrangler.json";
  const built = JSON.parse(fs.readFileSync(output));
  assert.equal(built.name, name);
  assert.equal(built.vars.SITE_URL, SITE_URL);
  assert.equal(built.d1_databases[0].database_id, database_id);
  assert.equal(built.r2_buckets[0].bucket_name, bucket_name);
  assert.deepEqual(built.r2_buckets[1], {
    binding: "REVIEW_MEDIA",
    bucket_name: review_bucket,
  });
  assert.ok(!built.vars.LOCAL);
  const wrangler = (args) =>
    execFileSync("node_modules/.bin/wrangler", [...args, "--config", output], {
      stdio: "inherit",
    });
  wrangler([
    "deploy",
    "--dry-run",
    "--no-experimental-provision",
    "--no-experimental-auto-create",
  ]);
  if (mode === "deploy") {
    const secrets = JSON.parse(
      execFileSync(
        "node_modules/.bin/wrangler",
        ["secret", "list", "--format", "json", "--config", config],
        { encoding: "utf8" },
      ),
    );
    assert.ok(
      secrets.some((s) => s.name === "AUTH_SECRET"),
      "AUTH_SECRET missing",
    );
    assert.equal(
      process.env.CONFIRM_WORKER,
      name,
      "Set CONFIRM_WORKER to the reviewed Worker name",
    );
    wrangler([
      "deploy",
      "--no-experimental-provision",
      "--no-experimental-auto-create",
    ]);
  }
}

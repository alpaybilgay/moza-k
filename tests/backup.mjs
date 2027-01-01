import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";

mkdirSync("private-data", { recursive: true, mode: 0o700 });
const root = path.resolve(mkdtempSync(path.join("private-data", "restore-")));
const source = path.join(root, "source");
const target = path.join(root, "target");
const backup = path.join(root, "backup.sql");
const config = JSON.parse(readFileSync("wrangler.jsonc", "utf8"));
assert.equal(config.d1_databases[0].database_id, "local-only");
const d1Config = {
  name: "rhapsodos-local-backup-test",
  compatibility_date: config.compatibility_date,
  d1_databases: [
    { ...config.d1_databases[0], migrations_dir: path.resolve("migrations") },
  ],
};
for (const dir of [source, target]) {
  mkdirSync(dir);
  writeFileSync(path.join(dir, "wrangler.json"), JSON.stringify(d1Config));
}
const d1 = (command, store, ...args) =>
  execFileSync(
    process.execPath,
    [
      path.resolve("node_modules/wrangler/bin/wrangler.js"),
      "d1",
      ...command.split(" "),
      "DB",
      "--local",
      "--config",
      "wrangler.json",
      ...args,
    ],
    { cwd: store, encoding: "utf8" },
  );
const execute = (store, sql) =>
  JSON.parse(d1("execute", store, "--json", "--command", sql))[0].results;

d1("migrations apply", source);
execute(
  source,
  `INSERT INTO visits(doc)
  VALUES ('{"_id":"fixture","path":"/","visitedAt":"2026-12-16T21:01:00.000Z"}')`,
);
execute(
  source,
  `INSERT INTO media(key,url,mime,bytes,created,owner,storage)
  VALUES ('reviews/fixture.png','/api/media/reviews/fixture.png','image/png',10,'2026-12-16',NULL,'private')`,
);
execute(
  source,
  `INSERT INTO blogs(doc) VALUES ('{"_id":"backup-blog","slug":"eski-adres","published":true}');
   UPDATE blogs SET doc=json_set(doc,'$.slug','yeni-adres') WHERE id='backup-blog'`,
);
d1("export", source, "--output", backup);
const checksum = createHash("sha256")
  .update(readFileSync(backup))
  .digest("hex");

execute(source, "DELETE FROM visits");
d1("execute", target, "--file", backup, "--json");
assert.deepEqual(execute(target, "SELECT id FROM visits"), [{ id: "fixture" }]);
assert.deepEqual(execute(target, "SELECT day,path,n FROM daily"), [
  { day: "2026-12-17", path: "/", n: 1 },
]);
assert.deepEqual(execute(target, "SELECT storage FROM media"), [
  { storage: "private" },
]);
assert.deepEqual(execute(target, "PRAGMA foreign_key_check"), []);
assert.deepEqual(execute(target, "SELECT slug FROM content_slugs WHERE content_id='backup-blog' ORDER BY slug"), [
  { slug: "eski-adres" },
  { slug: "yeni-adres" },
]);
execute(
  target,
  `INSERT INTO visits(doc)
  VALUES ('{"_id":"new","path":"/","visitedAt":"2026-12-16T21:02:00.000Z"}')`,
);
assert.deepEqual(execute(target, "SELECT n FROM daily"), [{ n: 2 }]);
assert.deepEqual(execute(source, "SELECT id FROM visits"), []);
console.log(
  "PASS local D1 SQL backup, separate restore, trigger and foreign key checks",
  checksum,
);

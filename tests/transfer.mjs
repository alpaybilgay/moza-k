import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
const label = "test-" + crypto.randomUUID();
const dir = "private-data/" + label + "/";
fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
const db = new DatabaseSync(":memory:");
db.exec("PRAGMA foreign_keys=ON");
for (const file of fs.readdirSync("migrations").sort())
  db.exec(fs.readFileSync("migrations/" + file, "utf8"));
const createdAt = "2020-01-02T00:00:00.123Z";
const manifest = {};
for (const [name, data] of Object.entries({
  adminusers: { email: "test@example.invalid", password: "excluded" },
  blogs: {
    slug: "a-b",
    published: true,
    content: "Çanakkale'nin test içeriği; --",
    image: "https://example.invalid/path?q=1",
  },
  pressitems: { isPublished: false, url: "#" },
  experiences: { images: ["/first", "/second"] },
  workshops: { imageUrl: "/test", category: "T", isPublished: false },
  testimonials: {
    approved: true,
    replies: [{ _id: "reply", author: "Test", text: "Yanıt", date: "2020" }],
  },
  sitesettings: { key: "test", value: { x: false } },
  visits: { visitedAt: createdAt, path: "/test" },
})) {
  const raw =
    JSON.stringify({
      _id: crypto.randomUUID().replaceAll("-", "").slice(0, 24),
      createdAt,
      ...data,
    }) + "\n";
  fs.writeFileSync(dir + name + ".ndjson", raw);
  manifest[name] = {
    count: 1,
    sha256: createHash("sha256").update(raw).digest("hex"),
  };
}
fs.writeFileSync(dir + "manifest.json", JSON.stringify(manifest));
const prepare = () =>
  execFileSync(process.execPath, ["scripts/transfer.mjs", "prepare", label], {
    stdio: "pipe",
  });
prepare();
prepare();
const sql = fs.readFileSync(dir + "import.sql", "utf8");
assert.ok(!sql.includes('excluded"'));
db.exec(sql);
db.exec(sql);
for (const query of fs
  .readFileSync(dir + "verify.sql", "utf8")
  .split(";")
  .filter((s) => s.includes(" AS matches FROM ")))
  assert.equal(db.prepare(query).get().matches, 1);
assert.equal(db.prepare("SELECT sum(n) n FROM daily").get().n, 1);
assert.equal(db.prepare("PRAGMA foreign_key_check").all().length, 0);
assert.equal(
  JSON.parse(
    db.prepare("SELECT doc FROM testimonials WHERE id='reply'").get().doc,
  ).comment,
  "Yanıt",
);
assert.equal(
  JSON.parse(db.prepare("SELECT doc FROM blogs").get().doc).createdAt,
  createdAt,
);
db.exec("UPDATE blogs SET doc=json_set(doc,'$.title','local')");
assert.throws(() => db.exec(sql), /NOT NULL/);
fs.appendFileSync(dir + "blogs.ndjson", "\n");
assert.throws(prepare);
console.log(
  "PASS 8 fixture collections, repeat import, counts, relations, dates, changes and corruption",
);

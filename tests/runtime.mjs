import assert from "node:assert/strict";
import fs from "node:fs";
import { derive } from "../src/lib/password.mjs";
const base =
  process.env.ISOLATED_TEST === "1"
    ? "http://127.0.0.1:8791"
    : "http://127.0.0.1:4173";
const { email, password } = JSON.parse(
  fs.readFileSync("private-data/test.json"),
);
let cookie = "";
async function call(
  path,
  method = "GET",
  body,
  expected = 200,
  user = true,
  origin = base,
) {
  const headers = { origin };
  if (user && cookie) headers.cookie = cookie;
  if (body && !(body instanceof FormData)) {
    headers["content-type"] = "application/json";
    body = JSON.stringify(body);
  }
  const res = await fetch(base + "/api/" + path, { headers, method, body });
  const data = await res.json();
  assert.equal(
    res.status,
    expected,
    method + " " + path + " " + res.status + " " + (data.error || ""),
  );
  if (path === "auth" && method === "POST" && res.ok) {
    const header = res.headers.get("set-cookie");
    assert.match(header, /HttpOnly/i);
    assert.match(header, /SameSite=Strict/i);
    cookie = header.split(";")[0];
  }
  return data;
}
for (const endpoint of [
  "admin/blogs",
  "admin/experiences",
  "admin/press",
  "admin/testimonials",
  "admin/review-sync",
  "admin/visits/summary",
  "upload",
  "admin/import-old-site",
])
  await call(endpoint, "GET", undefined, 401);
await call("seed", "GET", undefined, 404);
await call("auth", "POST", { email, proof: "0".repeat(64) }, 401);
await call("auth", "POST", { email, proof: await derive(email, password) });
await call("auth");
assert.deepEqual((await call("admin/review-sync")).feeds.map(f => f.source), ["google", "tripadvisor"]);
await call("webhooks/apify/google", "GET", undefined, 405, false);
await call("webhooks/apify/tripadvisor", "GET", undefined, 405, false);
assert.deepEqual((await call("tripadvisor-reviews")).reviews, []);
await call("admin/blogs", "POST", {}, 403, true, "https://example.invalid");
console.log("PASS login, session cookie, unauthorized routes, CSRF");
const title = "Test " + crypto.randomUUID(),
  image = "/rhapsodos-logo.webp";
for (const [key, name, fields, patch] of [
  [
    "blogs",
    "blog",
    {
      title,
      image,
      excerpt: "Test",
      content: "<p>Merhaba</p><script>bad()</script>",
      published: false,
    },
    { published: true },
  ],
  [
    "press",
    "pressItem",
    { title, image, source: "Test", excerpt: "Test", isPublished: false },
    { isPublished: true },
  ],
  [
    "experiences",
    "experience",
    {
      title,
      image,
      subtitle: "Test",
      description: "Test",
      duration: "1",
      capacity: "1",
    },
    { tags: ["Test"] },
  ],
  ["settings", "setting", { key: title, value: 0 }, { value: 42 }],
]) {
  const path = "admin/" + key;
  const doc = (await call(path, "POST", fields))[name],
    id = doc._id;
  assert.ok((await call(path))[key].some((r) => r._id === id));
  if (key === "blogs" || key === "press")
    assert.ok(!(await call(key))[key].some((r) => r._id === id));
  if (key === "blogs")
    assert.equal((await fetch(base + "/blog/" + doc.slug)).status, 404);
  const updated = (await call(path + "/" + id, "PATCH", patch))[name];
  for (const prop in patch) assert.deepEqual(updated[prop], patch[prop]);
  if (key !== "settings")
    assert.ok((await call(key))[key].some((r) => r._id === id));
  if (key === "press") {
    const other = (await call(path, "POST", { title, image, order: 2 })).pressItem;
    await call(path + "/" + id, "PATCH", { order: 1 });
    const ids = (await call("press")).press.map(item => item._id);
    assert.ok(ids.indexOf(id) < ids.indexOf(other._id));
    await call(path + "/" + id, "PATCH", { order: 3 });
    const reordered = (await call("press")).press.map(item => item._id);
    assert.ok(reordered.indexOf(id) > reordered.indexOf(other._id));
    await call(path + "/" + other._id, "DELETE");
  }
  if (key === "experiences") {
    for (const suffix of [id, id + "/?from=old"]) {
      const res = await fetch(base + "/deneyim/" + suffix, { redirect: "manual" });
      assert.equal(res.status, 301);
      assert.equal(res.headers.get("location"), "/deneyim/" + doc.slug + (suffix.includes("?") ? "?from=old" : ""));
    }
    assert.equal((await fetch(base + "/deneyim/missing")).status, 404);
    assert.equal((await fetch(base + "/deneyim/" + doc.slug)).status, 200);
  }
  if (key === "blogs") {
    const url = "/blog/" + doc.slug;
    const res = await fetch(base + url),
      html = await res.text();
    assert.equal(res.status, 200);
    assert.ok(html.includes("<title>" + title));
    assert.ok(html.includes('rel="canonical" href="https://rhapsodosmozaik.com' + url + '"'));
    assert.match(html, /<h1[^>]*>[^<]*Test /);
    assert.ok(html.includes("application/ld+json") && html.includes("BlogPosting"));
    assert.ok(!html.includes("<script>bad()"));
    assert.equal((await fetch(base + "/sitemap.xml")).status, 404);
  }
  await call(path + "/" + id, "DELETE");
  await call(path + "/" + id, "GET", undefined, 404);
  console.log("PASS CRUD and visibility", key);
}
const upload = async (path, valid = true) => {
  const form = new FormData();
  form.set(
    "file",
    new File(
      [valid ? fs.readFileSync("public/rhapsodos-logo.webp") : "invalid"],
      "test.webp",
      { type: "image/webp" },
    ),
  );
  return (await call(path, "POST", form, valid ? 200 : 415, path === "upload"))
    .url;
};
await call("upload", "POST", { url: "http://localhost/" }, 403);
await upload("upload", false);
const url = await upload("upload");
assert.ok((await call("upload")).images.includes(url));
assert.deepEqual(
  Buffer.from(await (await fetch(base + url)).arrayBuffer()),
  fs.readFileSync("public/rhapsodos-logo.webp"),
);
const guest = (await call("admin/testimonials", "POST", { image: url }))
  .testimonial;
await call("admin/testimonials/" + guest._id, "DELETE");
const pending = async () => (await call("admin/testimonials/count")).count;
const initialCount = await pending();
const submitText = async (reviewId) => (await call("testimonials", "POST", {
  author: "Test", comment: "Visible immediately", reviewId,
}, 200, false)).testimonial;
for (const reviewId of ["google-1735689600-0", "google-apify-id-existing"]) {
  await call("testimonials", "POST", { reviewId, author: "Test", comment: "Rejected" }, 403, false);
  await call("admin/testimonials", "POST", { reviewId, comment: "Rejected" }, 400);
}
assert.equal(await pending(), initialCount);
const textReview = await submitText();
const textPath = "admin/testimonials/" + textReview._id;
const publicText = async () => (await call("testimonials", "GET", undefined, 200, false))
  .testimonials.find(item => item._id === textReview._id);
assert.equal(textReview.status, "pending");
assert.equal((await publicText()).comment, textReview.comment);
assert.equal(await pending(), initialCount + 1);
const pendingReply = await submitText(textReview._id);
assert.equal((await publicText()).replies[0]._id, pendingReply._id);
await call(textPath, "PATCH", { status: "approved" });
assert.equal(await pending(), initialCount + 1);
assert.equal((await publicText()).status, "approved");
const replyPath = "admin/testimonials/" + pendingReply._id;
await call(replyPath, "PATCH", { status: "rejected" });
await call(replyPath, "GET", undefined, 404);
assert.equal((await publicText()).replies.length, 0);
assert.equal(await pending(), initialCount);
await call(textPath, "DELETE");
console.log("PASS immediate publication, pending count, approval and permanent rejection");
const photo = await upload("review-image");
assert.equal((await fetch(base + photo)).status, 404);
assert.equal((await fetch(base + photo, { headers: { cookie } })).status, 200);
assert.ok(!(await call("upload")).images.includes(photo));
console.log(
  "PASS R2 bytes, list, guestbook, upload validation, external host block",
);
const review = (
  await call(
    "testimonials",
    "POST",
    {
      author: "Test",
      comment: "Test",
      image: photo,
      status: "approved",
      approved: true,
    },
    200,
    false,
  )
).testimonial;
assert.equal(review.status, "pending");
assert.equal((await fetch(base + photo)).status, 404);
const find = async () =>
  (await call("testimonials")).testimonials.find((r) => r._id === review._id);
assert.ok(!(await find()));
const path = "admin/testimonials/" + review._id;
await call(path, "PATCH", { status: "approved" });
const publishedPhoto = await fetch(base + photo);
assert.equal(publishedPhoto.status, 200);
assert.match(publishedPhoto.headers.get("cache-control"), /no-store/);
assert.deepEqual(
  Buffer.from(await publishedPhoto.arrayBuffer()),
  fs.readFileSync("public/rhapsodos-logo.webp"),
);
const reply = (
  await call(
    "testimonials",
    "POST",
    { reviewId: review._id, author: "Test", comment: "reply" },
    200,
    false,
  )
).testimonial;
assert.equal((await find()).replies[0].text, "reply");
await call("admin/testimonials/" + reply._id, "PATCH", { status: "approved" });
assert.equal((await find()).replies[0].text, "reply");
await call(path, "PATCH", { comment: "Edited" });
assert.equal((await find()).comment, "Edited");
await call("admin/testimonials", "POST", { reviewId: review._id, comment: "Admin reply" });
assert.equal((await find()).replies.at(-1).text, "Admin reply");
await call(path, "PATCH", { status: "rejected" });
assert.ok(!(await find()));
assert.equal((await fetch(base + photo)).status, 404);
await call(path, "GET", undefined, 404);
await call("admin/testimonials/" + reply._id, "GET", undefined, 404);
console.log("PASS moderation, reply approval, cascade");
const total = async () =>
  (await call("admin/visits/summary")).summary.totalCount;
const before = await total();
const event = { id: crypto.randomUUID(), path: "/hakkinda" };
await Promise.all([
  call("visits", "POST", event),
  call("visits", "POST", event),
]);
await call("visits", "POST", event);
await call("visits", "POST", { ...event, path: "/admin" }, 400);
await call("visits", "POST", { ...event, id: "invalid" }, 400);
assert.equal(await total(), before + 1);
assert.deepEqual((await call("google-reviews")).reviews, []);
await call("auth", "DELETE");
await call("auth", "GET", undefined, 401);
console.log("PASS analytics, no Google fallback, revoked session");

import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";
import { webhook, syncedReviews, syncStatus } from "../worker/review-sync.mjs";
import { google } from "../worker/stats.mjs";

const mf = new Miniflare(
  convertV4MiniflareOptions({
    modules: true,
    script: "export default {fetch(){return new Response()}}",
    d1Databases: ["DB"],
    compatibilityDate: "2026-06-01",
  }),
);
const env = {
  APIFY_API_TOKEN: crypto.randomUUID(),
  APIFY_WEBHOOK_SECRET: crypto.randomUUID(),
};
const actors = {
  google: "VpQAf550Awe9ey24X",
  tripadvisor: "Hvp4YfFGyLM635Q2F",
};
const dataset = "dataset1234567890";
const runId = (n) => String(n).padStart(17, "0");
const reviews = (s) => syncedReviews(env.DB, s);
before(async () => {
  const db = (env.DB = await mf.getD1Database("DB"));
  const sql = readFileSync("migrations/0004_review_sync.sql", "utf8").replace(
    /^--.*$/gm,
    "",
  );
  for (const stmt of sql.split(";").filter((x) => x.trim()))
    await db.prepare(stmt).run();
  const table = readFileSync("migrations/0001_initial.sql", "utf8").match(
    /CREATE TABLE testimonials [^;]+/,
  )[0];
  await db.prepare(table).run();
  await db
    .prepare("INSERT INTO testimonials(doc) VALUES(?)")
    .bind(JSON.stringify({ _id: "local", status: "approved", comment: "keep" }))
    .run();
});
beforeEach(async () => {
  await env.DB.exec(
    "DELETE FROM external_reviews;\nDELETE FROM review_sync_runs;",
  );
});
after(() => mf.dispose());
function request(source, n, opts = {}) {
  return new Request("https://example.invalid/api/webhooks/apify/" + source, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-apify-secret": opts.secret ?? env.APIFY_WEBHOOK_SECRET,
    },
    body: JSON.stringify({
      eventType: opts.event ?? "ACTOR.RUN.SUCCEEDED",
      eventData: {
        actorId: opts.actor ?? actors[source],
        actorRunId: opts.id ?? runId(n),
      },
      resource: { defaultDatasetId: "untrusted" },
    }),
  });
}
function send(source, n, items, opts = {}) {
  return webhook(env, request(source, n, opts), source, async (url, config) => {
    assert.equal(config.headers.Authorization, "Bearer " + env.APIFY_API_TOKEN);
    assert.equal(config.redirect, "manual");
    if (opts.redirect) return Response.redirect("https://example.invalid", 302);
    if (opts.offline) throw new Error("offline");
    if (url === "https://api.apify.com/v2/actor-runs/" + runId(n))
      return Response.json({
        data: {
          id: runId(n),
          actId: actors[source],
          status: "SUCCEEDED",
          startedAt: new Date(Date.UTC(2026, 0, n)).toISOString(),
          defaultDatasetId: dataset,
          ...opts.run,
        },
      });
    assert.equal(
      url,
      "https://api.apify.com/v2/datasets/" +
        dataset +
        "/items?format=json&limit=101",
    );
    return Response.json(items, {
      headers: {
        "x-apify-pagination-total": String(opts.total ?? items.length),
      },
    });
  });
}
function row(i) {
  return {
    id: String(i),
    placeInfo: { id: "13792703" },
    locationId: "13792703",
    user: { name: "Yazar", username: "member" },
    publishedDate: new Date(Date.UTC(2025, 0, i)).toISOString().slice(0, 10),
    title: "Titolo",
    text: "Originale " + i,
    lang: "it",
    rating: 5,
    url: "https://www.tripadvisor.com.tr/example",
    ownerResponse: {
      text: "Grazie",
      lang: "it",
      responder: "Gestore",
      publishedDate: "2025-08-08",
    },
  };
}
const g = {
  place: { placeId: "ChIJTzBgZsWpsRQRJms_x8Ixuvc" },
  author: { name: "Ada", id: "a" },
  rating: 4,
  originalLanguage: "de",
  language: "en",
  publishedAt: "2025-01-01T00:00:00Z",
  text: "Schön",
  textTranslated: "Nice",
  ownerResponse: { text: "Danke", originalLanguage: "de" },
  url: "https://maps.google.com/example",
};
test("rejects forged or malformed events, mismatched actors, runs and failed runs", async () => {
  for (const [options, status] of [
    [{ secret: "" }, 401],
    [{ secret: crypto.randomUUID() }, 401],
    [{ actor: actors.google }, 403],
    [{ actor: "VPDg18g3YkR0Zm4pG" }, 403],
    [{ event: "ACTOR.RUN.FAILED" }, 400],
    [{ id: "../" }, 400],
    [{ run: { actId: actors.google } }, 403],
    [{ run: { id: runId(44) } }, 403],
    [{ run: { status: "FAILED" } }, 502],
    [{ redirect: true }, 502],
  ]) {
    await assert.rejects(send("tripadvisor", 1, [row(1)], options), { status });
  }
  assert.deepEqual(await reviews("tripadvisor"), []);
});
test("original language, full text, response, retries, stable fingerprint and local Google replies", async () => {
  const text = g.text.repeat(1200);
  const first = { ...g, text };
  await send("google", 1, [first, first]);
  const [a] = await reviews("google");
  assert.match(a.id, /^google-apify-fp-[a-f0-9]{64}$/);
  assert.equal(a.language, "de");
  assert.equal(a.comment, text);
  assert.equal(a.sourceUrl, g.url);
  await send("google", 2, [{ ...first, ownerResponse: { text: "Danke!" } }]);
  await env.DB.prepare("INSERT INTO testimonials(doc) VALUES(?)")
    .bind(
      JSON.stringify({
        _id: "reply",
        googleId: "google-1735689600-0",
        comment: "local",
        status: "approved",
      }),
    )
    .run();
  const result = await (await google(env, await reviews("google"))).json();
  assert.equal(result.reviews.length, 1);
  assert.deepEqual(
    result.reviews[0].replies.map((r) => r.text),
    ["Danke!", "local"],
  );
});
test("idempotent delivery, upsert and older runs cannot overwrite edits", async () => {
  await Promise.all([1, 1].map((n) => send("tripadvisor", n, [row(1)])));
  assert.equal(
    (await (await send("tripadvisor", 1, [], { offline: true })).json())
      .duplicate,
    true,
  );
  await send("tripadvisor", 3, [{ ...row(1), text: "Aggiornato" }]);
  await send("tripadvisor", 2, [row(1)]);
  const items = await reviews("tripadvisor");
  assert.equal(items.length, 1);
  assert.equal(items[0].comment, "Aggiornato");
  assert.equal(items[0].language, "it");
  assert.equal(items[0].replies[0].author, "Gestore");
});
test("10 Tripadvisor and 100 Google newest, incremental imports, no manual changes", async () => {
  const rows = Array.from({ length: 100 }, (_, i) => row(i + 1));
  await send("tripadvisor", 1, rows);
  await send(
    "google",
    1,
    rows.map((r) => ({
      ...g,
      publishedAt: r.publishedDate,
      reviewId: r.id,
    })),
  );
  await send("tripadvisor", 2, [row(101)]);
  await send("google", 2, [{ ...g, publishedAt: "2025-11-01", reviewId: 101 }]);
  for (const source of Object.keys(actors)) {
    const list = await reviews(source);
    assert.equal(list[0].reviewId, "101");
    assert.equal(list.at(-1).reviewId, source === "google" ? "2" : "92");
    assert.equal(
      (
        await env.DB.prepare(
          "SELECT COUNT(*) AS n FROM external_reviews WHERE source=?",
        )
          .bind(source)
          .first()
      ).n,
      source === "google" ? 100 : 10,
    );
  }
  assert.equal(
    JSON.parse(
      (
        await env.DB.prepare(
          "SELECT doc FROM testimonials WHERE id='local'",
        ).first()
      ).doc,
    ).comment,
    "keep",
  );
});
test("empty, partial, malformed and failed datasets leave prior data intact, retry succeeds", async () => {
  const source = "tripadvisor";
  await send(source, 1, [row(1)]);
  const initial = await reviews(source);
  const status = async () =>
    (await (await syncStatus(env.DB)).json()).feeds.find(
      (f) => f.source === source,
    );
  await send(source, 2, []);
  assert.equal((await status()).status, "empty");
  for (const [patch, opts] of [
    [{ ownerResponse: "invalid" }, {}],
    [{ placeInfo: { id: "208453" } }, {}],
    [{ id: "" }, {}],
    [{ rating: 6 }, {}],
    [{}, { total: 3 }],
    [{}, { offline: true }],
  ]) {
    await assert.rejects(
      send(source, 3, [row(2), { ...row(3), ...patch }], opts),
      { status: 502 },
    );
    assert.deepEqual(await reviews(source), initial);
    assert.equal((await status()).status, "failed");
  }
  await send(source, 3, [row(2)]);
  assert.equal((await status()).status, "success");
  assert.equal((await status()).fetched, 1);
  assert.equal((await reviews(source)).length, 2);
});
test("Google newest uses edit time without losing the publication date", async () => {
  await send("google", 1, [
    { ...g, reviewId: "edited", lastEditedAt: "2025-04-01T12:00:00Z" },
    { ...g, reviewId: "new", publishedAt: "2025-02-01T12:00:00Z" },
  ]);
  const [item] = await reviews("google");
  assert.equal(item.reviewId, "edited");
  assert.equal(item.publishedAt, g.publishedAt);
});

test("D1 batch rolls back earlier chunks on a later insert error", async () => {
  await env.DB.prepare(
    "CREATE TRIGGER fail_sync BEFORE INSERT ON external_reviews WHEN new.position=10 BEGIN SELECT RAISE(ABORT,'test failure'); END",
  ).run();
  await assert.rejects(
    send(
      "tripadvisor",
      1,
      Array.from({ length: 11 }, (_, i) => row(i + 1)),
    ),
    { status: 502 },
  );
  assert.deepEqual(await reviews("tripadvisor"), []);
  await env.DB.prepare("DROP TRIGGER fail_sync").run();
});

test("grouped listing, original text, author fallback and owner response", async () => {
  await send("tripadvisor", 1, [
    {
      ...row(1),
      locationId: "19494699",
      isMachineTranslated: false,
      user: { username: "member" },
      ownerResponse: null,
    },
    row(2),
  ]);
  const [newest, other] = await reviews("tripadvisor");
  assert.equal(other.author, "member");
  assert.equal(other.isMachineTranslated, false);
  assert.deepEqual(other.replies, []);
  assert.equal(newest.sourceUrl, row(2).url);
  assert.equal(newest.replies[0].text, "Grazie");
  assert.equal(newest.replies[0].publishedAt, "2025-08-08");
});

test("Tripadvisor keeps original language, independent owner language and unknown language", async () => {
  const tr = {
    ...row(1),
    lang: "tr",
    originalLanguage: "tr",
    text: "Çok güzeldi.",
    title: "Gezi",
    isMachineTranslated: false,
  };
  const translated = {
    ...tr,
    lang: "en",
    text: "Very nice.",
    title: "Trip",
    isMachineTranslated: true,
  };
  await send("tripadvisor", 1, [
    translated,
    tr,
    {
      ...row(2),
      lang: "en",
      originalLanguage: "en",
      text: "Great visit",
      title: "Visit",
      ownerResponse: { text: "Teşekkürler", lang: "tr" },
    },
    { ...row(3), lang: undefined, ownerResponse: { text: "Merci" } },
    { ...translated, id: "4" },
    { ...translated, id: "5", isMachineTranslated: undefined },
  ]);
  const list = await reviews("tripadvisor");
  assert.deepEqual(
    list.map((r) => [r.reviewId, r.language, r.comment]),
    [
      ["3", "", "Originale 3"],
      ["2", "en", "Great visit"],
      ["1", "tr", "Çok güzeldi."],
    ],
  );
  assert.equal(list[2].title, "Gezi");
  assert.equal(list[0].replies[0].language, "");
  assert.equal(list[1].replies[0].language, "tr");
  assert.equal(list[1].replies[0].text, "Teşekkürler");
  await send("tripadvisor", 2, [translated]);
  assert.deepEqual(await reviews("tripadvisor"), list);
});
test("hide a stored machine translation without deleting it, then upsert the original by ID", async () => {
  const id = "tripadvisor-apify-id-1";
  await env.DB.prepare(
    "INSERT INTO external_reviews VALUES('tripadvisor',?,1,1,0,?)",
  )
    .bind(
      id,
      JSON.stringify({
        id,
        comment: "Translated",
        language: "en",
        isMachineTranslated: true,
      }),
    )
    .run();
  assert.deepEqual(await reviews("tripadvisor"), []);
  const count = async () =>
    (
      await env.DB.prepare(
        "SELECT count(*) n FROM external_reviews WHERE source='tripadvisor'",
      ).first()
    ).n;
  assert.equal(await count(), 1);
  await send("tripadvisor", 1, [
    {
      ...row(1),
      text: "Özgün metin",
      lang: "tr",
      originalLanguage: "tr",
      isMachineTranslated: false,
    },
  ]);
  const list = await reviews("tripadvisor");
  assert.equal(list[0].id, id);
  assert.equal(list[0].comment, "Özgün metin");
  assert.equal(await count(), 1);
});

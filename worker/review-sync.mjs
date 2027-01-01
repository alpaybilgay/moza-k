import { tripadvisorLimit } from "../src/lib/reviewSources.mjs";
import { timingSafeEqual } from "node:crypto";
import { check, json } from "./security.mjs";
import { bounded } from "./media.mjs";

const actors = {
  google: "VpQAf550Awe9ey24X",
  tripadvisor: "Hvp4YfFGyLM635Q2F",
};
const limitFor = (source) =>
  source === "tripadvisor" ? tripadvisorLimit : 100;
const places = {
  google: "ChIJTzBgZsWpsRQRJms_x8Ixuvc",
  tripadvisor: "13792703",
};
const validId = (value) =>
  typeof value === "string" && /^[a-zA-Z0-9]{17}$/.test(value);
const dateFormat = new Intl.DateTimeFormat("tr-TR", {
  timeZone: "Europe/Istanbul",
  dateStyle: "long",
});
const https = (value) =>
  typeof value === "string" && /^https:\/\//i.test(value) ? value : "";
function string(value) {
  check(value == null || typeof value === "string", 422);
  return value ?? "";
}
function identifier(value) {
  return Number.isSafeInteger(value) ? String(value) : string(value).trim();
}

async function normalize(source, row, position) {
  const google = source === "google";
  const place = google ? row.place?.placeId : row.placeInfo?.id;
  // Tripadvisor can group reviews from other listing IDs under this place.
  check(String(place) === places[source], 422);
  let originalLanguage;
  if (!google) {
    check(/^\d+$/.test(identifier(row.id)), 422);
    // This Actor returns a single text/title pair. originalLanguage is a
    // language code, not another copy of the text. Keep any prior original.
    if (row.isMachineTranslated === true) return null;
    const language = string(row.lang).trim();
    originalLanguage = string(row.originalLanguage).trim() || language;
    if (language && language.toLowerCase() !== originalLanguage.toLowerCase())
      return null;
    check(
      row.ownerResponse == null || string(row.ownerResponse.text).trim(),
      422,
    );
  } else
    check(
      row.ownerResponse == null || typeof row.ownerResponse === "object",
      422,
    );
  const publishedAt = string(google ? row.publishedAt : row.publishedDate);
  const published = Date.parse(publishedAt);
  check(
    /^\d{4}-\d\d-\d\d(T|$)/.test(publishedAt) && Number.isFinite(published),
    422,
  );
  // Google "newest" includes edited reviews. Keep the original publication date for display.
  const editedAt = google ? string(row.lastEditedAt) : "";
  const latest = editedAt
    ? Math.max(published, Date.parse(editedAt))
    : published;
  check(Number.isFinite(latest), 422);
  const author = string(
    google
      ? row.author?.name
      : string(row.user?.name).trim() || row.user?.username,
  );
  const comment = string(row.text);
  check(
    author.trim() &&
      Number.isInteger(row.rating) &&
      row.rating >= 1 &&
      row.rating <= 5,
    422,
  );
  check(google ? comment || !row.textTranslated : comment.trim(), 422);
  const title = google ? "" : string(row.title);
  const native = identifier(google ? row.reviewId : row.id);
  let key = "id-" + native;
  if (!native) {
    const writer =
      identifier(google ? row.author.id : row.user?.userId) || author.trim();
    const stable = JSON.stringify([
      source,
      places[source],
      writer,
      published,
      title.trim(),
      comment.trim(),
    ]).normalize("NFC");
    const hash = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(stable),
    );
    key =
      "fp-" +
      Array.from(new Uint8Array(hash), (b) =>
        b.toString(16).padStart(2, "0"),
      ).join("");
  }
  const id = source + "-apify-" + key;
  const owner = row.ownerResponse;
  const response = string(owner?.text);
  check(!(google && owner?.textTranslated) || response.trim(), 422);
  const repliedAt = string(google ? owner?.publishedAt : owner?.publishedDate);
  const replies = response
    ? [
        {
          id: id + "-owner",
          source: "owner",
          text: response,
          author: (!google && string(owner.responder)) || "İşletme",
          language: string(
            google ? owner.originalLanguage || owner.language : owner.lang,
          ),
          publishedAt: repliedAt,
          date: Number.isFinite(Date.parse(repliedAt))
            ? dateFormat.format(Date.parse(repliedAt))
            : repliedAt,
        },
      ]
    : [];
  return {
    id,
    latest,
    position,
    doc: {
      id,
      source,
      reviewId: native,
      author,
      title,
      comment,
      rating: row.rating,
      publishedAt,
      editedAt,
      language: string(
        google ? row.originalLanguage || row.language : originalLanguage,
      ),
      date: dateFormat.format(published),
      location: google ? "Google" : "Tripadvisor",
      role: google ? "Google Yorumcusu" : "Tripadvisor Yorumcusu",
      authorUrl: https(
        google ? row.author.profileUrl || row.author.url : row.user.link,
      ),
      avatar: https(google ? row.author.avatarUrl : row.user.avatar?.image),
      sourceUrl:
        (google
          ? https(row.url)
          : /^https:\/\/(?:www\.)?tripadvisor\.(?:com|com\.tr|co\.uk)\//i.test(
                row.url,
              )
            ? https(row.url)
            : "") ||
        (google
          ? "https://maps.google.com/?cid=17850634785672620838"
          : "https://www.tripadvisor.com.tr/Attraction_Review-g297979-d13792703-Reviews-Rhapsodos_Mozaik-Canakkale_Canakkale_Province_Turkish_Aegean_Coast.html"),
      ...(!google && { isMachineTranslated: row.isMachineTranslated === true }),
      replies,
    },
  };
}

const order = "latest DESC, observed DESC, position, id";
function receipt(db, source, run, status, count, error = null) {
  return db
    .prepare(
      `INSERT INTO review_sync_runs(source,run_id,status,finished,fetched,error_code)
    VALUES(?,?,?,?,?,?) ON CONFLICT(source,run_id) DO UPDATE SET
    status=excluded.status,finished=excluded.finished,fetched=excluded.fetched,error_code=excluded.error_code
    WHERE review_sync_runs.status='failed'`,
    )
    .bind(source, run, status, Date.now(), count, error);
}
async function persist(db, source, run, observed, items) {
  const batch = [];
  // One transactional batch, including the receipt. Chunk to stay below D1 parameter limits.
  for (let i = 0; i < items.length; i += 10) {
    batch.push(
      db
        .prepare(
          `INSERT INTO external_reviews(source,id,latest,observed,position,doc)
      SELECT ?,value->>'$.id',value->>'$.latest',?,value->>'$.position',value->>'$.doc'
      FROM json_each(?) WHERE NOT EXISTS (
        SELECT 1 FROM review_sync_runs WHERE source=? AND run_id=? AND status!='failed')
      ON CONFLICT(source,id) DO UPDATE SET latest=excluded.latest,
        observed=excluded.observed,position=excluded.position,doc=excluded.doc
      WHERE excluded.observed>external_reviews.observed`,
        )
        .bind(
          source,
          observed,
          JSON.stringify(items.slice(i, i + 10)),
          source,
          run,
        ),
    );
  }
  if (items.length)
    batch.push(
      db
        .prepare(
          `DELETE FROM external_reviews WHERE source=? AND id IN
    (SELECT id FROM external_reviews WHERE source=? ORDER BY ${order} LIMIT -1 OFFSET ${limitFor(source)})`,
        )
        .bind(source, source),
    );
  batch.push(
    receipt(db, source, run, items.length ? "success" : "empty", items.length),
  );
  await db.batch(batch);
}

export async function webhook(env, req, source, request = fetch) {
  check(Object.hasOwn(actors, source), 404);
  check(req.method === "POST", 405);
  const secret = env.APIFY_WEBHOOK_SECRET;
  check(secret?.length >= 32 && env.APIFY_API_TOKEN, 503);
  const encoder = new TextEncoder();
  const given = encoder.encode(req.headers.get("x-apify-secret") || "");
  const expected = encoder.encode(secret);
  check(
    given.length === expected.length && timingSafeEqual(given, expected),
    401,
  );
  check(
    req.headers.get("content-type")?.split(";")[0] === "application/json",
    415,
  );
  const event = JSON.parse(await (await bounded(req, 32768)).text());
  const run = event?.eventData?.actorRunId;
  check(event?.eventType === "ACTOR.RUN.SUCCEEDED" && validId(run));
  check(event.eventData.actorId === actors[source], 403);
  const db = env.DB;
  const previous = await db
    .prepare("SELECT status FROM review_sync_runs WHERE source=? AND run_id=?")
    .bind(source, run)
    .first();
  if (previous && previous.status !== "failed")
    return json({ duplicate: true });
  let stage = "run",
    count = 0;
  try {
    const signal = AbortSignal.timeout(20000);
    async function get(path, cap) {
      const res = await request("https://api.apify.com/v2/" + path, {
        headers: { Authorization: "Bearer " + env.APIFY_API_TOKEN },
        // Workers supports manual redirects at our compatibility date. Reject
        // every non-200 below so the token is never forwarded to a new URL.
        redirect: "manual",
        signal,
      });
      check(res.status === 200, 502);
      const data = JSON.parse(await (await bounded(res, cap)).text());
      const total = res.headers.get("x-apify-pagination-total");
      if (total !== null && Array.isArray(data))
        check(Number(total) === data.length, 502);
      return data;
    }
    const { data } = await get("actor-runs/" + run, 262144);
    check(data?.id === run && data.actId === actors[source], 403);
    const observed = Date.parse(data.startedAt);
    check(
      data.status === "SUCCEEDED" &&
        validId(data.defaultDatasetId) &&
        Number.isFinite(observed),
      502,
    );
    stage = "dataset";
    const rows = await get(
      "datasets/" + data.defaultDatasetId + "/items?format=json&limit=101",
      8 * 1024 * 1024,
    );
    check(Array.isArray(rows) && rows.length <= 100, 502);
    count = rows.length;
    stage = "validation";
    const normalized = await Promise.all(
      rows.map((row, i) => normalize(source, row, i)),
    );
    const items = normalized.filter((item) => item !== null);
    stage = "database";
    await persist(db, source, run, observed, items);
    return json({ fetched: count });
  } catch (error) {
    await receipt(db, source, run, "failed", count, stage).run();
    check(
      false,
      error.status === 403 ? 403 : 502,
      "Yorum aktarımı tamamlanamadı.",
    );
  }
}

export async function syncStatus(db, sources = Object.keys(actors)) {
  const feeds = await Promise.all(
    sources.map(async (source) => {
      const last = await db
        .prepare(
          "SELECT run_id,status,finished,fetched,error_code FROM review_sync_runs WHERE source=? ORDER BY finished DESC LIMIT 1",
        )
        .bind(source)
        .first();
      return { source, ...last };
    }),
  );
  return json({ feeds });
}

export async function syncedReviews(db, source) {
  try {
    // Older imports contain translated rows. Hide them without changing D1.
    const originalOnly =
      source === "tripadvisor"
        ? " AND json_extract(doc, '$.isMachineTranslated') IS NOT 1"
        : "";
    const { results } = await db
      .prepare(
        `SELECT doc FROM external_reviews WHERE source=?${originalOnly} ORDER BY ${order} LIMIT ${limitFor(source)}`,
      )
      .bind(source)
      .all();
    return results.map((r) => JSON.parse(r.doc));
  } catch (error) {
    // Shared previews may still point at a pre-migration DB. Preserve the legacy feed.
    if (/no such table: (main\.)?external_reviews/.test(error.message))
      return [];
    throw error;
  }
}

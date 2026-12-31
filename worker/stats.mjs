import { check, json, limit, sign } from "./security.mjs";
import { rows } from "./content.mjs";
export async function visit(env, req) {
  check(req.method === "POST", 405);
  const { id, path, referrer } = await req.json();
  check(
    typeof path === "string" &&
      /^\/(?:hakkinda|deneyim|rezervasyon|yorumlar|basinda|blog|iletisim|(?:blog|deneyim)\/[\w%-]{1,240})?\/?$/.test(
        path,
      ) &&
      !path.startsWith("//"),
  );
  check(
    id === undefined ||
      (typeof id === "string" &&
        /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(
          id,
        )),
  );
  // Bind caller-generated IDs to their route and source before deduplicating.
  const ip = req.headers.get("cf-connecting-ip") || "local";
  const visitId = id
    ? await sign(env.AUTH_SECRET, JSON.stringify(["visit", ip, path, id]))
    : crypto.randomUUID();
  if (
    id &&
    (await env.DB.prepare("SELECT 1 FROM visits WHERE id=?")
      .bind(visitId)
      .first())
  )
    return json();
  await limit(env, req, "visit", 120);
  const ua = (req.headers.get("user-agent") || "").slice(0, 300);
  const now = new Date().toISOString();
  const doc = {
    _id: visitId,
    path,
    visitedAt: now,
    createdAt: now,
    updatedAt: now,
    anonymizedIp: (await sign(env.AUTH_SECRET, now.slice(0, 10) + ip)).slice(
      0,
      12,
    ),
    deviceType: /ipad|tablet/i.test(ua)
      ? "Tablet"
      : /mobile|android/i.test(ua)
        ? "Mobil"
        : "Desktop",
    browser: ua.match(/Edg|Firefox|Opera|Chrome|Safari/i)?.[0] || "Diğer",
    referrer:
      typeof referrer === "string" &&
      /^https?:\/\//i.test(referrer) &&
      URL.canParse(referrer)
        ? new URL(referrer).origin
        : "",
  };
  await env.DB.prepare(
    "INSERT INTO visits(doc) VALUES(?) ON CONFLICT(id) DO NOTHING",
  )
    .bind(JSON.stringify(doc))
    .run();
  return json();
}
export async function summary(db) {
  const now = Date.now();
  const day = (i) =>
    new Date(now + 10800000 - i * 86400000).toISOString().slice(0, 10);
  const [days, pages, recent] = await db.batch([
    db
      .prepare(
        "SELECT day,sum(n) n FROM daily WHERE day BETWEEN ? AND ? GROUP BY day",
      )
      .bind(day(6), day(0)),
    db
      .prepare(
        `SELECT path _id, sum(n) count, sum(sum(n)) OVER () total,
              sum(sum(CASE WHEN day BETWEEN ? AND ? THEN n ELSE 0 END)) OVER () last30
       FROM daily GROUP BY path ORDER BY count DESC, path LIMIT 10`,
      )
      .bind(day(29), day(0)),
    db.prepare("SELECT doc FROM visits ORDER BY at DESC LIMIT 10"),
  ]);
  const counts = new Map(days.results.map((r) => [r.day, r.n]));
  return json({
    summary: {
      todayCount: counts.get(day(0)) || 0,
      last7DaysCount: days.results.reduce((sum, row) => sum + row.n, 0),
      last30DaysCount: pages.results[0]?.last30 || 0,
      totalCount: pages.results[0]?.total || 0,
      topPages: pages.results.map(({ _id, count }) => ({ _id, count })),
      recentVisits: recent.results.map((r) => JSON.parse(r.doc)),
      dailyStats: Array.from({ length: 7 }, (_, i) => ({
        _id: day(6 - i),
        count: counts.get(day(6 - i)) || 0,
      })),
    },
  });
}
export async function google(env, synced = []) {
  if (synced.length) return withReplies(env, synced);
  if (!env.GOOGLE_PLACES_API_KEY || !env.GOOGLE_PLACE_ID)
    return json({ reviews: [], configured: false });
  const url = new URL(
    "https://maps.googleapis.com/maps/api/place/details/json",
  );
  url.search = new URLSearchParams({
    place_id: env.GOOGLE_PLACE_ID,
    fields: "reviews,rating",
    language: "tr",
    key: env.GOOGLE_PLACES_API_KEY,
  });
  const data = await fetch(url, { signal: AbortSignal.timeout(5000) }).then(
    (r) => r.json(),
  );
  check(data.status === "OK", 502);
  const reviews = (data.result.reviews || []).map((r) => ({
    id: "google-" + r.time + "-0",
    author: r.author_name,
    authorUrl: r.author_url || "",
    role: "Google Yorumcusu",
    comment: r.text,
    rating: r.rating,
    date: r.relative_time_description,
    location: "Google",
    avatar: r.profile_photo_url || "",
  }));
  return withReplies(env, reviews, data.result.rating);
}
async function withReplies(env, reviews, rating) {
  const replies = await rows(
    env.DB.prepare(
      "SELECT doc FROM testimonials WHERE status='approved' AND google IS NOT NULL ORDER BY created",
    ),
  );
  for (const review of reviews)
    review.replies = (review.replies || []).concat(replies
      .filter((r) => r.googleId === review.id || (review.publishedAt &&
        r.googleId === "google-" + Math.floor(Date.parse(review.publishedAt) / 1000) + "-0"))
      .map((r) => ({ ...r, id: r._id, text: r.comment })));
  return json({ reviews, rating });
}

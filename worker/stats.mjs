import { check, json, limit, sign } from "./security.mjs";
import { rows } from "./content.mjs";
export async function visit(env, req) {
  check(req.method === "POST", 405);
  const { path, referrer } = await req.json();
  check(
    typeof path === "string" && /^\/(?!\/|admin|api)[^?#\s]{0,250}$/.test(path),
  );
  await limit(env, req, "visit", 120);
  const ua = (req.headers.get("user-agent") || "").slice(0, 300);
  const now = new Date().toISOString();
  const doc = {
    _id: crypto.randomUUID(),
    path,
    visitedAt: now,
    createdAt: now,
    updatedAt: now,
    anonymizedIp: (
      await sign(
        env.AUTH_SECRET,
        now.slice(0, 10) + req.headers.get("cf-connecting-ip"),
      )
    ).slice(0, 12),
    deviceType: /ipad|tablet/i.test(ua)
      ? "Tablet"
      : /mobile|android/i.test(ua)
        ? "Mobil"
        : "Desktop",
    browser: ua.match(/Edg|Firefox|Opera|Chrome|Safari/i)?.[0] || "Diğer",
    referrer: URL.canParse(referrer) ? new URL(referrer).origin : "",
  };
  await env.DB.prepare("INSERT INTO visits(doc) VALUES(?)")
    .bind(JSON.stringify(doc))
    .run();
  return json();
}
export async function summary(db) {
  const day = (i) =>
    new Date(Date.now() + 10800000 - i * 86400000).toISOString().slice(0, 10);
  const [days, pages, recent] = await db.batch([
    db.prepare("SELECT day,sum(n) n FROM daily GROUP BY day"),
    db.prepare(
      "SELECT path _id,sum(n) count FROM daily GROUP BY path ORDER BY count DESC LIMIT 10",
    ),
    db.prepare("SELECT doc FROM visits ORDER BY at DESC LIMIT 10"),
  ]);
  const sum = (since) =>
    days.results.reduce((acc, r) => acc + (r.day >= since ? r.n : 0), 0);
  const counts = new Map(days.results.map((r) => [r.day, r.n]));
  return json({
    summary: {
      todayCount: sum(day(0)),
      last7DaysCount: sum(day(6)),
      last30DaysCount: sum(day(29)),
      totalCount: sum(""),
      topPages: pages.results,
      recentVisits: recent.results.map((r) => JSON.parse(r.doc)),
      dailyStats: Array.from({ length: 7 }, (_, i) => ({
        _id: day(6 - i),
        count: counts.get(day(6 - i)) || 0,
      })),
    },
  });
}
export async function google(env) {
  if (!env.GOOGLE_PLACES_API_KEY || !env.GOOGLE_PLACE_ID)
    return json({ reviews: [] });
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
  const reviews = (data.result.reviews || []).map((r, i) => ({
    id: "google-" + r.time + "-" + i,
    author: r.author_name,
    role: "Google Yorumcusu",
    comment: r.text,
    rating: r.rating,
    date: r.relative_time_description,
    location: "Google",
    avatar: r.profile_photo_url || "",
  }));
  const replies = await rows(
    env.DB.prepare(
      "SELECT doc FROM testimonials WHERE status='approved' AND google IS NOT NULL ORDER BY created",
    ),
  );
  for (const review of reviews)
    review.replies = replies
      .filter((r) => r.googleId === review.id)
      .map((r) => ({ ...r, id: r._id, text: r.comment }));
  return json({ reviews, rating: data.result.rating });
}

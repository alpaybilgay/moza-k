import { check, json } from "./security.mjs";

const primaryText = (translations = []) =>
  (translations.find((entry) => entry.primary) || translations[0])?.value || "";

export async function tripadvisor(env) {
  if (!env.TRIPADVISOR_API_KEY) return json({ reviews: [], configured: false });

  const url = new URL("https://terra.tripadvisor.com/api/locations/13792703/reviews");
  url.search = new URLSearchParams({ language: "primary", size: "10" });
  const response = await fetch(url, {
    headers: { "X-API-Key": env.TRIPADVISOR_API_KEY },
    signal: AbortSignal.timeout(5000),
  });
  check(response.ok, 502);
  const { data } = await response.json();
  check(Array.isArray(data), 502);
  return json({
    reviews: data.map((review) => ({
      id: "tripadvisor-" + review.id,
      author: review.user?.username || "Tripadvisor üyesi",
      location: "Tripadvisor",
      title: primaryText(review.title),
      comment: primaryText(review.text),
      rating: review.rating,
      date: review.publish_ts
        ? new Date(review.publish_ts).toLocaleDateString("tr-TR", { timeZone: "UTC" })
        : "",
      sourceUrl: /^https:\/\/(?:www\.)?tripadvisor\.(?:com|com\.tr|co\.uk)\//i.test(review.url)
        ? review.url
        : "",
    })),
  });
}

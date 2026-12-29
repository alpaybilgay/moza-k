export function isLocalReview(review) {
  // Site replies to Google reviews have a googleId but are local submissions.
  if (review.googleId) return review.source === "site";
  return !review.tripadvisorId && !review.sourceUrl &&
    ["site", "old_site", "admin"].includes(review.source ?? "site");
}

import { articleText, hasDetail } from "../src/lib/contentSeo.mjs";
import { sanitizeBlogContent } from "./blog-content.mjs";

export const publication = {
  blogs: "published=1",
  press: "published=1",
  experiences: "json_extract(doc,'$.isPublished') IS NOT 0",
};

const listingOrder = {
  blogs: "created DESC,id",
  press: "json_extract(doc,'$.order') ASC NULLS LAST,featured DESC,created DESC,id",
  experiences: "position,id",
};

export async function publishedDocument(env, kind, key) {
  const row = await env.DB.prepare(
    `SELECT doc FROM ${kind} WHERE ${publication[kind]} AND id=(
      SELECT content_id FROM content_slugs WHERE kind=? AND slug=?
    )`,
  ).bind(kind, key).first();
  return row?.doc ?? null;
}

export async function publishedListing(env, kind) {
  const projection = kind === "blogs"
    ? "CASE WHEN length(trim(json_extract(doc,'$.excerpt'))) > 0 THEN json_remove(doc,'$.content') ELSE doc END"
    : "doc";
  const { results } = await env.DB.prepare(
    `SELECT ${projection} AS doc FROM ${kind} WHERE ${publication[kind]} ORDER BY ${listingOrder[kind]}`,
  ).all();
  return results.map(({ doc }) => {
    const item = JSON.parse(doc);
    if (kind === "blogs" && Object.hasOwn(item, "content")) {
      item.excerpt = articleText(sanitizeBlogContent(item.content)).slice(0, 320);
      delete item.content;
    }
    return item;
  });
}

export function parseContent(kind, doc) {
  if (!doc) return null;
  const item = JSON.parse(doc);
  if (!hasDetail(kind, item)) return null;
  return item;
}

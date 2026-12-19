import { sanitizeBlogContent } from "./blog-content.mjs";
export async function content(env, kind, key) {
  const sql =
    kind === "blogs"
      ? "SELECT doc FROM blogs WHERE published=1 AND slug=?"
      : kind === "press"
        ? "SELECT doc FROM press WHERE published=1 AND id=?"
      : "SELECT doc FROM experiences WHERE id=? AND json_extract(doc,'$.isPublished') IS NOT 0";
  const row = await env.DB.prepare(sql).bind(key).first();
  if (!row) return null;
  const item = JSON.parse(row.doc);
  if (kind === "blogs") item.content = sanitizeBlogContent(item.content);
  return item;
}

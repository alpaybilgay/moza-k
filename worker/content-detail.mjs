import sanitize from "sanitize-html";
export async function content(env, kind, key) {
  const sql =
    kind === "blogs"
      ? "SELECT doc FROM blogs WHERE published=1 AND slug=?"
      : "SELECT doc FROM experiences WHERE id=? AND json_extract(doc,'$.isPublished') IS NOT 0";
  const row = await env.DB.prepare(sql).bind(key).first();
  if (!row) return null;
  const item = JSON.parse(row.doc);
  if (kind === "blogs")
    item.content = sanitize(item.content, {
      allowedTags: [...sanitize.defaults.allowedTags, "img"],
      allowedSchemes: ["http", "https", "mailto"],
      allowProtocolRelative: false,
    });
  return item;
}

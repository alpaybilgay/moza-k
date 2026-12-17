import { cache } from "react";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { notFound } from "next/navigation";

export const content = cache(async (kind, key) => {
  const { env } = getCloudflareContext();
  const sql =
    kind === "blogs"
      ? "SELECT doc FROM blogs WHERE published=1 AND slug=?"
      : "SELECT doc FROM experiences WHERE id=? AND json_extract(doc,'$.isPublished') IS NOT 0";
  const row = await env.DB.prepare(sql).bind(key).first();
  if (!row) notFound();
  return JSON.parse(row.doc);
});

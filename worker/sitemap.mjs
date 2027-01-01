import { contentSections, detailPath, hasDetail, siteUrl, timestamp } from "../src/lib/contentSeo.mjs";
import { publicPages } from "../src/lib/seo.mjs";
import { publishedListing } from "./content-detail.mjs";

export default async function sitemap(env) {
  const sections = await Promise.all(Object.keys(contentSections).map(async (kind) =>
    (await publishedListing(env, kind)).filter((item) => hasDetail(kind, item)).map((item) => ({
      path: detailPath(kind, item),
      lastmod: timestamp(Object.hasOwn(item, "seoUpdatedAt")
        ? item.seoUpdatedAt : item.updatedAt || item.createdAt),
    })),
  ));
  return [
    ...Object.keys(publicPages).map((path) => ({ path })),
    ...sections.flat(),
  ].map(({ path, lastmod }) => ({ url: siteUrl + path, lastmod }));
}

export function escapeXml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
  })[character]);
}

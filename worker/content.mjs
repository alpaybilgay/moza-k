import { isLocalReview } from "../src/lib/localReview.js";
import { check, json, limit, sign } from "./security.mjs";
import {
  absoluteHttpUrl, calendarDate, cleanText, contentSlug, normalizeSlug, seoFields, siteUrl,
} from "../src/lib/contentSeo.mjs";
import { publication, publishedListing } from "./content-detail.mjs";
import { sanitizeBlogContent } from "./blog-content.mjs";

// Only new text submissions opt in. Older pending records and private images stay hidden.
const visibleReview = "(status='approved' OR (status='pending' AND json_extract(doc,'$.visibleWhilePending')=1 AND json_extract(doc,'$.image') IS NULL))";
const definitions = {
  blogs: [
    "blog",
    publication.blogs,
    "created DESC",
    "title content image",
    "excerpt category readTime published",
  ],
  press: [
    "pressItem",
    publication.press,
    "json_extract(doc,'$.order') ASC NULLS LAST,featured DESC,created DESC,id",
    "title image",
    "isPublished url linkLabel featured source excerpt originalDescription sourceDate order",
  ],
  experiences: [
    "experience",
    publication.experiences,
    "position,id",
    "title subtitle description duration capacity image",
    "images detailImage reservationImage tags features price order isPublished",
  ],
  testimonials: [
    "testimonial",
    visibleReview + " AND google IS NULL",
    "created DESC",
    "author",
    "role comment image location rating status featured",
  ],
  settings: ["setting", "0", "name", "key", "value"],
};
export const rows = async (stmt) =>
  (await stmt.all()).results.map((row) => JSON.parse(row.doc));
const date = () =>
  new Date().toLocaleDateString("tr-TR", {
    dateStyle: "long",
    timeZone: "Europe/Istanbul",
  });
const dateInTurkey = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date());
const validImage = (s) =>
  typeof s === "string" && /^(https?:\/\/|\/(?![/\\]))/i.test(s);
export function withReplies(list) {
  const groups = new Map();
  for (const r of list) {
    const key = r.parentId || r.googleId;
    if (!key) continue;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ ...r, id: r._id, text: r.comment });
  }
  return list
    .filter((r) => !r.parentId && !r.googleId)
    .map((r) => ({
      ...r,
      replies: [
        ...(r.replies || []),
        ...(groups.get(r._id || r.id) || [])
          .reverse()
          .sort(
            (a, b) => (a.replyIndex ?? Infinity) - (b.replyIndex ?? Infinity),
          ),
      ],
    }));
}
async function publicReview(env, req, body) {
  await limit(env, req, "review", 8);
  const { author, comment, role, location, rating, image, reviewId } = body;
  check(
    typeof author === "string" &&
      author.trim() &&
      author.length <= 100 &&
      typeof comment === "string" &&
      comment.trim() &&
      comment.length <= 5000,
  );
  check(!/sanatçı|emine özkaya/i.test(author));
  const doc = {
    author,
    comment,
    role: String(role || "Ziyaretçi").slice(0, 90),
    location: String(location || "").slice(0, 90),
    source: "site",
    status: "pending",
    approved: false,
    rating: rating ?? null,
    date: date(),
  };
  if (reviewId) {
    check(typeof reviewId === "string" && !reviewId.startsWith("google-"), 403);
    const parent = await env.DB.prepare(
      "SELECT doc FROM testimonials WHERE id=? AND parent IS NULL AND google IS NULL AND " + visibleReview,
    ).bind(reviewId).first();
    check(parent && isLocalReview(JSON.parse(parent.doc)));
    doc.parentId = reviewId;
  } else if (image) {
    const owner = await sign(
      env.AUTH_SECRET,
      req.headers.get("cf-connecting-ip") || "local",
    );
    check(
      typeof image === "string" &&
        (await env.DB.prepare("SELECT 1 FROM media WHERE url=? AND owner=? AND storage='private'")
          .bind(image, owner)
          .first()),
    );
    doc.image = image;
  }
  if (!doc.image) doc.visibleWhilePending = true;
  return doc;
}
export async function crud(env, req, admin, kind, id) {
  check(
    Object.hasOwn(definitions, kind) && (admin || kind !== "settings"),
    404,
  );
  const [singular, where, sort, required, optional] = definitions[kind];
  const db = env.DB;
  const method = req.method;
  const supportsSeo = Object.hasOwn(publication, kind);
  if (method === "GET" && !id) {
    if (!admin && supportsSeo) return json({ [kind]: await publishedListing(env, kind) });
    const list = await rows(
      db.prepare(
        "SELECT doc FROM " +
          kind +
          " WHERE " +
          (admin ? "1" : where) +
          " ORDER BY " +
          sort,
      ),
    );
    return json({
      [kind]: !admin && kind === "testimonials" ? withReplies(list) : list,
    });
  }
  if (!admin && method === "GET" && kind === "blogs") {
    const row = await db
      .prepare("SELECT doc FROM blogs WHERE published=1 AND slug=?")
      .bind(id)
      .first();
    check(row, 404);
    const blog = JSON.parse(row.doc);
    blog.content = sanitizeBlogContent(blog.content);
    return json({ blog });
  }
  check(
    admin ||
      (kind === "experiences" && method === "GET") ||
      (kind === "testimonials" && method === "POST" && !id),
    405,
  );
  if (admin && kind === "testimonials" && id === "count" && method === "GET")
    return json(
      await db
        .prepare(
          "SELECT count(*) count, count(NULLIF(trim(json_extract(doc,'$.image')), '')) photos FROM testimonials WHERE status='pending'",
        )
        .first(),
    );
  const previous = id
    ? await db
        .prepare(
          (!admin && kind === "blogs"
            ? "SELECT json_remove(doc,'$.content') AS doc FROM "
            : "SELECT doc FROM ") +
            kind +
            " WHERE id=?",
        )
        .bind(id)
        .first()
    : null;
  check(!id || previous, 404);
  if (id && method === "GET") {
    const item = JSON.parse(previous.doc);
    check(admin || item.isPublished !== false, 404);
    return json({ [singular]: item });
  }
  if (previous && kind === "testimonials")
    check(isLocalReview(JSON.parse(previous.doc)), 403);
  if (id && method === "DELETE") {
    await db
      .prepare("DELETE FROM " + kind + " WHERE id=?")
      .bind(id)
      .run();
    return json();
  }
  check(id ? ["PATCH", "PUT"].includes(method) : method === "POST", 405);
  const body = await req.json();
  check(body && typeof body === "object" && !Array.isArray(body));
  const now = new Date().toISOString();
  const defaults = {
    blogs: {
      published: true,
      category: "Kültür & Sanat",
      readTime: "5 dk okuma",
    },
    press: { isPublished: true, featured: false, url: "#" },
    experiences: {
      order: 0,
      images: [],
      features: [],
      tags: [],
      price: "Fiyat Sorunuz",
    },
    testimonials: {
      author: "Ziyaretçi Görseli",
      role: "Ziyaretçi",
      source: "admin",
      comment: "",
      status: "approved",
      rating: null,
    },
  };
  const doc = previous
    ? JSON.parse(previous.doc)
    : { ...defaults[kind], _id: crypto.randomUUID(), createdAt: now };
  if (!admin) Object.assign(doc, await publicReview(env, req, body));
  else
    for (const k of (required + " " + optional + " date").split(" ")) {
      if (!Object.hasOwn(body, k)) continue;
      const v = body[k];
      if (["images", "tags", "features"].includes(k))
        check(
          Array.isArray(v) &&
            v.every(
              (s) => typeof s === "string" && (k !== "images" || validImage(s)),
            ),
        );
      else if (["published", "isPublished", "featured"].includes(k))
        check(typeof v === "boolean");
      else if (k === "order") {
        if (kind === "press" && v === null) {
          delete doc.order;
          continue;
        }
        check(Number.isSafeInteger(v) && (kind !== "press" || v > 0));
      }
      else if (k !== "value" && k !== "rating") check(typeof v === "string");
      doc[k] =
        kind === "blogs" && k === "content" ? sanitizeBlogContent(v) : v;
    }
  check(
    required
      .split(" ")
      .every((k) => typeof doc[k] === "string" && doc[k].trim()),
  );
  if (kind === "settings") check(doc.value !== undefined);
  if (["press", "testimonials"].includes(kind)) doc.date ||= date();
  if (supportsSeo) {
    const before = previous && JSON.parse(previous.doc);
    const oldSlug = before && contentSlug(kind, before);
    if (Object.hasOwn(body, "slug")) check(typeof body.slug === "string" && body.slug.length <= 250);
    const requestedSlug = body.slug?.trim();
    if (requestedSlug && requestedSlug !== oldSlug) {
      doc.slug = normalizeSlug(requestedSlug);
      check(doc.slug, 400, "Geçerli bir URL adı girin.");
    } else if (!oldSlug) {
      const base = normalizeSlug(doc.title) || doc._id;
      const reserved = await db.prepare("SELECT 1 FROM content_slugs WHERE kind=? AND slug=?")
        .bind(kind, base).first();
      doc.slug = reserved ? base.slice(0, 90).replace(/-+$/, "") + "-" + doc._id.slice(0, 8) : base;
    }
    for (const [field, maxLength] of Object.entries(seoFields)) {
      if (!Object.hasOwn(body, field)) continue;
      check(typeof body[field] === "string" && body[field].trim().length <= maxLength);
      const value = cleanText(body[field]);
      if (!value) delete doc[field];
      else doc[field] = value;
    }
    if (doc.seoImage)
      check(validImage(doc.seoImage) && absoluteHttpUrl(doc.seoImage, siteUrl), 400, "Geçerli bir paylaşım görseli adresi girin.");
    if (kind === "experiences" && doc.isPublished === undefined) doc.isPublished = true;
    if (kind === "blogs" && doc.published && !before?.published && !doc.publishedAt)
      doc.publishedAt = now;
    if (kind === "blogs" && Object.hasOwn(body, "date") && doc.date && doc.date !== before?.date) {
      const normalized = calendarDate(doc.date);
      check(normalized && normalized <= dateInTurkey(), 400, "Yayın tarihi için YYYY-AA-GG biçimini kullanın.");
    }
    if (kind === "press" && doc.sourceDate && doc.sourceDate !== before?.sourceDate) {
      const normalized = calendarDate(doc.sourceDate);
      check(normalized && normalized <= dateInTurkey(), 400, "Geçerli bir haber yayın tarihi girin.");
      doc.sourceDate = normalized;
    }
  }
  if (kind === "press") {
    doc.linkLabel = doc.linkLabel?.trim().slice(0, 120) || "";
    doc.url ||= "#";
    check(doc.url === "#" || /^https?:\/\//i.test(doc.url));
  }
  if (doc.image) check(validImage(doc.image));
  if (kind === "experiences") {
    for (const image of [doc.detailImage, doc.reservationImage])
      if (image) check(validImage(image));
  }
  if (kind === "testimonials") {
    if (admin && !id && body.reviewId !== undefined) {
      check(typeof body.reviewId === "string");
      const parent = await db.prepare(
        "SELECT doc FROM testimonials WHERE id=? AND parent IS NULL AND google IS NULL AND status='approved'",
      ).bind(body.reviewId).first();
      check(parent && isLocalReview(JSON.parse(parent.doc)));
      doc.parentId = body.reviewId;
      doc.author = "Rhapsodos Mozaik";
      doc.role = "Yönetici";
      doc.status = "approved";
    }
    if (Object.hasOwn(body, "comment"))
      check(typeof doc.comment === "string" && doc.comment.trim() && doc.comment.length <= 5000);
    check(
      ["approved", "rejected", "pending"].includes(doc.status) &&
        (doc.image || doc.comment),
    );
    check(
      doc.rating == null ||
        (Number.isInteger(doc.rating) && doc.rating > 0 && doc.rating <= 5),
    );
    if (admin && id && doc.status === "rejected" && body.status === "rejected") {
      const removed = await db.prepare("DELETE FROM testimonials WHERE id=? AND doc=?")
        .bind(id, previous.doc).run();
      check(removed.meta.changes, 409);
      return json({ deleted: true });
    }
    doc.approved = doc.status === "approved";
    if (doc.approved) delete doc.visibleWhilePending;
  }
  if (supportsSeo) {
    const before = previous && JSON.parse(previous.doc);
    const changed = (field) => {
      const oldValue = before?.[field];
      const newValue = doc[field];
      if (field === "isPublished" && kind === "experiences" && before)
        return (oldValue !== false && oldValue !== 0) !== (newValue !== false && newValue !== 0);
      return JSON.stringify(oldValue ?? "") !== JSON.stringify(newValue ?? "");
    };
    const visibleFields = kind === "blogs" ? ["title", "excerpt", "content", "image", "category", "readTime", "date"]
      : kind === "press" ? ["title", "image", "source", "sourceDate", "originalDescription", "url", "linkLabel"]
      : ["title", "subtitle", "description", "duration", "capacity", "image", "images", "detailImage", "tags", "features", "price"];
    if (kind === "blogs" && before && visibleFields.some(changed)) doc.contentUpdatedAt = now;
    else if (kind === "blogs" && before && !Object.hasOwn(before, "seoUpdatedAt") && before.updatedAt)
      doc.contentUpdatedAt = before.updatedAt;
    if (!before || [...visibleFields, "slug", "published", "isPublished", ...Object.keys(seoFields)].some(changed))
      doc.seoUpdatedAt = now;
    else
      doc.seoUpdatedAt = Object.hasOwn(before, "seoUpdatedAt")
        ? before.seoUpdatedAt : before.updatedAt || before.createdAt || null;
  }
  doc.updatedAt = now;
  const raw = JSON.stringify(doc);
  if (id) {
    const result = await db
      .prepare("UPDATE " + kind + " SET doc=? WHERE id=? AND doc=?")
      .bind(raw, id, previous.doc)
      .run();
    check(result.meta.changes, 409);
  } else
    await db
      .prepare("INSERT INTO " + kind + "(doc) VALUES(?)")
      .bind(raw)
      .run();
  return json({ [singular]: doc });
}

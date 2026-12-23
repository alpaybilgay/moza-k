import { check, json, limit, session, sign } from "./security.mjs";
const max = 5 * 1024 * 1024;
export async function bounded(source, cap) {
  const size = Number(source.headers.get("content-length"));
  check(size <= cap && source.body, 413);
  const reader = source.body.getReader();
  const parts = [];
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.length;
    if (length > cap) {
      await reader.cancel();
      check(false, 413);
    }
    parts.push(value);
  }
  return new Blob(parts);
}
function format(bytes, mime) {
  const view = new DataView(bytes.buffer);
  check(bytes.length > 32 && bytes.length <= max, 415);
  const word = (i) => view.getUint32(i);
  if (
    mime === "image/png" &&
    word(0) === 0x89504e47 &&
    word(4) === 0x0d0a1a0a &&
    word(12) === 0x49484452 &&
    word(bytes.length - 8) === 0x49454e44 &&
    word(16) * word(20) > 0 &&
    word(16) * word(20) <= 40000000
  )
    return "png";
  if (
    mime === "image/webp" &&
    word(0) === 0x52494646 &&
    view.getUint32(4, true) === bytes.length - 8 &&
    word(8) === 0x57454250 &&
    [0x56503820, 0x5650384c, 0x56503858].includes(word(12))
  )
    return "webp";
  if (
    mime === "image/jpeg" &&
    view.getUint16(0) === 0xffd8 &&
    view.getUint16(bytes.length - 2) === 0xffd9
  ) {
    let frame = false;
    for (let i = 2; i + 9 < bytes.length && bytes[i] === 255;) {
      const marker = bytes[i + 1],
        length = view.getUint16(i + 2);
      check(length >= 2 && i + length + 2 < bytes.length, 415);
      if ([192, 193, 194].includes(marker)) {
        const area = view.getUint16(i + 5) * view.getUint16(i + 7);
        frame = area > 0 && area <= 40000000;
      }
      if (marker === 218 && frame) return "jpg";
      i += 2 + length;
    }
  }
  check(false, 415, "Desteklenmeyen görsel.");
}
export async function media(env, req, route, key) {
  const guest = route === "review-image";
  if (route === "media") {
    check(
      req.method === "GET" && /^(uploads|reviews)\/[\w.-]+$/.test(key),
      404,
    );
    if (key.startsWith("reviews/")) {
      const approved = await env.DB.prepare(
        "SELECT id FROM testimonials WHERE status='approved' AND json_extract(doc,'$.image')=? LIMIT 1",
      )
        .bind("/api/media/" + key)
        .first();
      check(approved || (await session(env, req)), 404);
    } else check(env.LOCAL === "1" || env.MEDIA_URL === "/api/media", 404);
    const entry = key.startsWith("reviews/")
      ? (
          await env.DB.prepare("SELECT key, storage FROM media WHERE url=?")
            .bind("/api/media/" + key)
            .first()
        )
      : { key, storage: "legacy" };
    check(entry, 404);
    const bucket = entry.storage === "private" ? env.REVIEW_MEDIA : env.MEDIA;
    check(bucket, 503);
    const object = await bucket.get(entry.key);
    check(object, 404);
    return new Response(object.body, {
      headers: {
        "Content-Type": object.httpMetadata.contentType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private,no-store",
      },
    });
  }
  const bucket = guest ? env.REVIEW_MEDIA : env.MEDIA;
  check(bucket, 503);
  if (!guest) check(await session(env, req), 401);
  if (!guest && req.method === "GET") {
    const images = [];
    let cursor;
    do {
      const page = await env.MEDIA.list({ prefix: "uploads/", cursor });
      images.push(
        ...page.objects
          .filter((o) => /\.(jpe?g|webp|png|gif|avif)$/i.test(o.key))
          .map((o) => env.MEDIA_URL + "/" + o.key),
      );
      cursor = page.truncated ? page.cursor : null;
    } while (cursor);
    return json({ images: images.reverse() });
  }
  check(req.method === "POST", 405);
  await limit(env, req, route, guest ? 5 : 80);
  let file;
  const external =
    !guest && req.headers.get("content-type")?.includes("application/json");
  if (external) {
    const url = new URL((await req.json()).url);
    check(
      url.protocol === "https:" &&
        !url.port &&
        !url.username &&
        !url.password &&
        env.IMAGE_HOSTS?.split(",").includes(url.hostname),
      403,
    );
    const remote = await fetch(url, {
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });
    check(remote.ok);
    const blob = await bounded(remote, max);
    file = blob.slice(
      0,
      blob.size,
      remote.headers.get("content-type")?.split(";")[0],
    );
  } else {
    const blob = await bounded(req, max + 8192);
    const data = await new Response(blob, {
      headers: { "content-type": req.headers.get("content-type") },
    }).formData();
    file = data.get("file");
  }
  check(file?.size > 0 && file.size <= max, 413);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const ext = format(bytes, file.type);
  if (external && req.headers.get("accept") === "image/*")
    return new Response(bytes, {
      headers: {
        "Content-Type": file.type,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  const name =
    (guest ? "reviews/" : "uploads/") +
    Date.now() +
    "-" +
    crypto.randomUUID() +
    "." +
    ext;
  // Visitor photos use the private bucket throughout moderation and publication.
  const url = guest
    ? "/api/media/reviews/" + crypto.randomUUID() + "." + ext
    : env.MEDIA_URL + "/" + name;
  const owner = guest
    ? await sign(
        env.AUTH_SECRET,
        req.headers.get("cf-connecting-ip") || "local",
      )
    : null;
  await bucket.put(name, bytes, {
    httpMetadata: { contentType: file.type },
    onlyIf: { etagDoesNotMatch: "*" },
  }).then((obj) => check(obj, 409));
  await env.DB.prepare(
    "INSERT INTO media(key,url,mime,bytes,created,owner,storage) VALUES(?,?,?,?,?,?,?)",
  )
    .bind(name, url, file.type, file.size, new Date().toISOString(), owner, guest ? "private" : "legacy")
    .run();
  return json({ url });
}

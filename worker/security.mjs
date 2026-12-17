const encode = (s) => new TextEncoder().encode(s);
export function check(ok, status = 400, message = "Geçersiz istek.") {
  if (!ok) throw Object.assign(new Error(message), { status });
}
export const json = (obj = {}, headers = {}) =>
  Response.json(
    { success: true, ...obj },
    { headers: { "Cache-Control": "private, no-store", ...headers } },
  );
export async function sign(secret, value) {
  check(secret?.length >= 32, 503);
  const key = await crypto.subtle.importKey(
    "raw",
    encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return Array.from(
    new Uint8Array(await crypto.subtle.sign("HMAC", key, encode(value))),
    (b) => b.toString(16).padStart(2, "0"),
  ).join("");
}
export async function limit(env, req, action, max) {
  const ip = req.headers.get("cf-connecting-ip") || "local";
  const key = await sign(env.AUTH_SECRET, action + ":" + ip);
  const now = Date.now();
  const row = await env.DB.prepare(
    "INSERT INTO limits VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET hits=CASE WHEN expires<? THEN 1 ELSE hits+1 END,expires=CASE WHEN expires<? THEN excluded.expires ELSE expires END WHERE hits<? OR expires<? RETURNING hits",
  )
    .bind(key, now + 600000, now, now, max, now)
    .first();
  check(row, 429, "Lütfen daha sonra tekrar deneyin.");
  if (Math.random() < 0.02)
    await env.DB.batch(
      ["sessions", "limits"].map((table) =>
        env.DB.prepare(
          "DELETE FROM " +
            table +
            " WHERE rowid IN (SELECT rowid FROM " +
            table +
            " WHERE expires<? LIMIT 100)",
        ).bind(now),
      ),
    );
}
export async function session(env, req) {
  const token = req.headers
    .get("cookie")
    ?.match(/(?:^|; *)rh_session=([a-f0-9-]{72})(?:;|$)/)?.[1];
  if (!token) return null;
  return env.DB.prepare(
    "SELECT digest,admin FROM sessions WHERE digest=? AND expires>?",
  )
    .bind(await sign(env.AUTH_SECRET, token), Date.now())
    .first();
}
export async function auth(env, req) {
  const cookie = (token, ttl) =>
    json(
      {},
      {
        "Set-Cookie":
          "rh_session=" +
          token +
          "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" +
          ttl +
          (new URL(req.url).protocol === "https:" ? "; Secure" : ""),
      },
    );
  if (req.method === "POST") {
    await limit(env, req, "login", 8);
    const { email, proof } = await req.json();
    check(typeof email === "string" && /^[a-f0-9]{64}$/.test(proof));
    const user = await env.DB.prepare("SELECT * FROM admins WHERE email=?")
      .bind(email.trim().toLowerCase())
      .first();
    const hash = await sign(env.AUTH_SECRET, (user?.salt || "") + ":" + proof);
    check(
      user?.verifier &&
        crypto.subtle.timingSafeEqual(encode(hash), encode(user.verifier)),
      401,
      "Giriş başarısız.",
    );
    const token = crypto.randomUUID() + crypto.randomUUID();
    await env.DB.prepare("INSERT INTO sessions VALUES(?,?,?)")
      .bind(await sign(env.AUTH_SECRET, token), user.id, Date.now() + 28800000)
      .run();
    return cookie(token, 28800);
  }
  const current = await session(env, req);
  if (req.method === "DELETE") {
    if (current)
      await env.DB.prepare("DELETE FROM sessions WHERE digest=?")
        .bind(current.digest)
        .run();
    return cookie("", 0);
  }
  check(req.method === "GET", 405);
  check(current, 401);
  return json();
}

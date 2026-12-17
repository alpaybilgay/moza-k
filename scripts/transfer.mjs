import fs from "node:fs";
import { createHash } from "node:crypto";
import { createInterface } from "node:readline";
import { once } from "node:events";
import { MongoClient } from "mongodb";
import { quote } from "./admin.mjs";
const tables = {
  blogs: "blogs",
  pressitems: "press",
  experiences: "experiences",
  workshops: "experiences",
  testimonials: "testimonials",
  sitesettings: "settings",
  visits: "visits",
  adminusers: "admins",
};
const hash = () => createHash("sha256");
const line = async (stream, text) => {
  if (!stream.write(text + "\n")) await once(stream, "drain");
};
const close = async (stream) => {
  stream.end();
  await once(stream, "finish");
};
const secure = { mode: 0o600, flags: "wx" };
async function dump(folder) {
  const client = new MongoClient(process.env.MONGODB_URI, {
    readPreference: "primary",
    retryWrites: false,
  });
  try {
    const db = client.db();
    const names = (
      await db.listCollections({}, { nameOnly: true }).toArray()
    ).map((c) => c.name);
    const unknown = names.filter(
      (n) => !Object.hasOwn(tables, n) && !n.startsWith("system."),
    );
    if (unknown.length)
      throw Error("Unmapped collections: " + unknown.join(","));
    const manifest = {};
    for (const name of names.filter((n) => Object.hasOwn(tables, n))) {
      const out = fs.createWriteStream(folder + "/" + name + ".ndjson", secure);
      const sum = hash();
      const collection = db.collection(name);
      const expected = await collection.countDocuments();
      let count = 0;
      const projection =
        name === "adminusers"
          ? { email: 1, name: 1, createdAt: 1, updatedAt: 1 }
          : undefined;
      for await (const doc of collection
        .find({}, { projection })
        .sort({ _id: 1 })) {
        const raw = JSON.stringify(doc);
        await line(out, raw);
        sum.update(raw + "\n");
        count++;
      }
      await close(out);
      if (count !== expected || count !== (await collection.countDocuments()))
        throw Error("Source changed: " + name);
      manifest[name] = { count, sha256: sum.digest("hex") };
    }
    fs.writeFileSync(
      folder + "/manifest.json",
      JSON.stringify(manifest, null, 2),
      { flag: "wx", mode: 0o600 },
    );
  } finally {
    await client.close();
  }
}
export function records(name, doc) {
  if (!Object.hasOwn(tables, name) || !doc._id || typeof doc._id !== "string")
    throw Error("Missing ID or invalid collection");
  const table = tables[name];
  if (name === "adminusers") {
    const { _id, email, name: label, createdAt, updatedAt } = doc;
    if (!email) throw Error("Missing email");
    return [[table, { _id, email, name: label, createdAt, updatedAt }]];
  }
  if (name === "workshops") {
    doc.image ??= doc.imageUrl;
    doc.subtitle ??= doc.category;
    doc.legacyWorkshop = true;
  }
  if (name === "blogs") {
    doc.published ??= false;
    if (!doc.slug || /[/?#]/.test(doc.slug)) throw Error("Invalid slug");
  }
  if (name === "pressitems") {
    doc.isPublished ??= false;
    if (doc.url && doc.url !== "#" && !/^https?:\/\//i.test(doc.url))
      throw Error("Unsafe press link");
  }
  if (name === "testimonials") {
    doc.status ??= doc.approved === true ? "approved" : "pending";
    if (doc.approved === false && doc.status === "approved")
      throw Error("Conflicting moderation flags");
    doc.approved = doc.status === "approved";
    const replies = doc.replies || [];
    delete doc.replies;
    return [
      [table, doc],
      ...replies.map((r, i) => [
        table,
        {
          ...r,
          _id: r._id || r.id || doc._id + "-reply-" + i,
          parentId: doc._id,
          comment: r.text,
          source: doc.source,
          createdAt: r.createdAt || doc.createdAt,
          replyIndex: i,
          status: r.status || (r.approved === false ? "pending" : "approved"),
          approved: r.status ? r.status === "approved" : r.approved !== false,
        },
      ]),
    ];
  }
  return [[table, doc]];
}
export function insert(table, doc) {
  if (!Object.values(tables).includes(table)) throw Error("Unknown table");
  const raw = JSON.stringify(doc);
  if (raw.includes("\u0000")) throw Error("NUL in JSON");
  // A conflicting row is never overwritten. A mismatch deliberately fails NOT NULL.
  const sql =
    table === "admins"
      ? "INSERT INTO admins(id,email,profile) VALUES(" +
        [doc._id, doc.email, raw].map(quote).join(",") +
        ") ON CONFLICT(id) DO UPDATE SET profile=NULL WHERE profile<>excluded.profile OR email<>excluded.email;"
      : "INSERT INTO " +
        table +
        "(doc) VALUES(" +
        quote(raw) +
        ") ON CONFLICT(id) DO UPDATE SET doc=NULL WHERE doc<>excluded.doc;";
  if (Buffer.byteLength(sql) > 99000)
    throw Error("D1 SQL statement too large: " + table + " " + doc._id);
  return sql;
}
async function prepare(folder) {
  const manifest = JSON.parse(fs.readFileSync(folder + "/manifest.json"));
  const counts = {},
    seen = new Set();
  const temp = folder + "/import.sql.partial";
  const out = fs.createWriteStream(temp, { mode: 0o600 });
  for (const [name, meta] of Object.entries(manifest)) {
    if (!Object.hasOwn(tables, name)) throw Error("Unknown collection");
    const sum = hash();
    let count = 0;
    for await (const raw of createInterface({
      input: fs.createReadStream(folder + "/" + name + ".ndjson"),
      crlfDelay: Infinity,
    })) {
      sum.update(raw + "\n");
      count++;
      for (const [table, doc] of records(name, JSON.parse(raw))) {
        const key = table + ":" + doc._id;
        if (seen.has(key)) throw Error("Source ID collision: " + key);
        seen.add(key);
        counts[table] = (counts[table] || 0) + 1;
        await line(out, insert(table, doc));
      }
    }
    if (meta.count !== count || sum.digest("hex") !== meta.sha256)
      throw Error("Integrity failure: " + name);
  }
  await close(out);
  fs.writeFileSync(
    folder + "/verify.sql",
    [...new Set(Object.values(tables))]
      .map((table) => [table, counts[table] || 0])
      .map(
        ([table, n]) =>
          "SELECT '" +
          table +
          "' AS target," +
          n +
          " AS expected,COUNT(*) AS actual,COUNT(*)=" +
          n +
          " AS matches FROM " +
          table +
          ";",
      )
      .join("\n") + "\nSELECT COUNT(*) AS orphan_replies FROM testimonials r LEFT JOIN testimonials p ON p.id=r.parent WHERE r.parent IS NOT NULL AND p.id IS NULL;\nSELECT COUNT(*) AS orphan_sessions FROM sessions s LEFT JOIN admins a ON a.id=s.admin WHERE a.id IS NULL;\nSELECT (SELECT count(*) FROM visits)=COALESCE(sum(n),0) AS visit_totals_match FROM daily;\nWITH expected AS (SELECT date(at,'+3 hours') day, path, count(*) n FROM visits GROUP BY 1,2), missing AS (SELECT * FROM expected EXCEPT SELECT * FROM daily), extra AS (SELECT * FROM daily EXCEPT SELECT * FROM expected) SELECT (SELECT count(*) FROM missing)+(SELECT count(*) FROM extra) AS visit_groups_mismatched;\n",
    { mode: 0o600 },
  );
  fs.renameSync(temp, folder + "/import.sql");
  console.log(counts);
}
if (import.meta.main) {
  const [cmd, label] = process.argv.slice(2);
  if (!label || !/^[a-z0-9_-]+$/i.test(label))
    throw Error("Use export or prepare plus a snapshot name");
  const folder = "private-data/" + label;
  if (cmd === "export") {
    if (fs.existsSync(folder)) throw Error("Use a fresh directory");
    fs.mkdirSync(folder, { recursive: true, mode: 0o700 });
    try {
      await dump(folder);
    } catch {
      throw Error(
        "Export failed. Check read-only access, mapped collections and snapshot consistency.",
      );
    }
  } else if (cmd === "prepare") await prepare(folder);
  else throw Error("Unknown operation");
}

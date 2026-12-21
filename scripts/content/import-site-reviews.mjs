import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { quote } from "../admin.mjs";

const output = process.argv[2];
if (!output) throw new Error("Pass a new output SQL file path.");

const archive = JSON.parse(
  readFileSync(new URL("../old_site_reviews_full.json", import.meta.url), "utf8"),
);
const months = "Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık".split(" ");
const statements = archive.map((review, index) => {
  const { author, comment, date, replies } = review;
  const hash = createHash("sha256").update(JSON.stringify([author, date, comment])).digest("hex");
  const id = "old-site-" + hash.slice(0, 32);
  const [month, year] = date.split(" ");
  const createdAt = new Date(Date.UTC(Number(year), months.indexOf(month), 1, 0, 0, index)).toISOString();
  const doc = { ...review, _id: id, createdAt, approved: true };
  doc.replies = replies.map((reply, i) => ({ ...reply, id: `${id}-reply-${i + 1}` }));
  return `INSERT INTO testimonials(doc) SELECT ${quote(JSON.stringify(doc))}
WHERE NOT EXISTS (SELECT 1 FROM testimonials WHERE id = ${quote(id)});\n`;
});

writeFileSync(output, statements.join(""), { encoding: "utf8", flag: "wx" });

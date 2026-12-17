import fs from "node:fs";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
const report = [];
const source =
  process.argv[2] ||
  (fs.existsSync("visual/opennext-845f74c")
    ? "visual/opennext-845f74c"
    : "tests/baseline");
for (const name of fs.readdirSync(source).filter((n) => n.endsWith(".png"))) {
  const [a, b] = [source, "visual/after"].map((dir) =>
    PNG.sync.read(fs.readFileSync(dir + "/" + name)),
  );
  const width = Math.max(a.width, b.width),
    height = Math.max(a.height, b.height);
  const pad = (image) => {
    const out = new PNG({ width, height });
    PNG.bitblt(image, out, 0, 0, image.width, image.height, 0, 0);
    return out.data;
  };
  const diff = new PNG({ width, height });
  const pixels = pixelmatch(pad(a), pad(b), diff.data, width, height, {
    threshold: 0,
    includeAA: true,
  });
  report.push({ name, pixels, before: a.height, after: b.height });
  if (!pixels && fs.existsSync("visual/diff/" + name))
    fs.unlinkSync("visual/diff/" + name);
  if (pixels) {
    fs.mkdirSync("visual/diff", { recursive: true });
    fs.writeFileSync("visual/diff/" + name, PNG.sync.write(diff));
  }
}
fs.writeFileSync("visual/results.json", JSON.stringify(report, null, 2));
console.log(
  report.length,
  report.filter((r) => r.pixels),
);
if (report.length !== 42 || report.some((r) => r.pixels)) process.exitCode = 1;

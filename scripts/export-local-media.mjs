import { createHash } from "node:crypto";
import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";

const [snapshotPath, outputPath] = process.argv.slice(2);
if (!snapshotPath || !outputPath) {
  throw new Error("Pass the R2 snapshot directory and a new output directory.");
}

const output = resolve(outputPath);
const scratch = resolve(output, "inventory-copy");
await mkdir(output, { mode: 0o700 });
await cp(snapshotPath, resolve(scratch, "r2"), { recursive: true });
const { r2_buckets: buckets } = JSON.parse(
  await readFile(new URL("../wrangler.jsonc", import.meta.url), "utf8"),
);
const runtime = new Miniflare(convertV4MiniflareOptions({
  resourcePersistencePath: scratch,
  modules: true,
  script: "export default { fetch() { return new Response() } }",
  r2Buckets: Object.fromEntries(buckets.map(({ binding, bucket_name }) => [binding, bucket_name])),
}));

const manifest = [];
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
try {
  for (const { binding, bucket_name } of buckets) {
    const bucket = await runtime.getR2Bucket(binding);
    let cursor;
    do {
      const page = await bucket.list({ cursor, include: ["httpMetadata", "customMetadata"] });
      for (const { key, size } of page.objects) {
        const object = await bucket.get(key);
        const bytes = Buffer.from(await object.arrayBuffer());
        if (bytes.length !== size) throw new Error(`Size mismatch for ${key}`);
        const file = `${binding}-${manifest.length}.bin`;
        const path = resolve(output, file);
        await writeFile(path, bytes, { flag: "wx", mode: 0o600 });
        const sha256 = hash(bytes);
        if (hash(await readFile(path)) !== sha256) throw new Error(`Hash mismatch for ${key}`);
        manifest.push({ binding, bucket: bucket_name, key, file, size, sha256,
          httpMetadata: object.httpMetadata, customMetadata: object.customMetadata });
      }
      cursor = page.truncated ? page.cursor : undefined;
    } while (cursor);
    console.log(binding, manifest.filter((item) => item.binding === binding).length);
  }
  await writeFile(resolve(output, "manifest.json"), JSON.stringify(manifest, null, 2), {
    flag: "wx", mode: 0o600,
  });
} finally {
  await runtime.dispose();
}

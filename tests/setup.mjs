import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { adminSQL } from "../scripts/admin.mjs";
const password = crypto.randomUUID();
const email = "local-" + crypto.randomUUID() + "@example.invalid";
const secret = fs
  .readFileSync(".dev.vars", "utf8")
  .match(/^AUTH_SECRET=(.+)$/m)[1];
fs.mkdirSync("private-data", { recursive: true, mode: 0o700 });
fs.writeFileSync(
  "private-data/test.json",
  JSON.stringify({ email, password }),
  { mode: 0o600 },
);
fs.writeFileSync(
  "private-data/test.sql",
  await adminSQL(email, password, secret),
  { mode: 0o600 },
);
execFileSync(
  process.execPath,
  [
    "node_modules/wrangler/bin/wrangler.js",
    "d1",
    "execute",
    "DB",
    "--local",
    "--config",
    "wrangler.jsonc",
    "--file=private-data/test.sql",
  ],
  { stdio: "inherit" },
);

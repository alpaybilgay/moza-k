import { derive } from "../src/lib/password.mjs";
import { sign } from "../worker/security.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
export const quote = (s) => "'" + String(s).replaceAll("'", "''") + "'";
export async function adminSQL(email, password, secret) {
  email = email.trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 16)
    throw Error("Invalid email or password shorter than 16 characters");
  const salt = crypto.randomUUID();
  const verifier = await sign(
    secret,
    salt + ":" + (await derive(email, password)),
  );
  return (
    "INSERT INTO admins(id,email,salt,verifier,profile) VALUES(" +
    [crypto.randomUUID(), email, salt, verifier, "{}"].map(quote).join(",") +
    ") ON CONFLICT(email) DO UPDATE SET salt=excluded.salt,verifier=excluded.verifier;\nDELETE FROM sessions WHERE admin=(SELECT id FROM admins WHERE email=" +
    quote(email) +
    ");"
  );
}
if (import.meta.main) {
  mkdirSync("private-data", { recursive: true, mode: 0o700 });
  writeFileSync(
    "private-data/admin.sql",
    await adminSQL(
      process.env.ADMIN_EMAIL,
      process.env.ADMIN_PASSWORD,
      process.env.AUTH_SECRET,
    ),
    { mode: 0o600, flag: "wx" },
  );
}

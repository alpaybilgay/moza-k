import { json } from "./security.mjs";

// Only serve validated D1 rows. An empty feed must not trigger a paid API call.
export async function tripadvisor(env, synced = []) {
  return json({ reviews: synced });
}

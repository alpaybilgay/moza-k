import next from "../.open-next/worker.js";
import { api } from "./api.mjs";
const worker = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (env.LOCAL === "1" && !["127.0.0.1", "localhost"].includes(url.hostname))
      return new Response(null, { status: 503 });
    if (
      env.AUTH_SECRET?.length < 32 ||
      !env.AUTH_SECRET ||
      !env.MEDIA ||
      !env.DB ||
      !env.MEDIA_URL ||
      !env.SITE_URL
    )
      return new Response(null, { status: 503 });
    if (url.pathname.startsWith("/api/")) return api(request, env, ctx);
    return next.fetch(request, env, ctx);
  },
};
export default worker;

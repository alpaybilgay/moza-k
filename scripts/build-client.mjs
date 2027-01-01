import { build, createBuilder } from "vite";
import react from "@vitejs/plugin-react";

process.env.NODE_ENV = "production";
process.env.WORKER_CONFIG = "wrangler.client.jsonc";
await build({
  configFile: false,
  plugins: [react()],
  build: {
    ssr: "scripts/client-shells.jsx",
    outDir: ".wrangler/client-shells",
    rollupOptions: { output: { entryFileNames: "render.mjs" } },
  },
});
const { renderShells } = await import(
  new URL("../.wrangler/client-shells/render.mjs", import.meta.url).href
);
const shells = renderShells();
if (!shells["/"].includes("__RH_YEAR__")) throw Error("Missing footer year");
const builder = await createBuilder({
  define: { "globalThis.__RH_SHELLS__": JSON.stringify(shells) },
  // Cloudflare's Vite plugin includes local preview secrets by default.
  plugins: [
    {
      name: "exclude-preview-secrets",
      generateBundle: {
        order: "post",
        handler(_, bundle) {
          delete bundle[".dev.vars"];
        },
      },
    },
  ],
});
await builder.buildApp();

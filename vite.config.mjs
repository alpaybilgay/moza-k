import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig(({ command, mode, isPreview }) => {
  const shared = mode === "shared";
  if (shared && (command !== "serve" || isPreview)) {
    throw new Error("Shared bindings are only available with npm run dev:shared.");
  }

  return {
    define: {
      "import.meta.env.VITE_BUILD_ID": JSON.stringify(Date.now().toString(36)),
    },
    plugins: [
      react(),
      cloudflare({
        configPath: shared
          ? "wrangler.shared.jsonc"
          : process.env.WORKER_CONFIG || "wrangler.jsonc",
      }),
    ],
    server: {
      host: "127.0.0.1",
      port: 5173,
      strictPort: true,
      fs: {
        deny: [
          "**/.env*",
          "**/.dev.vars*",
          "**/*.{crt,pem}",
          "**/.git/**",
          "**/.wrangler/**",
          "**/private-data/**",
          "**/wrangler.production.jsonc",
        ],
      },
    },
    preview: { host: "127.0.0.1", port: 4173, strictPort: true },
    build: { minify: true },
  };
});

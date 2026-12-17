export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    sitemap: (process.env.SITE_URL || "http://127.0.0.1:8787") + "/sitemap.xml",
  };
}

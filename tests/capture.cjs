const { chromium } = require("playwright"),
  fs = require("fs");
(async () => {
  const [stage, base] = process.argv.slice(2);
  if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(base)) throw Error("local only");
  function legacy(file, variable) {
    const source = require("node:child_process").execFileSync(
      "git",
      ["show", "70914c7:src/app/" + file + "/page.jsx"],
      { encoding: "utf8" },
    );
    const raw =
      source.split("const " + variable + " = ")[1].split("];")[0] + "]";
    return JSON.parse(raw.replace(/([{,]\s*)(\w+): /g, '$1"$2": '));
  }
  const reviews = legacy("yorumlar", "oldSiteReviews").map((r) => ({
    ...r,
    approved: true,
  }));
  const experiences = legacy("rezervasyon", "FALLBACK_EXPERIENCES");
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--disable-gpu", "--disable-lcd-text", "--font-render-hinting=none"],
  });
  const dir = "visual/" + stage;
  fs.mkdirSync(dir, { recursive: true });
  try {
    await Promise.all(
      [
        [1440, 900],
        [820, 1180],
        [390, 844],
      ].map(async ([width, height]) => {
        const page = await browser.newPage({
          viewport: { width, height },
          timezoneId: "Europe/Istanbul",
          locale: "tr-TR",
        });
        await page.addInitScript(() => {
          if (location.port === "3472")
            localStorage.setItem("adminToken", "visual-fixture");
          Math.random = () => 0.42;
        });
        await page.route("**/*", (r) => {
          const u = new URL(r.request().url());
          if (u.origin !== base) return r.abort();
          if (!u.pathname.startsWith("/api/")) return r.continue();
          return r.fulfill({
            json: {
              success: true,
              rating: 4.9,
              experiences: page.url().endsWith("/rezervasyon")
                ? experiences
                : [],
              press: [],
              blogs: [],
              reviews: [],
              testimonials:
                stage === "after" && u.pathname === "/api/testimonials"
                  ? reviews
                  : [],
              summary: {
                todayCount: 0,
                last7DaysCount: 0,
                last30DaysCount: 0,
                totalCount: 0,
                recentVisits: [],
                dailyStats: [],
                topPages: [],
              },
            },
          });
        });
        for (const path of [
          "/",
          "/hakkinda",
          "/deneyim",
          "/blog",
          "/basinda",
          "/iletisim",
          "/rezervasyon",
          "/yorumlar",
          "/admin/login",
          "/admin",
        ]) {
          const response = await page.goto(base + path, { waitUntil: "load" });
          if (!response.ok()) throw Error(path + response.status());
          for (const tab of path === "/admin"
            ? ["dashboard", "yorumlar", "experiences", "bloglar", "basinda"]
            : [""]) {
            if (tab)
              await page.evaluate(
                (t) =>
                  window.dispatchEvent(
                    new CustomEvent("switchTab", { detail: t }),
                  ),
                tab,
              );
            await page.addStyleTag({
              content:
                "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}",
            });
            await page.waitForTimeout(1000);
            await page.evaluate(() => document.fonts.ready);
            const name =
              width + "-" + (path.slice(1).replace("/", "-") || "home") + tab;
            await page.screenshot({
              path: dir + "/" + name + ".png",
              animations: "disabled",
              fullPage: true,
            });
            console.log(
              name,
              page.url(),
              (await page.locator("body").innerText()).slice(0, 18),
            );
          }
        }
      }),
    );
  } finally {
    await browser.close();
  }
})();

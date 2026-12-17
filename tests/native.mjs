import assert from "node:assert/strict";
import { chromium } from "playwright";
import fs from "node:fs";

const base = "http://127.0.0.1:4173";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const errors = [];
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "no-preference",
  });
  page.setDefaultTimeout(8000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && /hydration|react error/i.test(m.text()))
      errors.push(m.text());
  });
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== base) return route.abort();
    if (
      url.pathname === "/api/testimonials" &&
      route.request().method() === "GET"
    ) {
      return route.fulfill({
        json: {
          success: true,
          testimonials: ["/rhapsodos_original.jpg", "/rhapsodos-logo.webp"].map(
            (image, i) => ({
              _id: "fixture-" + i,
              approved: true,
              status: "approved",
              author: "Test " + i,
              image,
              date: "Test",
            }),
          ),
        },
      });
    }
    return route.continue();
  });
  for (const path of [
    "/",
    "/hakkinda",
    "/blog",
    "/deneyim",
    "/basinda",
    "/iletisim",
    "/rezervasyon",
    "/yorumlar",
    "/admin",
    "/admin/login",
  ]) {
    const res = await fetch(base + path);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.ok(
      html.includes("<main") &&
        html.includes("<title>") &&
        html.includes('name="description"'),
    );
    assert.ok(
      html.includes('rel="canonical" href="' + base + path + '"'),
      path,
    );
    assert.equal(html.includes("noindex, nofollow"), path.startsWith("/admin"));
    assert.ok(!html.includes("/_next/"));
    if (path === "/") assert.ok(html.includes("og:image"));
  }
  assert.equal((await fetch(base + "/missing")).status, 404);
  assert.ok(
    (await (await fetch(base + "/robots.txt")).text()).includes(
      "Disallow: /admin",
    ),
  );
  const sitemap = await (await fetch(base + "/sitemap.xml")).text();
  assert.ok(
    sitemap.includes(base + "/rezervasyon") && !sitemap.includes("/admin"),
  );
  console.log("PASS SSR, canonical, noindex, OG, sitemap, robots, 404");
  await page.goto(base + "/");
  const grid = page.locator('[style*="grid-template-columns"]');
  await grid.waitFor();
  const tiles = grid.locator(":scope > div");
  assert.equal(await tiles.count(), 324);
  const fonts = await page.evaluate(async () => {
    await document.fonts.ready;
    const loaded = [...document.fonts]
      .filter((f) => f.status === "loaded")
      .map((f) => f.family);
    const logo = new Image();
    logo.src = "/rhapsodos_original.jpg";
    await logo.decode();
    return {
      loaded,
      width: logo.naturalWidth,
      face: getComputedStyle(document.body).fontFamily,
    };
  });
  assert.ok(
    fonts.width > 0 &&
      fonts.loaded.some((n) => n.includes("Open Sans")) &&
      fonts.loaded.some((n) => n.includes("Abhaya Libre")),
  );
  assert.match(fonts.face, /Open Sans/);
  const panel = grid.locator("../..");
  const state = () =>
    tiles.evaluateAll((els) =>
      els.map((el) => ({
        opacity: getComputedStyle(el).opacity,
        delay: parseFloat(el.style.transitionDelay),
        ms: el.style.transitionDuration,
        transform: getComputedStyle(el).transform,
      })),
    );
  assert.ok((await state()).every((t) => t.opacity === "0"));
  await panel.hover();
  await page.waitForTimeout(300);
  const mid = await state();
  assert.ok(
    mid.some((t) => Number(t.opacity) > 0) &&
      mid.some((t) => t.opacity === "0"),
  );
  assert.equal(new Set(mid.map((t) => t.delay)).size, 324);
  assert.ok(mid.every((t) => t.ms === "450ms"));
  await page.waitForTimeout(1800);
  assert.ok((await state()).every((t) => Number(t.opacity) > 0.94));
  await page.screenshot({ path: "visual/interactions/assembled.png" });
  await page.mouse.move(1, 1);
  await page.waitForTimeout(600);
  assert.ok((await state()).every((t) => t.opacity === "0"));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await panel.hover();
  await page.waitForTimeout(500);
  assert.ok((await state()).every((t) => t.opacity === "0"));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  console.log(
    "PASS local font files, hero JPEG, 324 tiles, hover timing, reset, reduced motion",
  );
  const link = page.locator('nav a[href="/hakkinda"]').first();
  const color = () => link.evaluate((el) => getComputedStyle(el).color);
  const normal = await color();
  await link.hover();
  await page.waitForTimeout(400);
  assert.notEqual(await color(), normal);
  await page.setViewportSize({ width: 390, height: 844 });
  const menu = page.getByLabel("Menüyü Aç");
  await menu.click();
  await page.waitForTimeout(500);
  await page.locator('nav a[href="/yorumlar"]').last().click();
  await page.waitForURL(base + "/yorumlar");
  const img = page.getByAltText("Ziyaretçi Defteri Görseli");
  await img.waitFor();
  assert.equal(await img.getAttribute("src"), "/rhapsodos_original.jpg");
  await page.getByLabel("Sonraki Sayfa").click();
  await page.waitForFunction(() =>
    document
      .querySelector('img[alt="Ziyaretçi Defteri Görseli"]')
      .src.endsWith("webp"),
  );
  await page.getByLabel("Önceki Sayfa").click();
  await page.waitForFunction(() =>
    document
      .querySelector('img[alt="Ziyaretçi Defteri Görseli"]')
      .src.endsWith("jpg"),
  );
  assert.equal(
    await page.locator("link[rel=canonical]").getAttribute("href"),
    base + "/yorumlar",
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS link hover, mobile drawer, client navigation, guestbook forward/back, hydration",
  );
  if (process.env.CHECK_EXTERNAL === "1") {
    const remote = await browser.newPage();
    const source = fs.readFileSync("src/app/admin/page.jsx", "utf8");
    const urls = [
      ...new Set(source.match(/https:\/\/images\.unsplash\.com\/[^"]+/g)),
    ];
    assert.ok(urls.length);
    await remote.route("**/*", (r) =>
      urls.includes(r.request().url()) ? r.continue() : r.abort(),
    );
    for (const url of urls) {
      const size = await remote.evaluate(async (u) => {
        const img = new Image();
        img.src = u;
        await img.decode();
        return img.naturalWidth;
      }, url);
      assert.ok(size > 0);
      console.log("PASS Unsplash", new URL(url).pathname, size);
    }
  }
} finally {
  await browser.close();
}

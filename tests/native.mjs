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
    if (["/api/google-reviews", "/api/tripadvisor-reviews"].includes(url.pathname)) {
      const location = url.pathname.includes("google") ? "Google" : "Tripadvisor";
      const reviews = Array.from({ length: 100 }, (_, i) => ({
        id: location + i, location, rating: 5, language: "it", date: "16 Temmuz 2025",
        author: "Test " + i, comment: "Originale " + i,
        sourceUrl: "https://example.invalid/" + i,
        replies: [{ id: "owner", source: "owner", author: "Gestore", text: "Grazie" }],
      }));
      if (location === "Tripadvisor") {
        Object.assign(reviews[0], {language:"tr", comment:"Özgün yorum. ".repeat(30), replies:[
          {id:"a", language:"tr", text:"Teşekkürler"},
          {id:"b", language:"en", text:"Thank you"},
        ]});
        Object.assign(reviews[1], {language:"en", comment:"Great visit", replies:[]});
        reviews.splice(2, 0, {id:"skip", isMachineTranslated:true, comment:"Translated"});
      }
      return route.fulfill({ json: { success: true, reviews } });
    }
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
    if (!path.startsWith("/admin")) {
      assert.ok(html.includes('rel="canonical" href="https://rhapsodosmozaik.com' + path + '"'), path);
    } else {
      assert.ok(!html.includes('rel="canonical"'), path);
    }
    assert.ok(html.includes("noindex, nofollow"), path);
    assert.equal(res.headers.get("x-robots-tag"), "noindex, nofollow");
    assert.ok(!html.includes("/_next/"));
    if (path === "/") assert.ok(html.includes("og:image"));
  }
  assert.equal((await fetch(base + "/missing")).status, 404);
  const robots = await (await fetch(base + "/robots.txt")).text();
  assert.ok(!robots.includes("Sitemap:") && !robots.includes("Disallow: /admin"));
  assert.equal((await fetch(base + "/sitemap.xml")).status, 404);
  console.log("PASS SSR, canonical, local noindex, OG, robots and 404");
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
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const trip = page.getByRole("region", { name: "Tripadvisor yorum galerisi" });
    await trip.waitFor();
    const cards = trip.locator("article");
    await cards.nth(width === 390 ? 0 : 1).waitFor();
    await trip.press("Home");
    assert.equal(await cards.count(), width === 390 ? 1 : 2);
    if (width === 1440) {
      const [left, right] = await Promise.all([cards.first().boundingBox(), cards.last().boundingBox()]);
      assert.ok(right.x >= left.x + left.width && Math.abs(left.y-right.y)<1);
    } else {
      await trip.locator("article").evaluate(el => {
        const fire = (type, x) => {
          const touch = new Touch({identifier: 1, target: el, clientX: x, clientY: 100});
          el.dispatchEvent(new TouchEvent(type, {bubbles:true, touches:type==="touchstart"?[touch]:[], changedTouches:[touch]}));
        };
        fire("touchstart", 290);
        fire("touchend", 65);
      });
      await trip.getByText("Great visit", {exact:true}).waitFor();
      await trip.press("ArrowLeft");
    }
    await trip.getByLabel("Sonraki Tripadvisor yorumu").click();
    assert.equal(await cards.first().locator("p").first().innerText(), "Great visit");
    assert.equal(await cards.first().locator('[lang="en"]').count(), 1);
    assert.equal(await cards.first().getByRole("button", {name:"İşletme yanıtını gör"}).count(), 0);
    await trip.getByLabel("Önceki Tripadvisor yorumu").click();
    assert.ok((await cards.first().locator("p").first().innerText()).startsWith("Özgün yorum."));
    await trip.press("End");
    assert.ok(await trip.getByLabel("Sonraki Tripadvisor yorumu").isDisabled());
    assert.equal(await cards.last().locator("p").first().innerText(), "Originale 9");
    await trip.press("Home");
    const first = cards.first();
    assert.equal(await first.locator('div[lang="tr"]').count(), 1);
    const toggle = first.locator("button[aria-controls]");
    const replies = first.locator("div[id]");
    assert.equal(await toggle.innerText(), "İşletme yanıtını gör");
    assert.equal(await toggle.getAttribute("aria-controls"), await replies.getAttribute("id"));
    assert.equal(await toggle.getAttribute("aria-expanded"), "false");
    assert.ok(await replies.isHidden());
    await first.getByText("Devamını oku").click();
    await toggle.click();
    assert.equal(await toggle.innerText(), "Yanıtı gizle");
    assert.equal(await toggle.getAttribute("aria-expanded"), "true");
    assert.ok(await replies.isVisible());
    assert.equal(await replies.locator("blockquote").count(), 2);
    assert.equal(await replies.locator('p[lang="tr"]').innerText(), "Teşekkürler");
    assert.equal(await replies.locator('p[lang="en"]').innerText(), "Thank you");
    await toggle.press("Enter");
    assert.equal(await toggle.getAttribute("aria-expanded"), "false");
    assert.ok(await replies.isHidden());
    await first.getByText("Kısalt").click();
    assert.equal(await cards.first().locator("time").innerText(),"16 Temmuz 2025");
    await trip.evaluate(el=>el.scrollIntoView({ block: "center", behavior: "instant" }));
    await trip.screenshot({animations:"disabled", path:"visual/interactions/tripadvisor-"+width+".png"});
    const gallery = page.getByRole("region", { name: "Google yorum galerisi" });
    await gallery.waitFor();
    const nav = page.getByRole("navigation", { name: "Google yorum sayfaları" });
    const card = await gallery.locator(":scope > div").first().boundingBox();
    const counter = await gallery.getByRole("status").boundingBox();
    const controls = await nav.boundingBox();
    assert.ok(counter.y >= card.y + card.height);
    assert.ok(controls.y >= counter.y + counter.height);
    assert.ok(Math.abs(controls.x + controls.width / 2 - card.x - card.width / 2) < 1);
    const next = nav.getByLabel("Sonraki yorum");
    const prev = nav.getByLabel("Önceki yorum");
    const verify = async index => {
      assert.equal(await nav.locator('[aria-current="page"]').innerText(), String(index + 1));
      assert.equal(await gallery.locator('p[lang="it"]').textContent(), '"Originale ' + index + '"');
      assert.equal(await gallery.getByText("Grazie").count(), 1);
      assert.equal(await gallery.getByText(/Yanıtla/).count(), 0);
    };
    await gallery.press("Home");
    await verify(0);
    assert.ok(await prev.isDisabled());
    for (let i = 1; i < 100; i++) {
      await next.evaluate(button => button.click());
      await verify(i);
    }
    assert.ok(await next.isDisabled());
    for (let i = 98; i >= 0; i--) {
      await prev.evaluate(button => button.click());
      await verify(i);
    }
    await nav.getByLabel("3. yorum", { exact: true }).click();
    await verify(2);
    await next.evaluate(button => { for (let i = 0; i < 10; i++) button.click(); });
    await verify(12);
    await gallery.press("End");
    await verify(99);
    await nav.getByLabel("97. yorum", { exact: true }).click();
    await verify(96);
    await gallery.press("Home");
    await gallery.evaluate(el => el.parentElement.scrollIntoView({ block: "center", behavior: "instant" }));
    await page.screenshot({ path: `visual/interactions/google-${width}.png` });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  console.log("PASS mobile and desktop Google gallery, 100 reviews, Tripadvisor carousel");
  await page.setViewportSize({ width: 390, height: 844 });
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
    "https://rhapsodosmozaik.com/yorumlar",
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS link hover, mobile drawer, client navigation, guestbook forward/back, hydration",
  );
  await page.route("**/api/tripadvisor-reviews", route => route.fulfill({json:{success:true,reviews:[]}}));
  await Promise.all([page.waitForResponse(res=>res.url().endsWith("/api/tripadvisor-reviews")),page.reload()]);
  await page.getByRole("region", { name: "Google yorum galerisi" }).waitFor();
  assert.equal(await page.getByRole("region", { name: "Tripadvisor yorum galerisi" }).count(),0);
  console.log("PASS empty Tripadvisor feed hidden");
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

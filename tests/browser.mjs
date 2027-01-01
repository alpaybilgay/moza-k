import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const creds = JSON.parse(fs.readFileSync("private-data/test.json"));
const base =
  process.env.ISOLATED_TEST === "1"
    ? "http://127.0.0.1:8791"
    : "http://127.0.0.1:4173";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  page.setDefaultTimeout(7500);
  await page.route("**/*", (r) =>
    new URL(r.request().url()).origin === base ? r.continue() : r.abort(),
  );
  page.on("dialog", (d) => {
    if (d.type() !== "confirm") console.log("dialog", d.message());
    return d.accept();
  });
  page.on("pageerror", (err) => console.log(err.message.slice(0, 140)));
  const button = (name) => page.getByRole("button", { name, exact: true });
  const click = async (name) => button(name).click();
  await page.goto(base + "/admin/login");
  await page.locator("[type=email]").fill(creds.email);
  await page.locator("[type=password]").fill(creds.password);
  await page.locator("form button").click();
  await page.waitForURL(base + "/admin");
  await page.locator("tbody").first().waitFor();
  console.log("PASS dashboard");
  for (const [tab, add, placeholder, kind] of [
    ["Blog Yazıları", "Yazı Ekle", "Başlık", "blogs"],
    ["Basında", "Haber Ekle", "Başlık", "press"],
    [
      "Etkinlikler",
      "Yeni Etkinlik Ekle",
      "örn. Troya'nın Fısıltıları",
      "experiences",
    ],
  ]) {
    const title = "Browser " + crypto.randomUUID().slice(0, 8);
    await click(tab);
    await click(add);
    for (const field of await page.locator("form [required]").all()) {
      if (!(await field.inputValue())) await field.fill("Test");
    }
    await page.getByPlaceholder(placeholder, { exact: true }).fill(title);
    if (kind === "blogs") {
      await page.getByLabel("Makale içeriği").fill("Test");
      await click("Galeriden Seç");
      await page.locator("form button img").first().click();
    }
    if (kind === "press") {
      await page.getByLabel("Sıra (1").fill("2");
      await page.getByLabel("Haber Adresi (URL)").fill("https://example.com/haber");
      await page.getByLabel("Yayın kuruluşu").fill("Örnek Yayın");
      await page.getByLabel("Haberin yayın tarihi").fill("2026-01-02");
      await page.getByLabel("Özgün açıklama").fill(
        "Çanakkale’deki sergiye ayrılan bu haber, Rhapsodos Mozaik’in Troya anlatısını ve taşlarla çalışma deneyimini okurlarla buluşturuyor. Haberin bağlantısı basın arşivinde yer alıyor.",
      );
    }
    const save = async (method) => {
      const result = page.waitForResponse(
        (r) =>
          r.url().includes("/api/admin/" + kind) &&
          r.request().method() === method,
      );
      await click("Kaydet");
      const response = await result;
      assert.equal(response.status(), 200);
      return response.json();
    };
    const data = await save("POST");
    if (kind === "press") assert.equal(data.pressItem.order, 2);
    const row = page.locator("tr").filter({ hasText: title });
    if (kind === "blogs") {
      const search = page.getByPlaceholder(
        "Başlığa veya kategoriye göre ara...",
      );
      await search.fill("no-match-" + crypto.randomUUID());
      await row.waitFor({ state: "detached" });
      await search.fill(title);
      await row.waitFor();
      await page.locator("select").selectOption("draft");
      await row.waitFor({ state: "detached" });
      await page.locator("select").selectOption("published");
      await row.waitFor();
      await search.fill("");
      console.log("PASS blog search and publication filter");
    }
    await row.getByTitle("Düzenle").click();
    await page
      .getByPlaceholder(placeholder, { exact: true })
      .fill(title + " updated");
    const manualTitle = "Arama sonucu " + title;
    const settings = page.locator("form details").filter({ hasText: "SEO ayarları" });
    await settings.locator("summary").click();
    await settings.getByLabel("SEO başlığı").fill(manualTitle);
    await settings.getByText(manualTitle, { exact: true }).waitFor();
    await settings.getByRole("button", { name: "Otomatik SEO değerlerine dön" }).click();
    assert.equal(await settings.getByLabel("SEO başlığı").inputValue(), "");
    await settings.getByLabel("SEO başlığı").fill(manualTitle);
    await save("PATCH");
    await row
      .getByText(title + " updated", { exact: true })
      .first()
      .waitFor();
    {
      const path = kind === "blogs" ? "/blog/" + data.blog.slug
        : kind === "press" ? "/basinda/" + data.pressItem.slug
        : "/deneyim/" + data.experience.slug;
      const detail = await browser.newPage();
      await detail.route("**/*", (r) =>
        new URL(r.request().url()).origin === base ? r.continue() : r.abort(),
      );
      for (const [width, height] of [
        [390, 844],
        [820, 1180],
        [1440, 900],
      ]) {
        await detail.setViewportSize({ width, height });
        await detail.goto(base + path);
        await detail
          .locator("main h1")
          .filter({ hasText: title })
          .waitFor({ timeout: 5000 });
        assert.equal(detail.url(), base + path);
        assert.equal(await detail.title(), manualTitle);
        assert.ok(await detail.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        await detail.screenshot({
          path: "visual/details/" + width + "-" + kind + ".png",
          fullPage: true,
          animations: "disabled",
        });
      }
      if (kind === "experiences") {
        const workshop = title + " updated";
        const floating = detail.getByRole("link", {
          name: "WhatsApp ile İletişime Geçin",
        });
        const message = (url) => new URL(url).searchParams.get("text");
        await detail.locator(`main a[href="/rezervasyon?atolye=${data.experience._id}"]`).click();
        await detail.waitForURL(
          base + "/rezervasyon?atolye=" + data.experience._id,
        );
        await detail.evaluate(() => {
          window.open = (url) => {
            window.reservation = url;
          };
        });
        await detail
          .getByRole("button", { name: "WhatsApp ile Rezervasyon" })
          .click();
        assert.ok(
          message(await detail.evaluate(() => window.reservation)).includes(
            workshop,
          ),
        );
        assert.ok(
          message(await floating.getAttribute("href")).includes(workshop),
        );
      }
      await detail.close();
    }
    await row.getByTitle("Sil").click();
    await row.waitFor({ state: "detached" });
    console.log("PASS browser CRUD", kind);
  }
  const review = "Browser moderation " + crypto.randomUUID();
  const guest = await browser.newPage({
    viewport: { width: 390, height: 844 },
  });
  await guest.route("**/*", (r) =>
    new URL(r.request().url()).origin === base ? r.continue() : r.abort(),
  );
  await guest.goto(base + "/yorumlar");
  await guest.getByPlaceholder("örn. Elif Yılmaz").fill("Test");
  await guest.locator("form textarea").fill(review);
  const created = guest.waitForResponse(
    (r) =>
      r.url().endsWith("/api/testimonials") && r.request().method() === "POST",
  );
  await guest.locator('form button[type="submit"]').click();
  assert.equal((await (await created).json()).testimonial.status, "pending");
  await guest.locator("#defter-yorumlari").getByText(review, { exact: false }).waitFor();
  await guest.reload();
  await guest.locator("#defter-yorumlari").getByText(review, { exact: false }).waitFor();
  await guest.close();
  console.log("PASS mobile review submission and visibility after reload");
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  const badge = button("Yorumlar").locator("span");
  await badge.waitFor();
  const count = Number(await badge.innerText());
  await click("Yorumlar");
  const card = page
    .locator("div")
    .filter({ has: page.getByText(JSON.stringify(review), { exact: true }) })
    .filter({ has: button("Düzenle") })
    .last();
  await card.getByText("Onay bekliyor", { exact: true }).waitFor();
  await card.getByText("Onayla").click();
  await card.getByText("Onayla").waitFor({ state: "detached" });
  await card.getByText("Yanıtla", { exact: true }).waitFor();
  assert.equal(Number(await badge.count() ? await badge.innerText() : 0), count - 1);
  await card.getByText("Yanıtla", { exact: true }).click();
  await page.getByLabel("Rhapsodos Mozaik adına yanıt").fill(review + " reply");
  await click("Yanıtı Yayınla");
  await page.getByText(JSON.stringify(review + " reply"), { exact: true }).waitFor();
  await card.getByText("Düzenle", { exact: true }).click();
  await card.locator("textarea").fill(review + " edited");
  await click("Kaydet");
  const edited = page.locator("div")
    .filter({ has: page.getByText(JSON.stringify(review + " edited"), { exact: true }) })
    .filter({ has: button("Yorumu Sil") }).last();
  await edited.getByText("Yorumu Sil").click();
  await edited.waitFor({ state: "detached" });
  const rejected = review + " rejected";
  const posted = await page.request.post(base + "/api/testimonials", {
    headers: { Origin: base }, data: { author: "Test", comment: rejected },
  });
  assert.equal(posted.status(), 200);
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  const fresh = page.locator("div").filter({ has: page.getByText(JSON.stringify(rejected), { exact: true }) })
    .filter({ has: button("Reddet") }).last();
  await fresh.getByText("Reddet").click();
  await page.getByText(JSON.stringify(rejected), { exact: true }).waitFor({ state: "detached" });
  const visible = await (await page.request.get(base + "/api/testimonials")).json();
  assert.ok(!visible.testimonials.some(item => item.comment === rejected));
  console.log("PASS sidebar badge and reject from open moderation list");
  assert.equal(await button("Görsel Yorum Ekle").count(), 0);
  await click("Görsel Yorumlar");
  await button("Görsel Yorum Ekle").waitFor();
  const uploaded = page.waitForResponse(
    (r) =>
      r.url().endsWith("/api/admin/testimonials") &&
      r.request().method() === "POST",
  );
  await page
    .locator("input[type=file]")
    .setInputFiles("public/rhapsodos-logo.webp");
  const { testimonial } = await (await uploaded).json();
  const photo = page
    .locator("div")
    .filter({ has: page.locator('img[src="' + testimonial.image + '"]') })
    .filter({ has: button("Yorumu Sil") })
    .last();
  await photo.waitFor();
  await click("Yorumlar");
  await photo.waitFor({ state: "detached" });
  await click("Görsel Yorumlar");
  await photo.getByText("Yorumu Sil").click();
  await photo.waitFor({ state: "detached" });
  await click("Siteden Çıkış");
  await page.waitForURL(base + "/");
  assert.equal((await page.request.get(base + "/api/auth")).status(), 401);
  await page.goto(base + "/rezervasyon");
  await page.evaluate(() => {
    window.open = (u) => {
      window.reservation = u;
    };
  });
  await page
    .locator("main button")
    .filter({ hasText: /WhatsApp/i })
    .first()
    .click();
  assert.match(
    await page.evaluate(() => window.reservation),
    /^https:\/\/wa\.me\/\d+\?text=/,
  );
  console.log("PASS browser moderation, image guestbook, logout, WhatsApp URL");

  const tracker = await browser.newPage();
  const ids = [];
  await tracker.route(base + "/api/visits", async (route) => {
    ids.push(route.request().postDataJSON().id);
    assert.equal(
      await tracker.evaluate(() => sessionStorage.getItem("tracked_/hakkinda")),
      null,
    );
    if (ids.length === 1)
      return route.fulfill({ status: 503, json: { success: false } });
    if (ids.length === 2)
      return route.fulfill({ json: { success: false } });
    return route.continue();
  });
  await tracker.goto(base + "/hakkinda");
  await tracker.waitForFunction(
    () => sessionStorage.getItem("tracked_/hakkinda") === "true",
  );
  await tracker.reload();
  assert.equal(
    await tracker.evaluate(() => sessionStorage.getItem("tracked_/hakkinda")),
    "true",
  );
  assert.equal(ids.length, 3);
  assert.equal(new Set(ids).size, 1);
  await tracker.close();
  console.log("PASS visit retry keeps the same id and tracks only on success");
} finally {
  await browser.close();
}

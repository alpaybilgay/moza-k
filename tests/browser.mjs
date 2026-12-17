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
      await click("Galeriden Seç");
      await page.locator("form button img").first().click();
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
    const row = page.locator("tr").filter({ hasText: title });
    await row.getByTitle("Düzenle").click();
    await page
      .getByPlaceholder(placeholder, { exact: true })
      .fill(title + " updated");
    await save("PATCH");
    await row
      .getByText(title + " updated", { exact: true })
      .first()
      .waitFor();
    if (kind !== "press") {
      const path =
        kind === "blogs"
          ? "/blog/" + data.blog.slug
          : "/deneyim/" + data.experience._id;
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
          .locator("h1")
          .filter({ hasText: title })
          .waitFor({ timeout: 5000 });
        await detail.screenshot({
          path: "visual/details/" + width + "-" + kind + ".png",
          fullPage: true,
          animations: "disabled",
        });
      }
      await detail.close();
    }
    await row.getByTitle("Sil").click();
    await row.waitFor({ state: "detached" });
    console.log("PASS browser CRUD", kind);
  }
  const create = await page.request.post(base + "/api/testimonials", {
    headers: { origin: base },
    data: { author: "Test", comment: "Browser moderation" },
  });
  assert.equal(create.status(), 200);
  await click("Yorumlar");
  const card = page
    .locator("div")
    .filter({ has: page.getByText('"Browser moderation"', { exact: true }) })
    .filter({ has: button("Yorumu Sil") })
    .last();
  await card.getByText("Onayla").click();
  await card.getByText("Onayla").waitFor({ state: "detached" });
  await card.getByText("Reddet").click();
  await card.getByText("Onayla").waitFor();
  await card.getByText("Yorumu Sil").click();
  await card.waitFor({ state: "detached" });
  await page
    .locator("input[type=file]")
    .setInputFiles("public/rhapsodos-logo.webp");
  await page.getByText("Ziyaretçi Görseli", { exact: true }).first().waitFor();
  await button("Yorumu Sil").first().click();
  await page
    .getByText("Ziyaretçi Görseli", { exact: true })
    .first()
    .waitFor({ state: "detached" });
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
} finally {
  await browser.close();
}

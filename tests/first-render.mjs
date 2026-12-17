import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";

const mode = process.argv[2] || "preview";
assert.ok(["dev", "preview"].includes(mode));
const base = mode === "dev" ? "http://127.0.0.1:5173" : "http://127.0.0.1:4173";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const auth = base + "/api/auth";
const external = (route) => new URL(route.request().url()).origin !== base;

async function verifyFirstPaint(page, pathname, reload = false) {
  const cssGate = Promise.withResolvers();
  const jsGate = Promise.withResolvers();
  const stylesheetRequests = new Set();
  let scriptRequested = false;
  const intercept = async (route) => {
    if (external(route)) return route.abort();
    const request = route.request();
    if (request.resourceType() === "stylesheet") {
      stylesheetRequests.add(request.url());
      await cssGate.promise;
    }
    if (request.resourceType() === "script") {
      scriptRequested = true;
      await jsGate.promise;
    }
    return route.continue();
  };
  await page.route("**/*", intercept);
  try {
    const response = reload
      ? await page.reload({ waitUntil: "commit" })
      : await page.goto(base + pathname, { waitUntil: "commit" });
    assert.ok(response?.ok());
    await page.waitForFunction(
      () =>
        document.querySelector("main") &&
        document.querySelector('head link[rel="stylesheet"]'),
      undefined,
      { polling: 50 },
    );
    const stylesheets = await page
      .locator('head link[rel="stylesheet"]')
      .evaluateAll((links) => links.map((link) => link.href));
    assert.equal(stylesheets.length, mode === "dev" ? 2 : 1);
    for (const href of stylesheets)
      assert.ok(stylesheetRequests.has(href), href);
    // Give Chromium a rendering opportunity while the document is available and CSS is held.
    await page.evaluate(
      () => new Promise((resolve) => setTimeout(resolve, 200)),
    );
    assert.ok(scriptRequested, "The client script was requested and held back");
    assert.equal(
      await page.evaluate(
        () => performance.getEntriesByName("first-contentful-paint").length,
      ),
      0,
      "SSR content painted with the stylesheet still pending",
    );
    cssGate.resolve();
    await page.waitForFunction(
      () => performance.getEntriesByName("first-contentful-paint").length,
    );
    const paint = await page.evaluate(async () => {
      await document.fonts.ready;
      const css = [...document.querySelectorAll('head link[rel="stylesheet"]')];
      return {
        firstContentfulPaint: performance.getEntriesByName(
          "first-contentful-paint",
        )[0].startTime,
        cssResponses: css.map(
          (link) => performance.getEntriesByName(link.href).at(-1)?.responseEnd,
        ),
        cssApplied: css.every((link) => Boolean(link.sheet?.cssRules.length)),
        background: getComputedStyle(document.body).backgroundColor,
        mainPadding: getComputedStyle(document.querySelector("main"))
          .paddingTop,
        fontsLoaded: [...document.fonts].some(
          (font) => font.family === "Open Sans" && font.status === "loaded",
        ),
        fontsPreloaded: [
          ...document.querySelectorAll('head link[rel="preload"][as="font"]'),
        ].filter((link) =>
          performance
            .getEntriesByName(link.href)
            .some((entry) => entry.initiatorType === "link"),
        ).length,
      };
    });
    assert.ok(paint.cssApplied);
    assert.ok(
      paint.cssResponses.every(
        (time) => time > 0 && time <= paint.firstContentfulPaint + 1,
      ),
    );
    assert.equal(paint.background, "rgb(35, 31, 33)");
    assert.equal(paint.mainPadding, "80px");
    assert.ok(paint.fontsLoaded);
    assert.ok(paint.fontsPreloaded >= 2);
    await page.screenshot({
      path: `visual/first-render/${mode}-${pathname.split("/").filter(Boolean).join("-") || "home"}${reload ? "-refresh" : ""}.png`,
    });
    jsGate.resolve();
    await page.waitForLoadState("domcontentloaded");
    console.log(
      `PASS ${mode} ${pathname}${reload ? " hard refresh" : " cold cache"} · styled first paint with JS held`,
    );
  } finally {
    cssGate.resolve();
    jsGate.resolve();
    await page.unrouteAll({ behavior: "ignoreErrors" });
  }
}

try {
  for (const pathname of ["/", "/admin/login", "/admin"]) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (
        message.type() === "error" &&
        /hydrat|react error/i.test(message.text())
      )
        errors.push(message.text());
    });
    if (pathname === "/admin") {
      const { email, password } = JSON.parse(
        readFileSync("private-data/test.json", "utf8"),
      );
      const { derive } = await import("../src/lib/password.mjs");
      const response = await page.request.post(auth, {
        headers: { origin: base },
        data: { email, proof: await derive(email, password) },
      });
      assert.equal(response.status(), 200);
    }
    await verifyFirstPaint(page, pathname);
    if (pathname === "/admin") await verifyFirstPaint(page, pathname, true);
    await page.waitForFunction(() => document.title !== "");
    assert.deepEqual(errors, []);
    await page.close();
  }

  const page = await browser.newPage();
  const documents = [];
  page.on("request", (request) => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame())
      documents.push(new URL(request.url()).pathname);
  });
  page.on("dialog", (dialog) => dialog.accept());
  await page.addInitScript(() => {
    window.firstRenderDocument = crypto.randomUUID();
  });
  let rejectLogout = true;
  await page.route("**/*", (route) => {
    if (external(route)) return route.abort();
    if (
      route.request().url() === auth &&
      route.request().method() === "DELETE" &&
      rejectLogout
    )
      return route.fulfill({ status: 503 });
    return route.continue();
  });
  const { email, password } = JSON.parse(
    readFileSync("private-data/test.json", "utf8"),
  );
  await page.goto(base + "/admin/login");
  const documentId = await page.evaluate(() => window.firstRenderDocument);
  await page.locator("[type=email]").fill(email);
  await page.locator("[type=password]").fill(password);
  await page.getByRole("button", { name: "Giriş Yap" }).click();
  await page.waitForURL(base + "/admin");
  const logout = page.getByRole("button", { name: "Siteden Çıkış" });
  const failed = page.waitForEvent("dialog");
  await logout.click();
  assert.match((await failed).message(), /Oturum kapatılamadı/);
  assert.equal(page.url(), base + "/admin");
  assert.equal((await page.request.get(auth)).status(), 200);
  rejectLogout = false;
  await logout.click();
  await page.waitForURL(base + "/");
  assert.equal((await page.request.get(auth)).status(), 401);
  assert.equal(
    await page.evaluate(() => window.firstRenderDocument),
    documentId,
  );
  assert.deepEqual(documents, ["/admin/login"]);
  await page.goto(base + "/admin");
  await page.waitForURL(base + "/admin/login");
  assert.deepEqual(documents, ["/admin/login", "/admin"]);
  console.log(
    `PASS ${mode} login, failed logout, session revocation and unauthenticated redirect`,
  );
} finally {
  await browser.close();
}

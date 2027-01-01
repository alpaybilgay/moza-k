import assert from "node:assert/strict";
import fs from "node:fs";
import { chromium } from "playwright";

export async function checkPublicUpdates({ request, cached, headers, origin }) {
  const json = async (path, method = "GET", body) =>
    (
      await request("/api/" + path, 200, {
        method,
        headers: {
          ...(path.startsWith("admin/") ? headers : { origin }),
          "content-type": "application/json",
        },
        body: JSON.stringify(body),
      })
    ).json();
  const admin = (path, method, body) => json("admin/" + path, method, body);
  const upload = async (guest = false) => {
    const body = new FormData();
    body.set(
      "file",
      new File([fs.readFileSync("public/rhapsodos-logo.webp")], "photo.webp", {
        type: "image/webp",
      }),
    );
    const multipart = new Response(body);
    return (
      await (
        await request(guest ? "/api/review-image" : "/api/upload", 200, {
          method: "POST",
          headers: {
            ...(guest ? { origin } : headers),
            "content-type": multipart.headers.get("content-type"),
          },
          body: await multipart.arrayBuffer(),
        })
      ).json()
    ).url;
  };
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const page = await browser.newPage({ serviceWorkers: "block" });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.name));
    // Fulfil every request locally. The visitor never receives admin credentials.
    await page.route("**/*", async (route) => {
      const req = route.request(),
        url = new URL(req.url()),
        path = url.pathname;
      if (url.origin !== origin || req.method() !== "GET") return route.abort();
      if (/^\/assets\/[\w.-]+\.(js|css)$/.test(path))
        return route.fulfill({ path: "dist/client" + path });
      if (!["document", "fetch", "xhr"].includes(req.resourceType()))
        return route.abort();
      try {
        const response = await request(path + url.search);
        await route.fulfill({
          body: Buffer.from(await response.arrayBuffer()),
          contentType: response.headers.get("content-type"),
        });
      } catch {
        errors.push(path);
        await route.abort();
      }
    });
    const visit = async (path, text, old) => {
      await page.goto(origin + path);
      await page
        .getByText(text, { exact: false })
        .first()
        .waitFor({ state: "attached" });
      if (old)
        assert.ok(
          !(await page.locator("body").textContent()).includes(old),
          path,
        );
    };
    const image = await upload();
    for (const [kind, singular, path, fields] of [
      [
        "blogs",
        "blog",
        "/blog",
        { excerpt: "Excerpt", content: "<p>Body</p>" },
      ],
      [
        "experiences",
        "experience",
        "/deneyim",
        {
          subtitle: "Subtitle",
          description: "Description",
          duration: "1",
          capacity: "2",
        },
      ],
      [
        "press",
        "pressItem",
        "/basinda",
        { source: "Source", excerpt: "Excerpt" },
      ],
      [
        "testimonials",
        "testimonial",
        "/yorumlar",
        { author: "Visitor", rating: 5 },
      ],
    ]) {
      const review = kind === "testimonials",
        key = review ? "comment" : "title";
      const before = "Before" + kind,
        after = "After" + kind;
      if (!review) await cached(path);
      const row = (
        await admin(kind, "POST", {
          ...fields,
          [key]: before,
          ...(!review ? { image } : {}),
        })
      )[singular];
      const id = kind + "/" + row._id;
      const detail = ["blogs", "experiences"].includes(kind) ? path + "/" + row.slug : null;
      await visit(path, before);
      if (detail) {
        await cached(detail);
        await visit(detail, before);
      }
      if (kind === "experiences") {
        await visit("/", before);
        assert.equal(await page.locator('a[href^="/deneyim/"]').count(), 0);
      }
      await admin(id, "PATCH", { [key]: after });
      const list = (await json(kind))[kind];
      assert.equal(list.find((r) => r._id === row._id)?.[key], after);
      await visit(path, after, before);
      if (detail) {
        await visit(detail, after, before);
        await cached(detail);
      }
      if (kind === "experiences") await visit("/", after, before);
      await admin(
        id,
        "PATCH",
        review
          ? { status: "rejected" }
          : { [kind === "blogs" ? "published" : "isPublished"]: false },
      );
      assert.ok(!(await json(kind))[kind].some((r) => r._id === row._id));
      if (detail) await request(detail, 404);
      if (!review) {
        await admin(id, "PATCH", {
          [kind === "blogs" ? "published" : "isPublished"]: true,
        });
        if (detail) await cached(detail);
        await admin(id, "DELETE");
        if (detail) await request(detail, 404);
        assert.ok(!(await json(kind))[kind].some((r) => r._id === row._id));
      }
      console.log("PASS visitor refresh and removal", kind);
    }
    const setting = (
      await admin("settings", "POST", { key: "private-test", value: "V1" })
    ).setting;
    await admin("settings/" + setting._id, "PATCH", { value: "V2" });
    assert.equal(
      (await admin("settings")).settings.find((r) => r._id === setting._id)
        .value,
      "V2",
    );
    await request("/api/settings", 404);
    await request("/api/admin/settings", 401);
    const replacement = await upload();
    assert.notEqual(image, replacement);
    for (const [url, alt] of [
      [image, "First"],
      [replacement, "Replacement"],
    ]) {
      await admin("home-gallery", "PUT", { images: [{ url, alt }] });
      assert.deepEqual((await json("home-gallery")).images, [{ url, alt }]);
      await page.goto(origin + "/");
      const picture = page.getByAltText(alt, { exact: true });
      await picture.waitFor({ state: "attached" });
      assert.equal(await picture.getAttribute("src"), url);
      assert.ok(
        Buffer.from(await (await request(url)).arrayBuffer()).equals(
          fs.readFileSync("public/rhapsodos-logo.webp"),
        ),
      );
    }
    await admin("home-gallery", "PUT", { images: [] });
    assert.deepEqual((await json("home-gallery")).images, []);
    console.log("PASS private settings, home gallery and public media");
    const photo = await upload(true);
    await request(photo, 404);
    await request(photo, 200, { headers });
    await request(photo, 404);
    const review = (
      await json("testimonials", "POST", {
        author: "Visitor",
        comment: "Photo",
        image: photo,
      })
    ).testimonial;
    const id = "testimonials/" + review._id;
    await request(photo, 404);
    await admin(id, "PATCH", { status: "approved" });
    await request(photo);
    await admin(id, "PATCH", { status: "rejected" });
    await request(photo, 404);
    assert.deepEqual(errors, []);
    console.log("PASS private photo isolation and immediate revocation");
  } finally {
    await browser.close();
  }
}

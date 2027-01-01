import assert from "node:assert/strict";
import { chromium } from "playwright";

export async function checkSeo({ request, mf, headers, origin, workerOrigin }) {
  const image = "/rhapsodos-logo.webp";
  const originalDescription = "Bu haber Çanakkale’de düzenlenen mozaik çalışmaları üzerinden serginin nasıl geliştiğini anlatıyor. Arşiv notumuzda ziyaretçilerin görebileceği Troya portrelerine de yer verdik.";
  const write = async (path, method, body, status = 200) =>
    (await request("/api/admin/" + path, status, {
      method,
      headers: { ...headers, "content-type": "application/json" },
      body: JSON.stringify(body),
    })).json();
  const html = async (path, status = 200) => (await request(path, status)).text();
  const sitemap = async () => {
    const response = await mf.dispatchFetch(origin + "/sitemap.xml");
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type"), /application\/xml/);
    return response.text();
  };
  const robots = await (await requestRobots(mf, origin)).text();
  assert.ok(robots.includes("Sitemap: " + origin + "/sitemap.xml") && !robots.includes("Disallow: /admin"));
  const alias = await mf.dispatchFetch(workerOrigin + "/blog");
  assert.equal(alias.headers.get("x-robots-tag"), "noindex, nofollow");
  assert.match(await alias.text(), /rel="canonical" href="https:\/\/rhapsodosmozaik\.com\/blog"/);
  assert.equal((await mf.dispatchFetch(workerOrigin + "/sitemap.xml")).status, 404);
  assert.ok(!(await (await requestRobots(mf, workerOrigin)).text()).includes("Sitemap:"));
  const www = await mf.dispatchFetch("https://www.rhapsodosmozaik.com/blog?utm_source=test", { redirect: "manual" });
  assert.equal(www.status, 301);
  assert.equal(www.headers.get("location"), origin + "/blog?utm_source=test");
  const admin = await request("/admin/login");
  assert.equal(admin.headers.get("x-robots-tag"), "noindex, nofollow");
  assert.ok(!(await admin.text()).includes('rel="canonical"'));

  const blog = (await write("blogs", "POST", {
    title: "Troya Mozaik Notları", content: "<p>Taş &amp; mozaik üzerine sergi notları.</p>",
    image, published: false,
  })).blog;
  const oldPath = "/blog/" + blog.slug;
  assert.match(await html(oldPath, 404), /noindex, nofollow/);
  assert.ok(!(await sitemap()).includes(oldPath));
  const published = (await write("blogs/" + blog._id, "PATCH", { published: true })).blog;
  const blogDoc = await html(oldPath + "?ref=test");
  assert.ok(blogDoc.includes('rel="canonical" href="' + origin + oldPath + '"'));
  assert.ok(blogDoc.includes('name="twitter:card" content="summary_large_image"'));
  assert.ok(blogDoc.includes('property="og:image" content="' + origin + image + '"'));
  assert.ok(blogDoc.includes('name="description" content="Taş &amp; mozaik üzerine sergi notları."'));
  const schema = (doc) => JSON.parse(doc.match(/<script[^>]+type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)[1])["@graph"];
  const posting = schema(blogDoc).find(({ "@type": type }) => type === "BlogPosting");
  assert.equal(posting.datePublished, published.publishedAt);
  assert.equal(posting.url, origin + oldPath);
  assert.ok(schema(blogDoc).some(({ "@type": type }) => type === "BreadcrumbList"));
  assert.match((await html("/blog")).split('<div id="root"')[1], new RegExp('href="' + oldPath + '"'));

  const edit = (await write("blogs/" + blog._id, "PATCH", {
    title: 'Güncel </script> yazı', excerpt: "Güncel açıklama", image: "/icon.png",
    seoTitle: "Arama başlığı", seoDescription: "Arama açıklaması", seoImage: "/apple-icon.png",
  })).blog;
  assert.equal(edit.slug, blog.slug);
  assert.ok(edit.contentUpdatedAt && edit.contentUpdatedAt >= published.publishedAt);
  const edited = await html(oldPath);
  assert.ok(edited.includes("<title>Arama başlığı</title>") && edited.includes("Arama açıklaması"));
  assert.ok(edited.includes(origin + "/apple-icon.png"));
  assert.ok(edited.includes("\\u003c/script>") && !edited.includes('Güncel </script> yazı'));
  assert.equal(schema(edited).find(({ "@type": type }) => type === "BlogPosting").image, origin + "/icon.png");
  assert.equal(schema(edited).find(({ "@type": type }) => type === "BlogPosting").dateModified, edit.contentUpdatedAt);
  assert.ok((await sitemap()).includes('<loc>' + origin + oldPath + '</loc><lastmod>' + edit.seoUpdatedAt));

  for (const slug of ["yeni-ad", "son-ad"])
    await write("blogs/" + blog._id, "PATCH", { slug });
  const latest = "/blog/son-ad";
  for (const aliasPath of [oldPath, "/blog/yeni-ad", latest + "/"]) {
    const response = await request(aliasPath + "?ref=test", 301, { redirect: "manual" });
    assert.equal(response.headers.get("location"), latest + "?ref=test");
  }
  await write("blogs", "POST", { title: "Çakışma", content: "<p>Yazı</p>", slug: blog.slug, image }, 409);
  await write("blogs/" + blog._id, "PATCH", { seoTitle: "", seoDescription: "", seoImage: "" });
  assert.ok((await html(latest)).includes("<title>Güncel &lt;/script&gt; yazı | Rhapsodos Mozaik</title>"));
  assert.ok(!(await sitemap()).includes(oldPath));

  const press = (await write("press", "POST", {
    title: "Sergi basın haberi", image, url: "https://example.com/haber",
  })).pressItem;
  const pressPath = "/basinda/" + press.slug;
  const thin = await html("/basinda");
  assert.ok(thin.includes('href="https://example.com/haber"') && !thin.includes('href="' + pressPath + '"'));
  assert.ok(!(await sitemap()).includes(pressPath));
  await html(pressPath, 404);
  const ready = (await write("press/" + press._id, "PATCH", {
    source: "Örnek Yayın", sourceDate: "2026-01-02", originalDescription, seoTitle: "Basın SEO",
  })).pressItem;
  const pressDoc = await html(pressPath);
  const pressSchema = schema(pressDoc).find(({ "@type": type }) => type === "WebPage");
  assert.equal(pressSchema.mentions.publisher.name, "Örnek Yayın");
  assert.equal(pressSchema.mentions.datePublished, "2026-01-02");
  assert.ok(pressDoc.includes("Basın SEO") && pressDoc.includes('href="https://example.com/haber"'));
  assert.ok((await html("/basinda")).includes('href="' + pressPath + '"'));
  assert.ok((await sitemap()).includes(pressPath));
  const reordered = (await write("press/" + press._id, "PATCH", { order: 7, featured: true })).pressItem;
  assert.equal(reordered.seoUpdatedAt, ready.seoUpdatedAt);

  const workshop = (await write("experiences", "POST", {
    title: "Çanakkale Mozaik Atölyesi", subtitle: "Atölye", description: "Doğal taşlarla mozaik çalışması.",
    image, duration: "3 saat", capacity: "4 kişi", isPublished: false, seoDescription: "Atölye SEO",
  })).experience;
  const workshopPath = "/deneyim/" + workshop.slug;
  await html(workshopPath, 404);
  await write("experiences/" + workshop._id, "PATCH", { isPublished: true });
  const workshopDoc = await html(workshopPath);
  const workshopSchema = schema(workshopDoc).find(({ "@type": type }) => type === "Service");
  assert.ok(workshopDoc.includes("Atölye SEO") && workshopDoc.includes("/rezervasyon?atolye=" + workshop._id));
  assert.ok(!("offers" in workshopSchema) && !("startDate" in workshopSchema));
  assert.ok((await html("/deneyim")).includes('href="' + workshopPath + '"'));
  assert.ok((await sitemap()).includes(workshopPath));
  const contact = await html("/iletisim");
  const local = schema(contact).find(({ "@type": type }) => type.includes("LocalBusiness"));
  assert.equal(local.telephone, "+905306010639");
  assert.ok(local.hasMap && local.sameAs.length >= 3 && local.potentialAction);
  assert.ok(!("aggregateRating" in local) && !("openingHours" in local));

  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.route("**/*", async (route) => {
      const req = route.request();
      const url = new URL(req.url());
      if (url.origin !== origin || req.method() !== "GET") return route.abort();
      if (/^\/assets\/[\w.-]+\.(js|css)$/.test(url.pathname))
        return route.fulfill({ path: "dist/client" + url.pathname });
      if (!["document", "xhr", "fetch"].includes(req.resourceType())) return route.abort();
      const response = await mf.dispatchFetch(req.url());
      return route.fulfill({
        status: response.status,
        body: Buffer.from(await response.arrayBuffer()),
        contentType: response.headers.get("content-type"),
      });
    });
    await page.goto(origin + latest);
    await page.locator("footer a[href='/basinda']").click();
    await page.waitForURL(origin + "/basinda");
    await page.locator('head link[rel="canonical"][href="' + origin + '/basinda"]').waitFor({ state: "attached" });
    assert.equal(await page.locator("head link[rel=canonical]").count(), 1);
    assert.equal(await page.locator('head meta[property="article:published_time"]').count(), 0);
    assert.equal(await page.locator('head script[type="application/ld+json"]').count(), 1);
    assert.ok(!(await page.locator('head script[type="application/ld+json"]').textContent()).includes("BlogPosting"));
    await page.getByRole("link", { name: "Sergi basın haberi" }).click();
    await page.waitForURL(origin + pressPath);
    assert.equal(await page.title(), "Basın SEO");
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      assert.equal(await page.locator("main h1").count(), 1);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
  } finally {
    await browser.close();
  }

  await write("press/" + press._id, "PATCH", { originalDescription: "Kısa." });
  await write("experiences/" + workshop._id, "DELETE");
  await write("blogs/" + blog._id, "DELETE");
  for (const path of [latest, oldPath, pressPath, workshopPath])
    assert.match(await html(path, 404), /noindex, nofollow/);
  await write("blogs", "POST", { title: "Silinen URL", content: "Yazı", image, slug: blog.slug }, 409);
  const final = await sitemap();
  for (const path of [latest, oldPath, pressPath, workshopPath, "/admin"])
    assert.ok(!final.includes(origin + path));
  console.log("PASS SEO SSR, social tags, JSON-LD, sitemap, lastmod, aliases, drafts, deletion, browser navigation and responsive press");
}

const requestRobots = (mf, origin) => mf.dispatchFetch(origin + "/robots.txt");

import { useEffect, useMemo } from "react";
import { matchRoutes, useLocation, useRoutes } from "react-router";
import RootLayout from "./app/layout";
import Home from "./app/page";
import About from "./app/hakkinda/page";
import Blog from "./app/blog/page";
import Article from "./app/blog/[slug]/page";
import Experiences from "./app/deneyim/page";
import Press from "./app/basinda/page";
import { ExperienceDetail, PressDetail } from "./components/common/ContentDetail";
import Contact from "./app/iletisim/page";
import Reviews from "./app/yorumlar/page";
import Reservation from "./app/rezervasyon/page";
import AdminLayout from "./app/admin/layout";
import Login from "./app/admin/login/page";
import Dashboard from "./app/admin/page";
import { articleText } from "./lib/contentSeo.mjs";
import { pageMetadata, scriptJson } from "./lib/seo.mjs";

const pages = [
  { path: "/", Component: Home },
  { path: "/hakkinda", Component: About },
  { path: "/blog", Component: Blog, listing: "blogs" },
  { path: "/blog/:slug", Component: Article, kind: "blogs" },
  { path: "/deneyim", Component: Experiences, listing: "experiences" },
  { path: "/deneyim/:slug", Component: ExperienceDetail, kind: "experiences" },
  { path: "/basinda", Component: Press, listing: "press" },
  { path: "/basinda/:slug", Component: PressDetail, kind: "press" },
  { path: "/iletisim", Component: Contact },
  { path: "/rezervasyon", Component: Reservation },
  { path: "/yorumlar", Component: Reviews },
  { path: "/admin/login", Component: Login },
  { path: "/admin", Component: Dashboard },
  { path: "*", Component: Missing },
];
function Missing() {
  return (
    <section className="mx-auto max-w-4xl px-6 py-24 text-center">
      <h1 className="font-serif text-4xl text-[#dcb35c]">Sayfa bulunamadı</h1>
      <a className="mt-6 inline-block underline" href="/">Ana sayfaya dön</a>
    </section>
  );
}

export const resolvePage = (path) => matchRoutes(pages, path).at(-1);

export function pageMeta(path, item, hidden) {
  const { route } = resolvePage(path);
  return pageMetadata({
    path: route.path, kind: route.kind, item, hidden,
    missing: route.path === "*" || Boolean(route.kind && !item),
    bodyText: route.kind === "blogs" && item && !item.excerpt ? articleText(item.content) : "",
  });
}

function syncHead(meta) {
  document.title = meta.title;
  document.head.querySelectorAll("[data-page-seo]").forEach((node) => node.remove());
  const fragment = document.createDocumentFragment();
  for (const [attribute, tags] of [["name", meta.names], ["property", meta.properties]]) {
    for (const [key, value] of Object.entries(tags)) {
      const node = document.createElement("meta");
      node.setAttribute("data-page-seo", "");
      node.setAttribute(attribute, key);
      node.content = value;
      fragment.append(node);
    }
  }
  if (meta.canonical) {
    const node = document.createElement("link");
    node.setAttribute("data-page-seo", "");
    node.rel = "canonical";
    node.href = meta.canonical;
    fragment.append(node);
  }
  if (meta.structured) {
    const node = document.createElement("script");
    node.setAttribute("data-page-seo", "");
    node.type = "application/ld+json";
    node.textContent = scriptJson(meta.structured);
    fragment.append(node);
  }
  document.head.append(fragment);
}

export function App({ dataPath, item, listing, workshop, hidden = false }) {
  const { pathname, search } = useLocation();
  const initialRoute = pathname === dataPath;
  const activeItem = initialRoute ? item : null;
  const workshopTitle =
    pathname === "/rezervasyon" &&
    workshop?.id === new URLSearchParams(search).get("atolye")
      ? workshop?.title
      : undefined;
  const meta = useMemo(() => pageMeta(pathname, activeItem, hidden), [pathname, activeItem, hidden]);
  const page = useRoutes(
    pages.map(({ path, Component, kind }) => ({
      path,
      element:
        kind && !activeItem ? (
          <Missing />
        ) : (
          <Component key={path} item={activeItem} initialItems={initialRoute ? listing : undefined} workshopTitle={workshopTitle} />
        ),
    })),
  );
  useEffect(() => {
    // SSR has already populated the initial head, including on back/forward.
    if (!initialRoute || document.title !== meta.title ||
      document.head.querySelector("link[rel=canonical]")?.getAttribute("href") !== meta.canonical)
      syncHead(meta);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, meta, initialRoute]);
  return (
    <RootLayout workshopTitle={workshopTitle}>
      {pathname.startsWith("/admin") ? <AdminLayout>{page}</AdminLayout> : page}
    </RootLayout>
  );
}

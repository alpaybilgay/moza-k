import { useEffect } from "react";
import { matchRoutes, useLocation, useRoutes } from "react-router";
import RootLayout, { metadata as base } from "./app/layout";
import Home, { metadata as home } from "./app/page";
import About, { metadata as about } from "./app/hakkinda/page";
import Blog from "./app/blog/page";
import Article from "./app/blog/[slug]/page";
import Experiences from "./app/deneyim/page";
import Experience from "./app/deneyim/[id]/page";
import Press from "./app/basinda/page";
import PressDetail from "./app/basinda/[id]/page";
import Contact from "./app/iletisim/page";
import Reviews from "./app/yorumlar/page";
import Reservation from "./app/rezervasyon/page";
import AdminLayout, { metadata as admin } from "./app/admin/layout";
import Login from "./app/admin/login/page";
import Dashboard from "./app/admin/page";

const pages = [
  { path: "/", Component: Home, metadata: home },
  { path: "/hakkinda", Component: About, metadata: about },
  { path: "/blog", Component: Blog },
  { path: "/blog/:slug", Component: Article, kind: "blogs" },
  { path: "/deneyim", Component: Experiences },
  { path: "/deneyim/:id", Component: Experience, kind: "experiences" },
  { path: "/basinda", Component: Press },
  { path: "/basinda/:id", Component: PressDetail, kind: "press" },
  { path: "/iletisim", Component: Contact },
  { path: "/rezervasyon", Component: Reservation },
  { path: "/yorumlar", Component: Reviews },
  { path: "/admin/login", Component: Login, metadata: admin },
  { path: "/admin", Component: Dashboard, metadata: admin },
  { path: "*", Component: Missing },
];
function Missing() {
  return <h1>404</h1>;
}
export const resolvePage = (path) => matchRoutes(pages, path).at(-1);
export function openGraphTags(og) {
  if (!og) return {};
  const image = og.images[0];
  return {
    title: og.title,
    description: og.description,
    locale: og.locale,
    type: og.type,
    image: image.url,
    "image:width": image.width,
    "image:height": image.height,
    "image:alt": image.alt,
  };
}
export function pageMeta(path, item, site) {
  const { route } = resolvePage(path);
  let meta = route.metadata || base;
  if (route.kind && item)
    meta = {
      title:
        route.kind === "blogs"
          ? item.title + " | Rhapsodos Mozaik"
          : item.title,
      description: item.excerpt || item.subtitle,
    };
  const missing = route.path === "*" || (route.kind && !item);
  return {
    ...meta,
    missing,
    canonical: site + path,
    hidden: !!meta.robots || missing,
  };
}
export function App({ item, site, workshop }) {
  const { pathname, search } = useLocation();
  const { route, params } = resolvePage(pathname);
  const workshopTitle =
    route.kind === "experiences" && item?._id === params.id
      ? item?.title
      : pathname === "/rezervasyon" &&
          workshop?.id === new URLSearchParams(search).get("atolye")
        ? workshop?.title
        : undefined;
  const meta = pageMeta(pathname, item, site);
  const page = useRoutes(
    pages.map(({ path, Component, kind }) => ({
      path,
      element:
        kind && !item ? (
          <Missing />
        ) : (
          <Component item={item} workshopTitle={workshopTitle} />
        ),
    })),
  );
  useEffect(() => {
    document.title = meta.title;
    document.querySelector("meta[name=description]").content = meta.description;
    document.querySelector("link[rel=canonical]").href = meta.canonical;
    document.querySelector("meta[name=robots]").content = meta.hidden
      ? "noindex, nofollow"
      : "index, follow";
    document
      .querySelectorAll('meta[property^="og:"]')
      .forEach((node) => node.remove());
    for (const [key, value] of Object.entries(openGraphTags(meta.openGraph))) {
      const node = document.createElement("meta");
      node.setAttribute("property", "og:" + key);
      node.content = value;
      document.head.append(node);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [
    pathname,
    meta.title,
    meta.description,
    meta.canonical,
    meta.hidden,
    meta.openGraph,
  ]);
  return (
    <RootLayout workshopTitle={workshopTitle}>
      {pathname.startsWith("/admin") ? <AdminLayout>{page}</AdminLayout> : page}
    </RootLayout>
  );
}

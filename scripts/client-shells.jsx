import { StaticRouter } from "react-router";
import { renderToString } from "react-dom/server";
import { App } from "../src/routes";

// Only the initial, data-independent React tree. No request or database state.
export function renderShells() {
  return Object.fromEntries(
    [
      "/",
      "/hakkinda",
      "/yorumlar",
      "/admin/login",
    ].map((path) => [
      path,
      renderToString(
        <StaticRouter location={path}>
          <App dataPath={path} />
        </StaticRouter>,
      ).replace(/© (?:<!-- -->)?\d{4}/, (match) =>
        match.replace(/\d{4}/, "__RH_YEAR__"),
      ),
    ]),
  );
}

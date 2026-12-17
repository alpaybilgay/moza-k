import { hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { App } from "./routes";

const state = JSON.parse(document.getElementById("page-data").textContent);
hydrateRoot(
  document.getElementById("root"),
  <BrowserRouter>
    <App {...state} />
  </BrowserRouter>,
);

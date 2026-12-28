// The page as HTML, for frontend/prerender.mjs to put in index.html at
// build time. What it renders must match main.tsx, which takes it over.
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { Root } from "./Root";

export function render(): string {
  return renderToString(
    <StaticRouter location="/">
      <Root />
    </StaticRouter>,
  );
}

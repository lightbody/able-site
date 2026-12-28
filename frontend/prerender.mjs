// Puts the page's own HTML into dist/index.html, after `vite build`, so it
// can be read without running JavaScript (docs/specs/landing.md, LAND-6).
// `vite build --ssr` has compiled src/prerender.tsx into dist-ssr/, which
// this deletes afterwards.
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { render } from "./dist-ssr/prerender.js";

const file = new URL("./dist/index.html", import.meta.url);
const empty = '<div id="root"></div>';
const html = readFileSync(file, "utf8");
if (!html.includes(empty)) throw new Error(`dist/index.html has no ${empty} to fill`);

// A function, so "$" in the page's text isn't read as a replacement pattern.
writeFileSync(file, html.replace(empty, () => `<div id="root">${render()}</div>`));
rmSync(new URL("./dist-ssr", import.meta.url), { recursive: true });

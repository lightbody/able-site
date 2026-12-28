// Waits until a deploy is served the same way every time, for the
// browser-tests action:
//
//   node .github/scripts/deploy-settled.mjs <page URL> <commit> [clean seconds]
//
// Cloudflare's servers don't all get a new deploy at the same moment. For a
// while, one can serve the new page and another, asked for that page's
// script or stylesheet, not have it yet and answer with the app's HTML
// instead (frontend/public/_redirects). The page then stands there unstyled
// or dead, and a test fails for no fault of its own. One good answer proves
// nothing, so this asks over and over and goes on only once every answer has
// been right for a while.
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const [page, commit, cleanSeconds = "30"] = process.argv.slice(2);
const GIVE_UP_MS = 10 * 60_000;
const AT_ONCE = 4;
const run = promisify(execFile);

// curl, because each run opens its own connection, and so can reach a
// different server. fetch() would keep reusing one.
async function get(url) {
  const { stdout } = await run("curl", ["-sS", "--max-time", "20", "-w", "\n%{http_code} %{content_type}", url], {
    maxBuffer: 32 * 1024 * 1024,
  });
  const cut = stdout.lastIndexOf("\n");
  const [status, type = ""] = stdout.slice(cut + 1).split(" ");
  return { status, type, body: stdout.slice(0, cut) };
}

/** What's wrong with the deploy as one visitor sees it, or undefined. */
async function problem() {
  const version = await get(new URL(`/version.json?commit=${commit}`, page));
  if (!version.body.includes(commit)) return "version.json is from another commit";
  const html = await get(page);
  if (html.status !== "200") return `the page answers ${html.status}`;
  const files = [...html.body.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g)].map((m) => m[1]);
  if (files.length === 0) return "the page names no script or stylesheet";
  for (const file of files) {
    const { status, type } = await get(new URL(file, page));
    if (status !== "200" || type.startsWith("text/html")) return `${file} answers ${status} ${type}`;
  }
}

const start = Date.now();
const seconds = () => Math.round((Date.now() - start) / 1000);
let cleanSince = Date.now();
let rounds = 0;
while (Date.now() - cleanSince < Number(cleanSeconds) * 1000) {
  const found = await Promise.all(Array.from({ length: AT_ONCE }, () => problem().catch((e) => e.message.trim())));
  const wrong = found.find(Boolean);
  rounds++;
  if (wrong) {
    console.log(`${seconds()}s: not settled: ${wrong}`);
    cleanSince = Date.now();
  }
  if (Date.now() - start > GIVE_UP_MS) {
    console.log(`::error::${page} still isn't served consistently after 10 minutes. An Environment failure: the deploy didn't settle.`);
    process.exit(1);
  }
  await new Promise((r) => setTimeout(r, 500));
}
console.log(`${page} has been served correctly for ${cleanSeconds}s (${rounds} rounds, after ${seconds()}s)`);

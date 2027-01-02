// The Worker in Cloudflare's own runtime, run by Wrangler from the config a
// deploy uses, with stand-ins for what's behind it.

import { type ChildProcess, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createServer, type IncomingMessage, type Server } from "node:http";
import { type AddressInfo } from "node:net";
import path from "node:path";
import { afterAll, beforeAll, expect, it } from "vitest";
import { workerConfig } from "./config.ts";

const frontend = path.resolve(import.meta.dirname, "..");
/** What reached the stand-in server behind the Worker. */
const seen: Array<{ method?: string; url?: string; headers: IncomingMessage["headers"]; body: string }> = [];

let dir: string;
let behind: Server;
let wrangler: ChildProcess;
let origin: string;

const listen = (server: Server) =>
  new Promise<number>((resolve) => server.listen(0, "127.0.0.1", () => resolve((server.address() as AddressInfo).port)));

beforeAll(async () => {
  behind = createServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      seen.push({ method: req.method, url: req.url, headers: req.headers, body });
      if (req.url === "/moved") return res.writeHead(302, { Location: "/elsewhere" }).end();
      res.writeHead(req.url === "/limited" ? 429 : 200, { "Content-Type": "application/json", "Retry-After": "7" });
      res.end('{"from":"behind"}');
    });
  });
  const port = await listen(behind);
  const spare = createServer();
  const workerPort = await listen(spare);
  await new Promise((resolve) => spare.close(resolve));
  origin = `http://127.0.0.1:${workerPort}`;

  // The real config, in a folder of its own with a small built app.
  // (npm may have hoisted everything out of this workspace's node_modules.)
  mkdirSync(path.join(frontend, "node_modules"), { recursive: true });
  dir = mkdtempSync(path.join(frontend, "node_modules", ".worker-test-"));
  mkdirSync(path.join(dir, "dist"));
  writeFileSync(path.join(dir, "dist/index.html"), "<title>The app</title>");
  writeFileSync(path.join(dir, "dist/version.json"), '{"version":"abc"}');
  symlinkSync(path.join(frontend, "worker"), path.join(dir, "worker"));
  const config = workerConfig({
    APP_HANDLE: "app",
    PROD_FRONTEND_ORIGIN: origin,
  });
  // The settings that are addresses, each with its path on the stand-in.
  const standIns: Record<string, string> = {
    FARO_COLLECTOR_URL: "/faro",
  };
  config.vars = {
    ...config.vars,
    ...Object.fromEntries(Object.entries(standIns).map(([name, at]) => [name, `http://127.0.0.1:${port}${at}`])),
  };
  writeFileSync(path.join(dir, "wrangler.json"), JSON.stringify(config));

  const bin = path.join(path.dirname(require.resolve("wrangler/package.json")), "bin/wrangler.js");
  wrangler = spawn(process.execPath, [bin, "dev", "--port", String(workerPort), "--ip", "127.0.0.1", "--inspector-port", "0"], {
    cwd: dir,
    env: { ...process.env, WRANGLER_SEND_METRICS: "false", CI: "true" },
  });
  let output = "";
  wrangler.stdout?.on("data", (chunk) => (output += chunk));
  wrangler.stderr?.on("data", (chunk) => (output += chunk));
  const deadline = Date.now() + 55_000;
  while (!(await fetch(`${origin}/version.json`).then((res) => res.ok).catch(() => false))) {
    if (Date.now() > deadline || wrangler.exitCode !== null) throw new Error(`The Worker didn't start:\n${output}`);
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
}, 60_000);

afterAll(async () => {
  if (wrangler?.exitCode === null) {
    const stopped = new Promise((resolve) => wrangler.once("exit", resolve));
    wrangler.kill();
    await stopped;
  }
  behind?.close();
  if (dir) rmSync(dir, { recursive: true, force: true });
});

it("serves built files, and index.html for the app's own pages", async () => {
  expect(await (await fetch(`${origin}/version.json`)).json()).toEqual({ version: "abc" });
  for (const page of ["/", "/notes/12"]) {
    const res = await fetch(`${origin}${page}`, { headers: { "Sec-Fetch-Mode": "navigate" } });
    expect(res.status).toBe(200);
    expect(await res.text()).toContain("The app");
  }
});

it("forwards the page's error reports, and refuses anyone else's", async () => {
  const report = { method: "POST", body: JSON.stringify({ meta: {}, exceptions: [] }) };
  const own = await fetch(`${origin}/telemetry/collect`, { ...report, headers: { Origin: origin } });
  expect(own.status).toBe(200);
  expect(seen.at(-1)).toMatchObject({ method: "POST", url: "/faro" });

  const other = await fetch(`${origin}/telemetry/collect`, { ...report, headers: { Origin: "https://evil.example" } });
  expect(other.status).toBe(403);
  expect((await fetch(`${origin}/telemetry/collect`)).status).toBe(405);
  expect((await fetch(`${origin}/telemetry/other`)).status).toBe(404);
});

it("refuses error reports over the limit, without forwarding them", async () => {
  const send = () =>
    fetch(`${origin}/telemetry/collect`, {
      method: "POST",
      body: JSON.stringify({ meta: {}, exceptions: [] }),
      headers: { Origin: origin },
    });
  // Counts reset on the minute, so a run that crosses one needs up to twice the limit.
  let res = await send();
  for (let sent = 1; res.status === 200 && sent <= 240; sent++) res = await send();
  expect(res.status).toBe(429);
  expect(res.headers.get("X-Rate-Limited-By")).toBe("telemetry");
  expect(Number(res.headers.get("Retry-After"))).toBeGreaterThan(0);

  const forwarded = seen.length;
  if ((await send()).status === 429) expect(seen.length).toBe(forwarded);
}, 30_000);

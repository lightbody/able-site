import { expect, it } from "vitest";
import worker from "./index.ts";

const ASSETS = {
  fetch: async (request: Request) =>
    ({ "/404": new Response("the 404 page"), "/app.js": new Response("code", { headers: { "Cache-Control": "max-age=1" } }) })[
      new URL(request.url).pathname
    ] ?? new Response(null, { status: 404 }),
};
const get = (path: string, init?: RequestInit) => worker.fetch(new Request(`https://app.example${path}`, init), { ASSETS });

it("[LAND-17] answers a missing page or script with the 404 page, which isn't kept", async () => {
  for (const path of ["/no-such-page", "/assets/missing.js"]) {
    const res = await get(path);
    expect(res.status).toBe(404);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(await res.text()).toBe("the 404 page");
  }
  expect(await (await get("/no-such-page", { method: "HEAD" })).text()).toBe("");
});

it("leaves files that exist as they are", async () => {
  const res = await get("/app.js");
  expect(res.status).toBe(200);
  expect(res.headers.get("Cache-Control")).toBe("max-age=1");
});

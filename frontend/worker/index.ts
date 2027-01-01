// The Cloudflare Worker in front of the whole app, on one address: the built
// page, and the paths in routes.ts. config.ts writes its config.
// A static site has no routes, so none of this is deployed: only its files.

import { routes } from "./routes.ts";

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

/**
 * public/404.html, which browsers mustn't keep: a script that's missing for a
 * moment during a deploy would stay broken (docs/specs/landing.md, LAND-17).
 * Cloudflare serves the page at /404, without the .html. Able has nothing
 * like this: keep it when pulling from Able.
 */
async function notFound(request: Request, env: Env): Promise<Response> {
  const page = await env.ASSETS.fetch(new Request(new URL("/404", request.url)));
  const body = page.ok && request.method !== "HEAD" ? page.body : null;
  return new Response(body, {
    status: 404,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    const route = routes.find(({ prefix }) => pathname.startsWith(prefix));
    if (route) return route.handle(request, env);
    const file = await env.ASSETS.fetch(request);
    return file.status === 404 ? notFound(request, env) : file;
  },
};

import { expect, it } from "vitest";
import { vi } from "vitest";
import { workerConfig } from "./config.ts";

const deploy = {
  APP_HANDLE: "app",
  PROD_FRONTEND_ORIGIN: "https://app.someone.workers.dev",
};

it("names the Worker after the app, and serves the built files", () => {
  const config = workerConfig(deploy);
  expect(config.name).toBe("app");
  expect(config.assets).toMatchObject({ directory: "dist", not_found_handling: "single-page-application" });
  expect(config).not.toHaveProperty("previews");
});

it("turns Production's workers.dev address off once it has its own domain, but never Previews'", () => {
  expect(workerConfig(deploy)).toMatchObject({ workers_dev: true, preview_urls: true });
  const own = { ...deploy, PROD_FRONTEND_ORIGIN: "https://app.example" };
  expect(workerConfig(own)).toMatchObject({ workers_dev: false, preview_urls: true });
  expect(workerConfig({ ...own, MOVING_FROM_PAGES: "on" })).toMatchObject({ workers_dev: true });
});

it("fails without the deploy's own values", () => {
  expect(() => workerConfig({})).toThrow("APP_HANDLE");
});

it("gives the telemetry proxy its bucket only once its token exists too", () => {
  const warn = vi.spyOn(console, "error").mockImplementation(() => {});
  const bucket = { ...deploy, PR_NUMBER: "12", TELEMETRY_BUCKET: "maps" };
  expect(workerConfig(bucket)).not.toHaveProperty("r2_buckets");
  expect(warn).toHaveBeenCalled();
  warn.mockRestore();

  const both = workerConfig({ ...bucket, TELEMETRY_R2_ACCESS_KEY_ID: "id" });
  expect(both.r2_buckets).toEqual([{ binding: "SOURCEMAP_INDEXES", bucket_name: "maps" }]);
  expect(both.previews?.r2_buckets).toEqual(both.r2_buckets);
  expect(both.vars?.INDEX_PREFIX).toBe("production");
  expect(both.previews?.vars?.INDEX_PREFIX).toBe("preview");
});

it("answers unknown addresses with the app's 404 page, if it has one", () => {
  expect(workerConfig(deploy).assets.not_found_handling).toBe("single-page-application");
  expect(workerConfig(deploy, { has404Page: true }).assets.not_found_handling).toBe("404-page");
});

it("gives Production and each Preview a telemetry limiter with counts of its own", () => {
  const limiter = (config: ReturnType<typeof workerConfig>) => config.ratelimits?.[0];
  const twelve = workerConfig({ ...deploy, PR_NUMBER: "12" });
  const thirteen = workerConfig({ ...deploy, PR_NUMBER: "13" });
  expect(limiter(twelve)).toMatchObject({ name: "TELEMETRY_LIMIT", simple: { limit: 120, period: 60 } });
  const ids = [twelve.ratelimits, twelve.previews?.ratelimits, thirteen.previews?.ratelimits].map((all) => all?.[0]?.namespace_id);
  expect(new Set(ids).size).toBe(3);
  expect(workerConfig(deploy).ratelimits).toEqual(twelve.ratelimits);
});

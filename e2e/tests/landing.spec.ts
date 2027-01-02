// The landing page (docs/specs/landing.md).
import type { Page } from "@playwright/test";
import { expect, test } from "../fixtures";

const wizardButton = (page: Page, name: string | RegExp) => page.getByRole("button", { name, exact: true });
const next = (page: Page) => page.getByRole("button", { name: /^Next/ });
const marker = (page: Page, label: string) =>
  page.getByRole("navigation", { name: "Setup steps" }).getByRole("button", { name: label });

/** Opens the page, names the app, and moves on to a step. */
async function openAt(page: Page, step: number, name?: string) {
  await page.goto("/");
  if (name !== undefined) await page.getByLabel("Name your app.").fill(name);
  for (let i = 1; i < step; i++) await next(page).click();
}

test("[LAND-1] opens with the headline and a way to start", { tag: ["@smoke", "@mobile"] }, async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { level: 1, name: "A software factory that fits in your pocket." }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Start your factory" }).first()).toBeVisible();
});

test("[LAND-2] the header links to the page's sections and GitHub", async ({ page }) => {
  await page.goto("/");
  const site = page.getByRole("navigation", { name: "Site" });
  await expect(site.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/lightbody/able");
  for (const [link, heading] of [
    ["How it works", "Describe it. Preview it. Ship it."],
    ["Stack", "Best-in-class platforms, already wired together."],
    ["FAQ", "FAQ"],
  ]) {
    await site.getByRole("link", { name: link }).click();
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeInViewport();
  }
});

test("[LAND-2] [LAND-4] fits a phone's screen", { tag: "@mobile" }, async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto("/");
  const site = page.getByRole("navigation", { name: "Site" });
  await expect(site.getByRole("link", { name: "FAQ" })).toBeVisible();
  await expect(site.getByRole("link", { name: "Stack" })).toBeHidden();
  // Against clientWidth: a phone's innerWidth grows along with the content.
  const overflow = () =>
    page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  // The longest names the field takes: one that can wrap, and one that can't.
  for (const name of ["My Neighbourhood Community Garden Planner".slice(0, 40), "W".repeat(40)]) {
    await page.goto("/");
    expect(await overflow()).toBe(0);
    await page.getByLabel("Name your app.").fill(name);
    for (const step of ["Repo", "GitHub", "Environment", "Session", "Prompt"]) {
      await next(page).click();
      await expect(marker(page, step)).toHaveAttribute("aria-current", "step");
      expect(await overflow(), `${step}, for ${name}`).toBe(0);
    }
  }
});

test("[LAND-3] an FAQ answer opens when its question is tapped", async ({ page }) => {
  await page.goto("/");
  const answer = page.getByText("No, and that's the point.");
  await expect(answer).toBeHidden();
  await page.getByText("Do I have to read the code?").click();
  await expect(answer).toBeVisible();
});

test("[LAND-5] the served HTML has the title, description and share card", { tag: "@smoke" }, async ({ request }) => {
  const html = await (await request.get("/")).text();
  expect(html).toContain("<title>Able — a software factory that fits in your pocket</title>");
  expect(html).toMatch(/<meta name="description" content="Able sets up/);
  for (const tag of ["og:title", "og:description", "og:image", "twitter:card", "twitter:image"]) {
    expect(html).toContain(`"${tag}" content="`);
  }
  const card = await request.get("/og.png");
  expect(card.headers()["content-type"]).toBe("image/png");
});

test("[LAND-6] the served HTML has the page's text", { tag: ["@deployed", "@smoke"] }, async ({ request }) => {
  const html = await (await request.get("/")).text();
  expect(html).toContain("Describe it. Preview it. Ship it.");
  expect(html).toContain("follow it to set up my new app.");
  expect(html).toContain("Which agents are supported?");
});

test("[LAND-6] the browser takes over the served HTML cleanly", { tag: "@deployed" }, async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await openAt(page, 2);
  await expect(page.getByText("Make its repo from the")).toBeVisible();
  expect(errors).toEqual([]);
});

test("[LAND-8] the Enter that picks a word in a Japanese keyboard stays on the step", async ({ page }) => {
  await page.goto("/");
  const name = page.getByLabel("Name your app.");
  // As Chromium sends it, then as Safari does.
  await name.dispatchEvent("keydown", { key: "Enter", isComposing: true });
  await name.dispatchEvent("keydown", { key: "Enter", keyCode: 229 });
  await expect(marker(page, "Name")).toHaveAttribute("aria-current", "step");
  await name.press("Enter");
  await expect(marker(page, "Repo")).toHaveAttribute("aria-current", "step");
});

test("[LAND-8] a name typed before the script arrives is kept", { tag: "@deployed" }, async ({ page }) => {
  let deliver = () => {};
  const held = new Promise<void>((resolve) => { deliver = resolve; });
  await page.route(/\/assets\/index-.*\.js/, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  const name = page.getByLabel("Name your app.");
  await name.fill("My Garden");
  await name.press("Enter");
  deliver();
  await page.waitForLoadState("load");
  await expect(name).toHaveValue("My Garden");
  await name.press("Enter");
  await expect(page.getByText("Name it my-garden.")).toBeVisible();
});

test("[LAND-17] an address the site doesn't have is not found", { tag: ["@deployed", "@smoke"] }, async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response!.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await page.getByRole("link", { name: "Go to Able's home page" }).click();
  await expect(page.getByRole("heading", { level: 1, name: /software factory/ })).toBeVisible();
});

test("[LAND-17] a missing script is not found, and is checked for again", { tag: ["@deployed", "@smoke"] }, async ({ request }) => {
  const response = await request.get("/assets/index-missing.js");
  expect(response.status()).toBe(404);
  // Kept or not, a browser must ask again: no-store, or no age it may use.
  expect(response.headers()["cache-control"]).toMatch(/no-store|no-cache|max-age=0\b/);
});

test("[LAND-7] the wizard starts at Name, with Todoable filled in", { tag: "@mobile" }, async ({ page }) => {
  await page.goto("/");
  await expect(page.getByLabel("Name your app.")).toHaveValue("Todoable");
  const markers = page.getByRole("navigation", { name: "Setup steps" }).getByRole("button");
  await expect(markers).toHaveCount(6);
  for (const [i, label] of ["Name", "Repo", "GitHub", "Environment", "Session", "Prompt"].entries()) {
    await expect(markers.nth(i)).toHaveAccessibleName(`${i + 1} ${label}`);
  }
  await expect(marker(page, "Name")).toHaveAttribute("aria-current", "step");
});

test("[LAND-8] Next, Back and Enter move one step", { tag: "@mobile" }, async ({ page }) => {
  await page.goto("/");
  await expect(wizardButton(page, "Back")).toBeHidden();
  await page.getByLabel("Name your app.").press("Enter");
  await expect(marker(page, "Repo")).toHaveAttribute("aria-current", "step");
  await next(page).click();
  await expect(marker(page, "GitHub")).toHaveAttribute("aria-current", "step");
  await wizardButton(page, "Back").click();
  await expect(marker(page, "Repo")).toHaveAttribute("aria-current", "step");
});

test("[LAND-9] a step's marker works once the step has been reached", { tag: "@mobile" }, async ({ page }) => {
  await openAt(page, 3);
  await expect(marker(page, "Environment")).toBeDisabled();
  // One step away: a phone shows only the markers next to the current one.
  await marker(page, "Repo").click();
  await expect(page.getByText("Make its repo from the")).toBeVisible();
  await marker(page, "GitHub").click();
  await expect(page.getByText("Connect GitHub to Claude Code.")).toBeVisible();
});

test("[LAND-10] [LAND-11] [LAND-12] the name fills in the later steps", async ({ page }) => {
  await openAt(page, 2, "Café Été!");
  await expect(page.getByText("Name it cafe-ete.")).toBeVisible();
  const href = await page.getByRole("link", { name: "Able template" }).getAttribute("href");
  expect(new URL(href!).searchParams.get("name")).toBe("cafe-ete");
  await next(page).click();
  await next(page).click();
  await expect(page.getByText('create a cloud environment named "Café Été!"')).toBeVisible();
  await next(page).click();
  await expect(page.getByText('Start a session on "Café Été!", with the cafe-ete repo selected.')).toBeVisible();
});

test("[LAND-13] Copy copies the whole prompt", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openAt(page, 6, "My Garden");
  await wizardButton(page, "Copy").click();
  await expect(wizardButton(page, "Copied!")).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toMatch(/^Read https:\/\/github\.com\/lightbody\/able\/blob\/main\/PLAYBOOK\.md .* Check that first\.$/);
  expect(copied).toContain('App Name: "My Garden". App Handle: `my-garden`.');
  await expect(wizardButton(page, "Copy")).toBeVisible();
});

test("[LAND-14] selects the prompt when the browser refuses to copy", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("refused"));
  });
  await openAt(page, 6);
  await wizardButton(page, "Copy").click();
  await expect(wizardButton(page, "Select & copy")).toBeVisible();
  const selected = await page.evaluate(() => window.getSelection()!.toString());
  expect(selected).toMatch(/^Read https:.* Check that first\.$/);
});

test("[LAND-15] every Start your factory button goes to the first step", async ({ page }) => {
  await openAt(page, 3);
  const buttons = page.getByRole("link", { name: "Start your factory" });
  await expect(buttons).toHaveCount(2);
  for (const button of await buttons.all()) {
    await marker(page, "GitHub").click();
    await button.click();
    await expect(page.getByLabel("Name your app.")).toBeFocused();
    await expect(page.getByLabel("Name your app.")).toBeInViewport();
  }
});

test("[LAND-16] a new step takes focus and is in view", { tag: "@mobile" }, async ({ page }) => {
  await openAt(page, 2);
  const text = page.getByText("Make its repo from the");
  await expect(text).toBeFocused();
  await expect(text).toBeInViewport();
});

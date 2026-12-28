import { describe, expect, it } from "vitest";
import { appNameOf, handleOf, newRepoUrl, setupPrompt } from "./names";

describe("wizard names", () => {
  it("[LAND-10] tidies the App Name, and falls back to Todoable", () => {
    expect(appNameOf("  My   Garden ")).toBe("My Garden");
    expect(appNameOf("   ")).toBe("Todoable");
  });

  it.each([
    ["Todoable", "todoable"],
    ["Café Été!", "cafe-ete"],
    ["Stove & Pantry", "stove-pantry"],
    ["--Plan 9--", "plan-9"],
    ["🌱", "my-app"],
  ])("[LAND-11] derives the App Handle from %s", (name, handle) => {
    expect(handleOf(name)).toBe(handle);
  });

  it("[LAND-12] fills in GitHub's new-repository form", () => {
    const url = new URL(newRepoUrl("cafe-ete"));
    expect(url.origin + url.pathname).toBe("https://github.com/new");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      template_owner: "lightbody",
      template_name: "able",
      owner: "@me",
      name: "cafe-ete",
      visibility: "private",
    });
  });

  it("[LAND-13] writes the prompt with the name and handle filled in", () => {
    expect(setupPrompt("Café Été", "cafe-ete")).toBe(
      "Read https://github.com/lightbody/able/blob/main/PLAYBOOK.md and follow it to set up my new app. " +
        'App Name: "Café Été". App Handle: `cafe-ete`. I\'ve made the `cafe-ete` repo from the Able template ' +
        'and a cloud environment named "Café Été", and this session should be on both. Check that first.',
    );
  });
});

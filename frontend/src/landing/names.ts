// What the setup wizard makes of the name a visitor types.

export const DEFAULT_NAME = "Todoable";

/** The App Name: what was typed, tidied, or the default when it's empty. */
export function appNameOf(typed: string): string {
  return typed.replace(/\s+/g, " ").trim() || DEFAULT_NAME;
}

/** The App Handle: lowercase letters, digits and single hyphens. */
export function handleOf(name: string): string {
  return (
    name
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "my-app"
  );
}

/** GitHub's new-repository form, filled in to copy the Able template. */
export function newRepoUrl(handle: string): string {
  const url = new URL("https://github.com/new");
  url.search = new URLSearchParams({
    template_owner: "lightbody",
    template_name: "able",
    owner: "@me",
    name: handle,
    visibility: "private",
  }).toString();
  return url.toString();
}

/** The prompt that starts setup. */
export function setupPrompt(name: string, handle: string): string {
  return (
    "Read https://github.com/lightbody/able/blob/main/PLAYBOOK.md and follow it to set up my new app. " +
    `App Name: "${name}". App Handle: \`${handle}\`. ` +
    `I've made the \`${handle}\` repo from the Able template and a cloud environment named "${name}", ` +
    "and this session should be on both. Check that first."
  );
}

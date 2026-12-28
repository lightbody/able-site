// The wizard's two analytics events (docs/specs/landing.md, "Analytics"),
// each sent at most once per page load. They carry nothing the visitor typed.
import { track } from "../analytics";

let started = false;
let copied = false;

export function wizardStarted(): void {
  if (started) return;
  started = true;
  track("wizard_started", {});
}

export function wizardPromptCopied(): void {
  if (copied) return;
  copied = true;
  track("wizard_prompt_copied", {});
}

import { expect, it, vi } from "vitest";

const track = vi.hoisted(() => vi.fn());
vi.mock("../analytics", () => ({ track }));

import { wizardPromptCopied, wizardStarted } from "./events";

it("sends each wizard event once per page load, with nothing in it", () => {
  wizardStarted();
  wizardStarted();
  wizardPromptCopied();
  wizardPromptCopied();
  expect(track.mock.calls).toEqual([
    ["wizard_started", {}],
    ["wizard_prompt_copied", {}],
  ]);
});

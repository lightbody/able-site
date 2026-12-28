// What every test imports instead of @playwright/test:
//
//   import { expect, test } from "../fixtures";
//
// Each feature that changes how tests run adds one line here.
import { test as base } from "@playwright/test";

export { expect } from "@playwright/test";

let test = base.extend<{ dataset: string | undefined }>({
  // A named starting state for a test's own user: test.use({ dataset: "…" }).
  // See the e2e skill, "Datasets".
  dataset: [undefined, { option: true }],
});
export { test };

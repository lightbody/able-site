import type { Ref } from "react";
import { Wizard, type WizardHandle } from "./Wizard";

export function Start({ wizard }: { wizard: Ref<WizardHandle> }) {
  return (
    <section className="section" id="start">
      <div className="wrap">
        <p className="eyebrow">Start your factory</p>
        <h2 className="tight">Six steps, from your phone.</h2>
        <p className="section-lede">
          Name your app, make its repo, and paste one prompt into
          Claude Code. Claude does the rest.
        </p>
        <Wizard ref={wizard} />
        <p className="fine">
          Claude checks the repo and the environment, walks you through
          creating the other accounts, and does the rest. Missed a step? It tells you
          how to fix it. Using another coding agent? Make the repo the same way, open
          your agent in a clone of it, and paste the same prompt.
        </p>
      </div>
    </section>
  );
}

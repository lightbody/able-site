// The setup wizard: one step at a time, from naming the app to the prompt
// that starts setup (docs/specs/landing.md). Every step stays in the page,
// hidden until it's current, so its text is in the HTML the server sends.
import {
  forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState,
  type KeyboardEvent, type ReactNode,
} from "react";
import { wizardPromptCopied, wizardStarted } from "./events";
import { appNameOf, DEFAULT_NAME, handleOf, newRepoUrl, setupPrompt } from "./names";
import environmentShot from "./screens/environment.jpg";
import githubShot from "./screens/github.jpg";
import repoShot from "./screens/repo.jpg";
import sessionShot from "./screens/session.jpg";

const STEPS = ["Name", "Repo", "GitHub", "Environment", "Session", "Prompt"];
const LAST = STEPS.length;
const COPIED_MS = 1800;

export interface WizardHandle {
  /** Goes back to the first step, ready to type a name. */
  start(): void;
}

export const Wizard = forwardRef<WizardHandle>(function Wizard(_props, ref) {
  const card = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const promptText = useRef<HTMLParagraphElement>(null);
  const [typed, setTyped] = useState(DEFAULT_NAME);
  const [step, setStep] = useState(1);
  const [reached, setReached] = useState(1);
  // Counts the visitor's own moves, each of which takes focus with it.
  const [moves, setMoves] = useState(0);
  const [copied, setCopied] = useState<"yes" | "selected">();

  const name = appNameOf(typed);
  const handle = handleOf(name);
  const prompt = setupPrompt(name, handle);

  // The HTML arrives before the script, so a visitor may already have typed.
  useEffect(() => setTyped(input.current!.value), []);

  useImperativeHandle(ref, () => ({
    start() {
      setCopied(undefined);
      setStep(1);
      // After the page has begun scrolling to the wizard.
      setTimeout(() => input.current?.focus(), 300);
    },
  }), []);

  function go(to: number) {
    if (step === 1 && to > 1) wizardStarted();
    setCopied(undefined);
    setStep(to);
    setReached((r) => Math.max(r, to));
    setMoves((m) => m + 1);
  }

  useEffect(() => {
    if (moves === 0) return;
    revealCard(card.current!);
    const target = step === 1 ? input.current : card.current!.querySelector<HTMLElement>(":scope > section:not([hidden]) .step-text");
    target?.focus({ preventScroll: true });
    // Only a move takes focus: `step` changes with it, or through start().
  }, [moves]);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(undefined), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied("yes");
    } catch {
      // No clipboard, or the browser refused: select it for the visitor.
      window.getSelection()?.selectAllChildren(promptText.current!);
      setCopied("selected");
    }
    wizardPromptCopied();
  }

  function next() {
    if (step === LAST) void copyPrompt();
    else go(step + 1);
  }

  return (
    <div className="wizard" ref={card}>
      <div className="wizard-bar">
        <button
          className={step === 1 ? "btn btn-ghost is-off" : "btn btn-ghost"}
          type="button"
          onClick={() => go(step - 1)}
        >
          Back
        </button>
        <Stepper step={step} reached={reached} onGo={go} />
        <button
          className={copied === "yes" ? "btn btn-primary copied" : "btn btn-primary"}
          type="button"
          onClick={next}
        >
          {step < LAST ? <>Next <span aria-hidden="true">&rarr;</span></>
            : copied === "yes" ? "Copied!"
            : copied === "selected" ? "Select & copy"
            : "Copy"}
        </button>
      </div>

      {/* Not a <form>: until the script has loaded, Enter in one would
          reload the page and lose the name. */}
      <section className="wizard-step" hidden={step !== 1}>
        <div className="step-body">
          <div className="step-main">
            <label className="step-text" htmlFor="app-name">Name your app.</label>
            <input
              className="app-name"
              id="app-name"
              ref={input}
              type="text"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !picksWord(e)) next(); }}
              enterKeyHint="next"
              autoComplete="off"
              autoCapitalize="words"
              spellCheck={false}
              maxLength={40}
            />
          </div>
        </div>
      </section>

      <Step
        current={step === 2}
        shot={repoShot}
        width={648}
        alt="GitHub's new repository form, with the Able template, your account as owner, and the repository name filled in"
      >
        Make its repo from the <a href={newRepoUrl(handle)}>Able template</a>. Name it <code>{handle}</code>.
      </Step>

      <Step current={step === 3} shot={githubShot} width={488} alt="Claude Code's Connect repositories screen">
        Connect GitHub to Claude Code.
      </Step>

      <Step
        current={step === 4}
        shot={environmentShot}
        width={488}
        alt="Claude Code's New cloud environment form, with the name and Full network access"
      >
        In Claude Code, create a cloud environment named "{name}", with <em>Full</em> network access.
      </Step>

      <Step
        current={step === 5}
        shot={sessionShot}
        width={487}
        alt="Claude Code's new session screen, with the environment and repo selected"
      >
        Start a session on "{name}", with the <code>{handle}</code> repo selected.
      </Step>

      <section className="wizard-step" hidden={step !== 6}>
        <div className="step-body">
          <div className="step-main">
            <p className="step-text" tabIndex={-1}>Copy this, then paste it into the session:</p>
            <div className="prompt">
              <p className="prompt-body" ref={promptText}>{prompt}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
});

/**
 * Whether this key only picks a word in, say, a Japanese or Chinese keyboard.
 * Safari sends it once the word is finished, marked by nothing but keyCode 229.
 */
function picksWord(e: KeyboardEvent) {
  return e.nativeEvent.isComposing || e.keyCode === 229;
}

function Step(props: { current: boolean; shot: string; width: number; alt: string; children: ReactNode }) {
  return (
    <section className="wizard-step" hidden={!props.current}>
      <div className="step-body">
        <div className="step-main">
          <p className="step-text" tabIndex={-1}>{props.children}</p>
        </div>
        <figure className="shot">
          <img src={props.shot} width={props.width} height={1000} alt={props.alt} />
        </figure>
      </div>
    </section>
  );
}

function Stepper(props: { step: number; reached: number; onGo: (step: number) => void }) {
  const { step, reached, onGo } = props;
  const strip = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);

  // The strip sits between Back and Next. If it all fits, centre it; if not,
  // centre the current step and fade whatever is clipped by the buttons.
  const layout = useCallback(() => {
    const nav = strip.current;
    const ol = list.current;
    const current = ol?.children[step - 1] as HTMLElement | undefined;
    if (!nav || !ol || !current) return;
    const room = nav.clientWidth;
    const width = ol.offsetWidth;
    const x = width <= room ? (room - width) / 2 : room / 2 - (current.offsetLeft + current.offsetWidth / 2);
    ol.style.transform = `translateX(${x}px)`;
    nav.style.setProperty("--fl", x < -1 ? "20px" : "0px");
    nav.style.setProperty("--fr", x + width > room + 1 ? "20px" : "0px");
  }, [step]);

  useEffect(() => {
    layout();
    window.addEventListener("resize", layout);
    return () => window.removeEventListener("resize", layout);
  }, [layout]);

  // The labels change width once the font arrives.
  const latest = useRef(layout);
  latest.current = layout;
  useEffect(() => {
    void document.fonts?.ready.then(() => latest.current());
    // Animated only after the first layout, so the strip doesn't slide in.
    const frame = requestAnimationFrame(() => list.current?.classList.add("animate"));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <nav
      className="stepper"
      aria-label="Setup steps"
      ref={strip}
      // Focusing a clipped step makes the browser scroll the strip: undo it.
      onScroll={(e) => { e.currentTarget.scrollLeft = 0; }}
    >
      <ol ref={list}>
        {STEPS.map((label, i) => {
          const n = i + 1;
          return (
            <li key={label} className={n === step ? "is-current" : n < step ? "is-done" : undefined}>
              <button
                type="button"
                aria-label={`${n} ${label}`}
                aria-current={n === step ? "step" : undefined}
                disabled={n > reached}
                onClick={() => onGo(n)}
              >
                <span className="dot">{n}</span>
                <span className="label">
                  {label === "Environment"
                    ? <><span className="full">Environment</span><span className="short">Env</span></>
                    : label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// The card is about as tall as a phone's screen, so a tap on Next can leave
// the new step's text off-screen. On a phone, snap the card's top to just
// under the site header; on a bigger screen, scroll only if it has slipped
// above it.
function revealCard(card: HTMLElement) {
  const header = document.querySelector<HTMLElement>(".nav");
  const top = card.getBoundingClientRect().top;
  const limit = (header?.offsetHeight ?? 0) + 8;
  const phone = window.innerWidth < 760;
  if (phone ? Math.abs(top - limit) > 2 : top < limit) window.scrollBy(0, top - limit);
}

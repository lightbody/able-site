import { useEffect, useRef, type PointerEvent } from "react";
import { Route, Routes } from "react-router-dom";
import { Anywhere } from "./landing/Anywhere";
import { CallToAction } from "./landing/CallToAction";
import { Faq } from "./landing/Faq";
import { Footer } from "./landing/Footer";
import { Header } from "./landing/Header";
import { Hero } from "./landing/Hero";
import { HowItWorks } from "./landing/HowItWorks";
import { Platforms } from "./landing/Platforms";
import { Repo } from "./landing/Repo";
import { Review } from "./landing/Review";
import { Start } from "./landing/Start";
import type { WizardHandle } from "./landing/Wizard";

export default function App() {
  return (
    <Routes>
      <Route path="/*" element={<Landing />} />
    </Routes>
  );
}

// Able's landing page (docs/specs/landing.md), one line per section.
function Landing() {
  const wizard = useRef<WizardHandle>(null);
  const start = () => wizard.current?.start();

  // Smooth scrolling between sections, switched on only once the page has
  // loaded: earlier, it would also animate the browser putting a reloaded
  // page back where it was.
  useEffect(() => {
    const on = () => requestAnimationFrame(() => document.documentElement.classList.add("smooth"));
    if (document.readyState === "complete") on();
    else window.addEventListener("load", on, { once: true });
    return () => window.removeEventListener("load", on);
  }, []);

  return (
    <>
      <Header />
      <main id="top" onPointerMove={spotlight}>
        <Hero onStart={start} />
        <HowItWorks />
        <Review />
        <Anywhere />
        <Repo />
        <Start wizard={wizard} />
        <Platforms />
        <Faq />
        <CallToAction onStart={start} />
      </main>
      <Footer />
    </>
  );
}

/** A soft light that follows the pointer across the cards. */
function spotlight(e: PointerEvent) {
  const card = (e.target as Element).closest<HTMLElement>(".platforms li, .gets li");
  if (!card) return;
  const box = card.getBoundingClientRect();
  card.style.setProperty("--mx", `${e.clientX - box.left}px`);
  card.style.setProperty("--my", `${e.clientY - box.top}px`);
}

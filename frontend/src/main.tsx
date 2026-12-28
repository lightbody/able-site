import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Root } from "./Root";
import "./App.css";
import { initTelemetry } from "./telemetry";
import { initAnalytics } from "./analytics";

// Not awaited: telemetry must never delay or break the first render.
void initTelemetry().catch((e) => console.warn("telemetry init failed", e));
void initAnalytics().catch((e) => console.warn("analytics init failed", e));

const root = document.getElementById("root")!;
const page = (
  <React.StrictMode>
    <BrowserRouter>
      <Root />
    </BrowserRouter>
  </React.StrictMode>
);

// A build has the page's HTML in it already (prerender.mjs); `npm run dev`
// starts empty.
if (root.hasChildNodes()) ReactDOM.hydrateRoot(root, page);
else ReactDOM.createRoot(root).render(page);

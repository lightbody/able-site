import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./App.css";
import { BuiltWithAble } from "./BuiltWithAble";
import { initTelemetry } from "./telemetry";
import { initAnalytics } from "./analytics";

// Not awaited: telemetry must never delay or break the first render.
void initTelemetry().catch((e) => console.warn("telemetry init failed", e));
void initAnalytics().catch((e) => console.warn("analytics init failed", e));

// Each feature that wraps the whole app does it here, one line each.
let app = <App />;
app = (
  <>
    {app}
    <BuiltWithAble />
  </>
);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>{app}</BrowserRouter>
  </React.StrictMode>,
);

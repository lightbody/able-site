/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "<APP_HANDLE>" (Production) or "<APP_HANDLE>-pr<n>", on everything a deploy reports. */
  readonly VITE_DEPLOY_ENVIRONMENT?: string;
  /** The commit SHA, on everything a deploy reports. */
  readonly VITE_APP_VERSION?: string;
  /** Grafana Faro collector URL; unset turns frontend telemetry off. */
  readonly VITE_GRAFANA_FARO_URL?: string;
  readonly VITE_OTEL_SERVICE_NAMESPACE?: string;
  /** PostHog project key (public by design); unset turns analytics off. */
  readonly VITE_POSTHOG_KEY?: string;
  readonly VITE_POSTHOG_HOST?: string;
  /** "on" turns on PostHog session replay, fully masked. */
  readonly VITE_POSTHOG_SESSION_REPLAY?: string;
}

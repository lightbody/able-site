# Able Site

The website for the [Able](https://github.com/lightbody/able) project, a
template for apps that Claude Code sets up and deploys. It's built with
Able itself, so the site also proves the template works.

## Stack

| Layer | Tech |
|---|---|
| Frontend | React + Vite SPA, served by a Cloudflare Worker |
| Observability | Grafana Faro → Grafana Cloud (Frontend Observability) |
| CI/CD | GitHub Actions, with a Preview for every pull request |

### How it fits together

- **One Cloudflare Worker** (`frontend/worker/`) answers every request.
  Cloudflare serves the built page itself, without running any of our code.
- **The page** (`frontend/src/App.tsx`) is one landing page, one line per
  section. The sections and the setup wizard are in
  `frontend/src/landing/`, and `docs/specs/landing.md` says what they do.
- **Its text is in the HTML too**: the build renders the page into
  `index.html` (`frontend/prerender.mjs`), so it can be read without
  JavaScript. `npm run dev` skips that.
- **Telemetry**: page loads, errors and requests are recorded, each
  labelled with the deploy it came from. See "Observability" below.

## Layout

| Path | What's there |
|---|---|
| `frontend/` | React SPA |
| `observability/` | Grafana Frontend Observability app spec |
| `scripts/` | `gcx` -- Grafana's CLI, installed on first use, for querying telemetry |
| `e2e/` | Browser tests (Playwright): see "Tests" |
| `docs/` | Specs (what each feature does) and, while a PR is a draft, its Plan: see `docs/README.md` |
| `.github/` | CI workflows and the scripts they use, the pull request template, and the issue forms |

## Local development

This is the **Development** environment, alongside **Preview** (one per
PR) and **Production** (deployed from `main`).

```bash
# Install dependencies (npm workspaces -- run once from the repo root)
npm install
```

```bash
# Frontend
cd frontend
cp .env.example .env
npm run dev                        # Vite dev server on :5173
```

Open http://localhost:5173 and you should see the landing page.

### Tests

```bash
npm test --workspace=frontend      # frontend unit tests
npm test --workspace=e2e           # browser tests that need nothing deployed
```

Browser tests (Playwright, in `e2e/`) run against every Preview in CI,
once it serves the PR's commit, and a pull request merges only once they
pass. After each deploy to `main`, the ones tagged `@smoke` check
Production. Locally, `npm test --workspace=e2e` starts the frontend and
runs the ones that need nothing deployed. The first time, install their
browser with `npx playwright install chromium` from `e2e/`.

## Issues

Bugs and ideas are GitHub issues. **New issue** offers two forms: a bug
report and a feature request. Each labels the issue with its type
(`bug` or `enhancement`) and `triage`. Blank issues are only for people
with write access, so reports from anyone else always arrive through a
form.

- **`triage`**: new, not decided on yet.
- **`ready`**: you want it built. Only people with write or triage
  access can set it.
- **`duplicate`**, **`wontfix`**, **`question`**: the usual ways to
  close or bounce one.
- **`from-telemetry`**: Claude filed it, with your yes, from something it
  found in the app's telemetry.
  The background telemetry agent files them without asking.

Claude works on issues only when you ask: "file a bug that …", "triage
the new issues", "take on #12". A feature request becomes a Spec, worked
out in a pull request; a bug becomes a fix. The PR that finishes it says
`Fixes #n`, so merging it closes the issue. The `issues` skill
(`.claude/skills/issues/`) has the details, and creates the labels if
they're missing.

To have a pull request reviewed, ask: "review #14". Claude follows the
`review` skill: the PR's Spec, general bugs, then this app's own rules.
"Is anything wrong in Production?" runs the `health-check` skill.

## Background agents

Some of that runs by itself, as background agents (Able's software
factory) on one Claude Code scheduled task, "Able Site Software Factory
Trigger":

- Label an issue **`ready`**, and a draft pull request with a Spec or
  Plan appears. Approve it in **a line comment on the Plan** saying so,
  and it gets built.
- Every pull request that's opened, marked ready or pushed to gets a
  review from a separate review agent, at most three until it's marked
  ready again.
- On the task's schedule, a catch-up handles anything an event missed.
  It also fixes every open security alert in the app's dependencies
  that it can, in one pull request from a separate dependency agent,
  which gets a Preview and fixes any code the updates break; later
  catch-ups add new alerts to it while it's open. An update that needs
  your decision becomes a `Decision needed:` issue, named in the run's
  push notification, and so does a Node version near the end of its
  support. To turn that off, see "Turning off Dependencies"
  in the `factory` skill.
  It also checks Production's telemetry, and files new bugs as
  `from-telemetry` issues.

A person still merges everything. The task belongs to one person, the
Factory Owner: every run acts through their GitHub account and uses their
Claude plan, so it can use up its 5-hour and weekly limits faster. That
suits one person or a small team who trust each other, not a large one:
anyone who can label an issue or push a branch is steering an agent with
the Factory Owner's access. Runs use their own cloud environment, which
holds none of Claude's tokens for the services the app runs on
(`SECRETS.md`, "The Factory Environment").

Everything an agent posts ends with a footer naming it ("Separate
review agent"), a link to its session, which only the Factory Owner can
open, and "set up with Able". A run marks what it's working on with a
👀 reaction and the `factory:working` label, and removes both when it
ends. To hold the agents off an issue or pull request, add a 👀 yourself; to stop it
altogether, turn the task off on claude.ai. To change when catch-up
runs, edit the task's schedule there, in a web browser.

## Dependency updates

GitHub tracks known vulnerabilities in the app's dependencies as
**Dependabot alerts** (the repo's **Security** tab). They drive security
fixes: ask Claude to fix them, and it updates each vulnerable package
to the lowest version that clears its alerts, in its own pull request,
with any code the update breaks fixed. Claude reads the alerts with a
read-only GitHub token of their own (`SECRETS.md`).
The background agents do that on their own, in one pull request they keep up to date.

Dependabot opens no pull requests: each would run CI and get no
Preview, since GitHub gives its runs none of the repo's secrets. Only
its alerts are on. Routine upgrades, with no security reason, happen
when you ask: "what's out of date?", "update what's safe", "move to
Node 24". Claude checks Node's own support too, which no alert covers,
and says when the app's version is near its end. Malware alerts,
CodeQL code scanning and secret scanning are repo settings too, turned
on during setup.

CodeQL checks every pull request for security bugs. Where a ruleset
makes it required, a PR that adds a serious alert can't merge until
Claude fixes it, or you dismiss it from the alert's comment on the PR
when it's a false positive.

## Deploy setup

All non-secret deploy config lives in `.github/deploy.env`: the Cloudflare
account and `workers.dev` subdomain, the prod origin, and the IDs of each
other service the app uses. Every workflow loads it first. The only GitHub
secrets are a few API tokens, the CI Tokens:

- `CLOUDFLARE_API_TOKEN` (an account API token: Workers → Editor, on
  this app's Worker only)
- `R2_UPLOAD_SECRET` (uploads the source map indexes to one R2 bucket)
- `FACTORY_FIRE_TOKEN` (starts the software factory's runs)

**[`SECRETS.md`](SECRETS.md)** covers what each token is, where it lives,
and how to rotate it.

One-time state outside the repo (set up when the app was created):

- **Cloudflare** -- the account's `workers.dev` subdomain, and the app's
  Worker, named after it. Deploys update the Worker and create its Previews,
  but can't create the Worker itself: their token reaches only this one. If
  it's ever deleted, make it again and point the token at the new one
  (`SECRETS.md`, `CLOUDFLARE_API_TOKEN`).

Prod is served at `PROD_FRONTEND_ORIGIN`. To move it (e.g. to a custom
domain), attach the domain to the Worker and update
`PROD_FRONTEND_ORIGIN`. Production's `workers.dev` address is then turned
off.

Every pull request gets an isolated Preview: a Preview of the Worker,
torn down when the PR closes.

## Observability

The app sends its telemetry to a **Grafana Stack** (Grafana
Cloud; the free tier is enough to start). One stack can serve all your
apps: each app's telemetry is labelled with its App Handle
(`service.namespace`). Development and tests send nothing.

| Source | What | How it gets there |
|---|---|---|
| Frontend | page loads, Web Vitals, JS errors, fetch spans | Grafana Faro → Frontend Observability (`frontend/src/telemetry.ts`) |

Everything is labelled `deployment.environment.name=able-site` for Production,
or `able-site-pr<n>` for a Preview, plus `service.version=<commit sha>`, so each
deploy of each app is easy to pick out, even on a shared stack. Claude Code sessions query it with
`scripts/gcx` (Grafana's CLI) through the `observability` skill, using a
read-only Claude Code Token; `AGENTS.md` "Observability" has the details.

Set up when the app was created: the Grafana Stack (an existing
one, or a new one), the Faro app
(`observability/faro-app.yaml`), the Grafana values in `deploy.env`,
and Claude's read-only service account.

## Product analytics

The app sends product analytics to **PostHog**: a pageview on each
route change, and the named events each feature's Spec plans
(`frontend/src/analytics.ts`), so you can see which features people use.
Nothing is collected "just in case": no autocapture, heatmaps or
surveys. Nothing is stored on people's devices (no cookies, so no
banner), people are known by an opaque user id alone, and secrets in
URLs are scrubbed. Each event carries
`deployment_environment` (`able-site`, or `able-site-pr<n>` for a Preview), so
Previews stay out of Production's numbers. Development and tests send
nothing, and PostHog drops browser tests' headless visits.

One option in `.github/deploy.env`, `off` unless you choose it:

- `POSTHOG_SESSION_REPLAY=on`: session replay, with every text,
  input and attribute but layout masked, and no console logs.

Claude Code sessions read PostHog through its MCP server (`.mcp.json`),
read-only, with a key limited to this app's project; the `analytics`
skill has the rules for adding and reading events.

## Credits

Started from [Able](https://github.com/lightbody/able), a template for
apps that Claude Code sets up and deploys.

# Plan: Move the landing page into this app

Status: draft, awaiting approval
Spec: `docs/specs/landing.md` (criteria LAND-1 to LAND-16)

This Plan is the first commit of its PR, which stays a draft.
No code is written until the Plan is approved,
by an approving review or a comment saying so.
The Plan is deleted in the last commit
before the PR is marked ready for review.

## Goal

Replace the placeholder page with Able's landing page,
looking and working as it does at `able.lightbody.net` today.
The source is `site/` in `lightbody/able`, at commit `1a26810`,
the one this app was made from.
Merging this changes only `able-site-frontend.pages.dev`.
Moving the domain is a separate step afterwards.

## Approach

- **Plain React components**, one per section, with the words copied
  over as they are. No new dependencies.
- **The wizard becomes state** (current step, furthest step, name)
  in place of the page's inline script. The App Handle rule and the
  GitHub link are plain functions, so unit tests cover them.
- **The stylesheet moves over almost unchanged**, replacing the
  placeholder's. "Built with Able" stays at the foot of the page,
  styled to match.
- **Text in the HTML (LAND-6):** the build renders the page once with
  React's own server renderer and puts the result in `index.html`.
  The browser then takes over that markup instead of drawing it again.
- **Images** are imported, so Vite gives each a new address when it
  changes. That replaces the `?v=` step in the old deploy workflow,
  and avoids stale files behind the domain's one-day browser cache.
  The share card keeps its fixed address, `/og.png`.
- **Analytics:** the two events in the Spec, registered in
  `AnalyticsEvents`.

## Files

- `frontend/src/App.tsx`: the page, one line per section.
- `frontend/src/landing/`: the sections, the wizard, its functions and
  their unit tests, and the wizard's screenshots.
- `frontend/src/App.css`: the page's styles.
- `frontend/index.html`: title, description, share card tags, fonts.
- `frontend/public/og.png`, `frontend/src/favicon.svg`: carried over.
- `frontend/src/main.tsx`, `frontend/vite.config.ts`, and a small
  prerender script: LAND-6.
- `frontend/src/analytics.ts`: the two events.
- `e2e/tests/home.spec.ts`: replaced by `e2e/tests/landing.spec.ts`.
- `README.md`, `AGENTS.md`: how the page is laid out, and the rule to
  keep its claims in step with Able.

## Verification

- Unit tests: LAND-10 to LAND-12 (names, handles, the GitHub link), and
  that the events are sent once, with nothing typed.
- Browser tests on the Preview: every criterion, with LAND-1, LAND-4 and
  LAND-7 to LAND-9 at a phone's size too. LAND-1 and LAND-5 also run
  against Production after each deploy.
- By hand: screenshots of the Preview beside `able.lightbody.net`,
  at phone and desktop sizes, and you trying the wizard on your iPad.

## Open questions

None beyond the Spec's two.

# Learned from Able

This app was made from Able, a template. Nothing in it depends on Able:
this repo is the source of truth. Able keeps improving, though, and this
file is the app's record of what it has taken from it so far.

To bring over what's new, ask your coding agent to "pull latest Able". It
looks at what changed in Able since the commit below, walks you through
each change, and opens a pull request with the ones you take. The same
goes for adding one of Able's Modules later. The steps it follows are in
`.claude/skills/able/SKILL.md`.

- **Source:** https://github.com/lightbody/able
- **Learned up to:** 6ac0c8f7aa834da8aa8bb9745260d27f88716df8 (2026-12-31)
- **Modules:** observability, analytics, custom-domain, software-factory
- **Deferred:** none
- **Different on purpose:** `frontend/worker/config.ts` and `index.ts` answer an
  unknown address with `public/404.html` and `Cache-Control: no-store`
  (`docs/specs/landing.md`, LAND-17). Keep that when a pull touches them.

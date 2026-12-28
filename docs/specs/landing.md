# Spec: Landing page

Status: draft
Prefix: LAND

## What and why

Able's public website, at `able.lightbody.net`.
It explains what Able is to someone who has never heard of it,
and gets them from "sounds good" to a running setup session.
Most visitors are on a phone, since Able is for building from one.

The page started as static HTML inside the Able template.
Here it's an app of its own, made with Able.
Its look and wording carry over unchanged.

## Criteria

### The page

- **LAND-1** The page opens with the headline
  "A software factory that fits in your pocket."
  and a "Start your factory" button.
- **LAND-2** The site header links to "How it works", "Stack", "FAQ"
  and Able's GitHub repo. On a phone, "Stack" is left out.
- **LAND-3** Each FAQ answer is closed until its question is tapped.
- **LAND-4** On a phone's screen, nothing makes the page scroll
  sideways.
- **LAND-5** The page's title, description and share card
  (OpenGraph and Twitter tags) are in the HTML the server sends,
  so links to it show a preview in chat apps and social networks.
- **LAND-6** The page's text is in the HTML the server sends too,
  so search engines and AI agents can read it without running
  JavaScript.

### The setup wizard

- **LAND-7** The wizard has six steps: Name, Repo, GitHub,
  Environment, Session and Prompt. It starts at Name,
  filled in with "Todoable".
- **LAND-8** "Next" and "Back" move one step.
  Enter in the name field does the same as "Next".
  There's no "Back" on the first step.
- **LAND-9** A step's marker is disabled until the visitor has reached
  that step. After that, tapping it goes there.
- **LAND-10** The App Name the visitor types appears wherever a later
  step names the app. An empty name counts as "Todoable".
- **LAND-11** The App Handle comes from the App Name: lowercase, accents
  removed, and every run of other characters turned into one hyphen,
  with none at either end ("Café Été!" gives `cafe-ete`).
  A name with nothing left gives `my-app`.
- **LAND-12** The Repo step links to GitHub's new-repository form with
  Able as the template, the visitor as owner, the repo private, and the
  App Handle as its name.
- **LAND-13** On the last step the button says "Copy". It copies the
  whole prompt, with the App Name and App Handle filled in,
  then says "Copied!" for a moment.
- **LAND-14** If the browser refuses to copy, the prompt is selected and
  the button says "Select & copy".
- **LAND-15** Every "Start your factory" button goes to the wizard's
  first step.
- **LAND-16** Changing step moves keyboard focus to the new step, and
  brings it into view on a phone.

## Analytics

- `wizard_started` (none): the visitor moved on from the Name step, once
  per page load. How many visitors try to set up an app?
- `wizard_prompt_copied` (none): the prompt was copied, or selected for
  copying, once per page load.
  How many who start get all the way to the prompt?

Neither carries the App Name, the App Handle or anything else typed.

## Out of scope

- New wording, sections or design.
- Remembering the wizard's progress after a reload.
- Checking whether the visitor finished a step on GitHub or Claude.

## Open questions

1. **LAND-6: put the page's text in the HTML?**
   Recommended: yes. Today's page has it, and a plain React app would
   lose it.
2. **Analytics: are these two events the right ones?**
   Recommended: yes. Together they show how many visitors start and how
   many finish. An event per step would also show where people stop.

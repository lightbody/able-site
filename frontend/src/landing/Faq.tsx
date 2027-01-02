export function Faq() {
  return (
    <section className="section" id="faq">
      <div className="wrap split">
        <div className="split-head">
          <p className="eyebrow">Questions</p>
          <h2>FAQ</h2>
        </div>
        <div className="faq">
          <details>
            <summary>Do I have to read the code?</summary>
            <p>
              No, and that's the point. Able is built for a way of working where you review the
              running app, not the diff: Claude writes a change, a Preview shows you the result,
              and tests and telemetry back it up. The repo is yours, so you can read any of it
              whenever you like. Able just doesn't make you.
            </p>
          </details>
          <details>
            <summary>Is that safe?</summary>
            <p>
              It's as safe as the checks behind it. CI type-checks and builds the app and runs
              the backend tests, and Production deploys only after they pass. Browser tests run
              against every pull request's Preview, which can't merge until they pass, and a few
              read-only ones check Production after each deploy. The suite starts small, and
              Claude adds to it as your app grows. Previews and telemetry catch much of what
              tests miss. If your app handles money or sensitive data, have someone who reads
              code look it over before you launch.
            </p>
          </details>
          <details>
            <summary>Aren't browser tests flaky?</summary>
            <p>
              They have a reputation for it, mostly from tests that find elements by fragile CSS
              selectors, wait fixed amounts of time, and get skipped when they break. Able's
              tests find elements by what a person sees (a button's name, a field's label), wait
              for the page instead of the clock, and run against a Preview that's confirmed to
              be serving the right commit. A test that passes only on a retry is reported as
              flaky, not quietly let through. When a test breaks, your agent checks it against
              the feature's requirements: if the app is wrong it fixes the app, and if the test
              is out of date it fixes the test, in the same pull request. A built-in check fails
              any attempt to skip a test instead.
            </p>
          </details>
          <details>
            <summary>Does it run by itself?</summary>
            <p>
              If you want it to. The optional software factory is one Claude Code scheduled
              task: it turns issues you label "ready" into pull requests with a plan for you to
              approve, reviews every pull request, and on a schedule you set, catches up and
              checks Production's telemetry for new bugs. It never merges: you do.
            </p>
            <p>
              It runs as one person, the lead by default, or a coworker or a dedicated account:
              every run acts through their GitHub account and uses their Claude plan's limits.
              That suits a solo builder or a small team who trust each other. It isn't built for
              a large team, or for agents with their own API keys. Its runs use their own cloud
              environment, with no access to your hosting, database or sign-in services.
            </p>
          </details>
          <details>
            <summary>Do I need a laptop?</summary>
            <p>
              No. A phone, a tablet or any browser is enough. Claude Code on the web runs every
              session in the cloud, and setup is a checklist Claude walks you through, so
              there's nothing to install and no terminal to open.
            </p>
          </details>
          <details>
            <summary>What does Able leave in my repo?</summary>
            <p>
              Able is a template, not a framework. Setup copies it into your own repo, and from
              then on the code is yours: there's no Able library to depend on, and nothing in
              your app changes unless you ask.
            </p>
            <p>
              What it does leave is the agent's workshop: an <code>AGENTS.md</code> of
              guidelines, <code>SECRETS.md</code>, skills, workflows, and forms for filing bugs
              and ideas as GitHub issues. Every later session starts from them. They're yours to
              edit as your app grows.
            </p>
            <p>
              Your app can still learn from Able. Ask your agent what's new in Able, and it
              compares your app with Able's latest, explains each change, and opens a pull
              request with the ones you take.
            </p>
          </details>
          <details>
            <summary>Do I have to use the whole stack?</summary>
            <p>
              No. Every app gets a React frontend on Cloudflare Workers, with a Preview for every
              pull request. The rest is optional: a backend on Fly.io, sign-in with WorkOS, a
              Postgres database with live updates on Neon (which needs sign-in), observability
              in Grafana Cloud, product analytics in PostHog, a custom domain, and agents that
              work by themselves. Setup asks what you want, and what you skip never lands in
              your repo. A static site needs only GitHub and Cloudflare.
            </p>
            <p>
              It isn't a one-way choice. Later you can ask your agent to add a part from Able,
              and it brings in the code and walks you through the accounts and tokens.
            </p>
          </details>
          <details>
            <summary>Why no staging environment?</summary>
            <p>
              When you build with AI, you make lots of changes quickly, and each one needs to be
              previewed on its own. So instead of one shared staging environment, every pull
              request gets its own live preview, with a database forked from production. That
              fits the way people actually build with agents. It also fits WorkOS pricing: its
              Production environment is free but Staging costs extra, so production and every
              preview share the free Production environment.
            </p>
          </details>
          <details>
            <summary>What's in the stack?</summary>
            <p>
              TypeScript everywhere: a React + Vite frontend, a Fastify backend and Postgres.
              It's one npm workspaces monorepo with a <code>shared</code> package that both
              sides import. GitHub Actions runs the tests and deploys production and previews,
              and OpenTelemetry sends traces, logs and metrics to Grafana Cloud.
            </p>
          </details>
          <details>
            <summary>Why TypeScript?</summary>
            <p>
              It's the easiest way to share logic between the frontend and the backend.
              Validation, types and business rules live in one place and run on both sides.
            </p>
          </details>
          <details>
            <summary>What does it cost?</summary>
            <p>
              For a low-traffic app, close to nothing. Cloudflare Workers, Neon, WorkOS, Grafana
              Cloud and PostHog all have free tiers that cover it. Fly.io has no free plan but
              bills by usage, which for a quiet app is usually nothing (see below). Check each
              platform's pricing page for current limits.
            </p>
          </details>
          <details>
            <summary>Fly.io has no free plan. Will I get a bill?</summary>
            <p>
              Probably not, for a low-traffic app. Able configures the backend to sleep when no
              one is using it and wake on the next request, so you pay only for the minutes it
              actually runs. Fly.io also waives monthly bills under $5, so your card isn't
              charged at all.
            </p>
          </details>
          <details>
            <summary>Why WorkOS rather than Clerk?</summary>
            <p>
              Both are good. It was a judgement call about their free plans. Clerk's free plan
              supports custom domains and has a really nice built-in React component for
              managing a user's profile, but 2FA and passkeys need a paid plan. WorkOS's free
              plan doesn't support custom domains, but it does include 2FA and passkeys. If
              you'd rather use Clerk, it's easy to swap in.
            </p>
          </details>
          <details>
            <summary>Why Neon Realtime rather than Electric?</summary>
            <p>
              Electric's team joined Neon, and Neon Realtime is built from that work. It comes
              with the database you already have, so there's no separate sync service to run.
            </p>
          </details>
          <details>
            <summary>Why Grafana Cloud?</summary>
            <p>
              Your coding agent writes most of the code, so it should be able to see how that
              code behaves. Able sends standard OpenTelemetry to Grafana Cloud, and your agent
              queries it with Grafana's own command-line tool, using a read-only token. One
              trace follows a click from the browser through the backend into the database, so a
              bug report becomes evidence, not guesswork, and every preview is checked the same
              way. Grafana is open source, and its free tier covers a small app.
            </p>
            <p>
              You're not locked in, either. The app only speaks OpenTelemetry (OTel), the open
              standard for telemetry, so moving to another provider, such as New Relic, Datadog
              or a self-hosted collector, means changing an endpoint and a token, not rewriting
              your code.
            </p>
          </details>
          <details>
            <summary>What do I need to get started?</summary>
            <p>
              A coding agent, plus accounts on GitHub and Cloudflare, and one for each part you
              choose: Fly.io, WorkOS, Neon and Grafana Cloud. Your agent walks you through
              creating each one and the API tokens it needs, one step at a time.
            </p>
            <p>
              With Claude Code on the web, a session starts from a repo, so you make your app's
              repo from the template first, and a cloud environment of its own, named after the
              app (say, "Todoable"): the steps at the top of this page. Every session on your
              app, starting with setup, runs on that environment. Create it with Full network
              access (recommended), or ask Claude for one with Limited access and just the hosts
              the app needs. Claude asks for each API token with only the permissions it needs
              at the time, and has you narrow them once setup is done.
            </p>
          </details>
          <details>
            <summary>Which agents are supported?</summary>
            <p>
              Able's setup has been tested most with Claude Code, including its browser and
              mobile versions, which let you do the whole thing from your phone. The setup is a
              plain-text playbook, so Codex and other capable coding agents will likely work
              well too. The agent's guidelines live in <code>AGENTS.md</code>, a file format
              many coding agents read.
            </p>
          </details>
        </div>
      </div>
    </section>
  );
}

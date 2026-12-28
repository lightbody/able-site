export function Review() {
  return (
    <section className="section" id="review">
      <div className="wrap">
        <p className="eyebrow">The factory model</p>
        <h2 className="tight">Review the app, not the code.</h2>
        <p className="section-lede">
          Your agent writes the code and you try out the result, so you don't have to read every
          change.
        </p>
        <ul className="gets">
          <li>
            <strong>You approve the plan first</strong>Before writing code, your agent opens a
            pull request with a short written plan. You comment on its lines, from GitHub's
            mobile app if you like, and nothing gets built until you approve it. Each feature's
            requirements are written down next to the code, and the tests point back to them.
          </li>
          <li>
            <strong>Tests on every change</strong>CI type-checks and builds the app and runs the
            backend tests on each pull request that changes code. Then Playwright browser tests
            click through the pull request's Preview, signed in as fresh test users made for
            each run, and the pull request can merge only once they pass. A few read-only ones
            check Production after every deploy.
          </li>
          <li>
            <strong>Browser tests that heal, not skip</strong>Tests find elements by name, so
            redesigns don't break them. When one fails, Claude checks the requirements, fixes
            the bug or the outdated test, and never skips it.
          </li>
          <li>
            <strong>A live Preview for every pull request</strong>Each one that changes code
            gets its own Fly app, its own Neon branch forked from Production, and a URL to try.
            It's deleted when the pull request closes.
          </li>
          <li>
            <strong>Telemetry your agent can read</strong>One trace follows a click from the
            browser through the backend into Postgres. A built-in skill teaches Claude to query
            it, so bugs get fixed from evidence.
          </li>
          <li>
            <strong>Agents that work while you're away</strong>Optionally, label an issue
            "ready" and an agent opens a pull request with its plan, then builds it once you
            approve. Every pull request gets a review from a separate agent, and a scheduled
            sweep files new bugs it sees in Production's telemetry. You still merge everything.
          </li>
          <li>
            <strong>Keys kept narrow</strong>The Claude Code Tokens and the CI Tokens that
            deploy are separate, and the Claude Code Tokens are kept to minimal permissions
            between tasks. An agent working on your app can't reach beyond it.
          </li>
        </ul>
        <p className="fine">
          Able sets everything up for AI-driven development in the cloud. But ultimately you're
          in control and can evolve the code however you want, including with an IDE and classic
          development workflows.
        </p>
      </div>
    </section>
  );
}

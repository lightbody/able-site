export function Repo() {
  return (
    <section className="section" id="repo">
      <div className="wrap">
        <p className="eyebrow">After setup</p>
        <h2 className="tight">The factory stays in your repo.</h2>
        <p className="section-lede">
          Setup doesn't just wire up your services. It leaves your agent a workshop in your
          repo, so every later session starts out knowing how your app works and what it may
          touch.
        </p>
        <ul className="files">
          <li>
            <code>AGENTS.md</code>
            <span>
              The agent's guidelines for your app: how sign-in and deploys work, what to log,
              how to treat its own tokens, and anything else you teach it.
            </span>
          </li>
          <li>
            <code>SECRETS.md</code>
            <span>Which tokens exist, what each can do, and how to rotate or revoke them.</span>
          </li>
          <li>
            <strong>Skills</strong>
            <span>
              Repeatable jobs your agent knows how to do, like querying your Production and
              Preview telemetry before it guesses, or working out why a browser test failed.
              Able adds more over time, and you can write your own.
            </span>
          </li>
          <li>
            <strong>Workflows</strong>
            <span>
              Automation for the routine: running the tests, deploying Production, spinning up a
              Preview for every pull request, updating dependencies and watching for security
              issues, and getting each cloud session ready with its dependencies and a test
              database.
            </span>
          </li>
          <li>
            <strong>Evolving</strong>
            <span>
              Able keeps learning new skills and workflows. Ask your agent what's new in Able,
              and it walks you through each change and brings over what fits your app, as a pull
              request you can preview like any other. You can add a part you skipped at setup
              the same way.
            </span>
          </li>
        </ul>
        <p className="fine">
          Able is a template, not a framework: there's no library to depend on, and nothing in
          your app changes unless you ask. All of it is yours to edit as your app grows. Learn
          from Able whenever you like.
        </p>
      </div>
    </section>
  );
}

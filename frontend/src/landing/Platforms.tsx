export function Platforms() {
  return (
    <section className="section" id="platforms">
      <div className="wrap">
        <p className="eyebrow">Under the hood</p>
        <h2>Best-in-class platforms, already wired together.</h2>
        <p className="section-lede">
          Take only what your app needs. Every app gets GitHub and the frontend. During setup
          Claude asks which of the rest you want, sets up only those, and leaves the others out
          of your repo. You can add one later by asking.
        </p>
        <ul className="platforms">
          <li>
            <span className="role">Code &amp; CI/CD</span>
            <strong>GitHub</strong>
            <p>
              Source control, simple issue tracking, and Actions that build, test and deploy
              every change.
            </p>
            <span className="tier">Free tier</span>
          </li>
          <li>
            <span className="role">Frontend</span>
            <strong>Cloudflare Workers</strong>
            <p>Your React app, served from Cloudflare's global network.</p>
            <span className="tier">Free tier</span>
          </li>
          <li>
            <span className="role">Database</span>
            <strong>Neon</strong>
            <p>Serverless Postgres, with live queries that push changes to the browser.</p>
            <span className="tier">Free tier</span>
          </li>
          <li>
            <span className="role">Backend</span>
            <strong>Fly.io</strong>
            <p>
              Your TypeScript API, close to your database. It sleeps when idle, so a quiet app
              costs next to nothing.
            </p>
            <span className="tier tier-paid">Pay as you go</span>
          </li>
          <li>
            <span className="role">Sign-in</span>
            <strong>WorkOS</strong>
            <p>Hosted sign-in with AuthKit, so you never handle passwords.</p>
            <span className="tier">Free tier</span>
          </li>
          <li>
            <span className="role">Observability</span>
            <strong>Grafana Cloud</strong>
            <p>
              Traces, logs and metrics for every request, from browser to database, for you and
              your agent.
            </p>
            <span className="tier">Free tier</span>
          </li>
          <li>
            <span className="role">Product analytics</span>
            <strong>PostHog</strong>
            <p>
              Which features people use, from events each feature plans. No cookies, nothing
              collected just in case.
            </p>
            <span className="tier">Free tier</span>
          </li>
        </ul>
        <ul className="gets">
          <li><strong>Production on day one</strong>Merge to <code>main</code> and it deploys.</li>
          <li>
            <strong>Everything you chose, already working</strong>You start on features, not
            plumbing.
          </li>
        </ul>
      </div>
    </section>
  );
}

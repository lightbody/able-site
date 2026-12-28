export function HowItWorks() {
  return (
    <section className="section" id="how">
      <div className="wrap">
        <p className="eyebrow">How it works</p>
        <h2>Describe it. Preview it. Ship it.</h2>
        <ol className="gets loop">
          <li>
            <strong><span className="num">01</span>Describe it</strong>Tell Claude what you
            want, in plain language, from your phone or any browser. It writes the code in a
            cloud session that already has your repo, your tools and its playbook.
          </li>
          <li>
            <strong><span className="num">02</span>Preview it</strong>Every pull request becomes
            a live copy of your app, with its own database branch and its own URL. You tap
            through the real thing, not a diff.
          </li>
          <li>
            <strong><span className="num">03</span>Ship it</strong>Merge, and it deploys to
            Production. If something breaks, Claude reads the same traces, logs and metrics you
            can, and fixes it from evidence.
          </li>
        </ol>
      </div>
    </section>
  );
}

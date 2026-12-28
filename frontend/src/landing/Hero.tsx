export function Hero({ onStart }: { onStart: () => void }) {
  return (
    <section className="hero">
      <div className="wrap hero-inner">
        <h1>A <em>software factory</em> that fits in your pocket.</h1>
        <p className="lede">
          Able sets up your cloud, your pipeline and your agent's playbook, all
          from a phone or a browser. Then you describe what you want, your agent
          builds it, and a live Preview shows you the result. You review the
          running app, not the code.
        </p>
        <div className="hero-actions">
          <a className="btn btn-primary" href="#start" onClick={onStart}>Start your factory</a>
          <a className="btn btn-ghost" href="#how">How it works</a>
        </div>
        <p className="fine">
          It runs on Claude Code on the web, so a phone, a tablet or
          any browser is all you need.
        </p>
      </div>
    </section>
  );
}

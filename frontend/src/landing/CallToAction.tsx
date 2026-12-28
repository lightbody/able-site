export function CallToAction({ onStart }: { onStart: () => void }) {
  return (
    <section className="cta">
      <div className="wrap cta-inner">
        <h2>Your factory is one prompt away.</h2>
        <div className="cta-actions">
          <a className="btn btn-primary" href="#start" onClick={onStart}>Start your factory</a>
          <a className="btn btn-ghost" href="https://github.com/lightbody/able">View on GitHub</a>
        </div>
      </div>
    </section>
  );
}

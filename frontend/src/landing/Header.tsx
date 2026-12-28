import { Leaf } from "./Leaf";

export function Header() {
  return (
    <header className="nav">
      <div className="wrap nav-inner">
        <a className="brand" href="#top" aria-label="Able home">
          <Leaf />
          <span>Able</span>
        </a>
        <nav className="nav-links" aria-label="Site">
          <a href="#how">How it works</a>
          <a href="#platforms" className="nav-extra">Stack</a>
          <a href="#faq">FAQ</a>
          <a className="btn btn-ghost" href="https://github.com/lightbody/able">GitHub</a>
        </nav>
      </div>
    </header>
  );
}

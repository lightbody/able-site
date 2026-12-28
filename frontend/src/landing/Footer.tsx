import { Leaf } from "./Leaf";

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <span className="brand small">
          <Leaf />
          Able
        </span>
        <span>
          Open source on <a href="https://github.com/lightbody/able">GitHub</a>, free for any use
          {" "}(<a href="https://github.com/lightbody/able/blob/main/LICENSE">MIT-0</a>).
        </span>
      </div>
    </footer>
  );
}

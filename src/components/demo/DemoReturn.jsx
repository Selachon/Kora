import { Link } from "react-router-dom";
import { getPath } from "../../app/paths.js";

// Shared return chrome (kept in Kora language for context) above each demo skin.
export default function DemoReturn({ locale, n, name, styleName }) {
  return (
    <div className="demo-return">
      <Link to={getPath("demos", locale)}>
        ← {locale === "es" ? "Volver a demos" : "Back to demos"}
      </Link>
      <span>
        <span className="demo-return__tag">DEMO/{n} · {name}</span>
      </span>
      <span className="demo-return__style">{locale === "es" ? "Estilo" : "Style"} · {styleName}</span>
    </div>
  );
}

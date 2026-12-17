import { Link, useLocation } from "react-router-dom";
import { CONTENT } from "../content/site.js";
import { getPath } from "../app/paths.js";
import PageHead from "../components/ui/PageHead.jsx";

// Real 404: keeps the visitor on the site with links into every main section,
// instead of silently redirecting them to the homepage.
export default function NotFound({ locale }) {
  const c = CONTENT.notFound[locale] ?? CONTENT.notFound.es;
  const { pathname } = useLocation();

  return (
    <div className="page fade-in">
      <p className="nf__code">404</p>

      <PageHead eyebrow={c.eyebrow} title={c.title} sub={c.sub} />

      <section>
        <div className="note" style={{ fontFamily: "var(--f-mono)" }}>
          <span className="arr">›</span> {locale === "es" ? "ruta solicitada" : "requested path"}: {pathname}
        </div>

        <div className="nf__suggest">
          <div className="section-rule">
            <span className="eyebrow">// {c.suggestTitle}</span>
            <span className="line" />
          </div>

          <div className="numlist">
            {c.links.map((item, index) => (
              <div className="numlist__item" key={item.routeKey}>
                <span className="numlist__n">[ {String(index + 1).padStart(2, "0")} ]</span>
                <span className="numlist__t">
                  <Link className="proj__link" to={getPath(item.routeKey, locale)}>
                    {item.label} <span className="arrow">→</span>
                  </Link>
                  <span style={{ display: "block", color: "var(--ink-2)", marginTop: 4 }}>{item.desc}</span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="nf__links">
          <Link className="btn btn--lg btn--solid" to={getPath("home", locale)}>
            {c.cta} <span className="arrow">→</span>
          </Link>
          <Link className="btn btn--lg" to={getPath("contact", locale)}>
            {locale === "es" ? "Contacto" : "Contact"} <span className="arrow">→</span>
          </Link>
        </div>
      </section>
    </div>
  );
}

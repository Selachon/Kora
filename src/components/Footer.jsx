import { Link } from "react-router-dom";
import { CONTENT } from "../content/site.js";
import { getPath } from "../app/paths.js";

const SECTION_KEYS = ["home", "projects", "about", "demos", "contact"];

export default function Footer({ locale }) {
  const c = CONTENT.footer[locale] ?? CONTENT.footer.es;
  const nav = CONTENT.nav[locale] ?? CONTENT.nav.es;
  const info = CONTENT.contact.info;
  const labels = {
    home: locale === "es" ? "Inicio" : "Home",
    projects: nav.projects,
    about: nav.about,
    demos: nav.demos,
    contact: nav.contact,
  };

  return (
    <div className="container">
      <footer className="footer">
        <nav className="footer__nav" aria-label={locale === "es" ? "Secciones del sitio" : "Site sections"}>
          {SECTION_KEYS.map((key) => (
            <Link key={key} className="footer__link" to={getPath(key, locale)}>
              {labels[key]}
            </Link>
          ))}
          <a className="footer__link" href={`mailto:${info.email}`}>{info.email}</a>
          <a className="footer__link" href={info.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn ↗
          </a>
        </nav>

        <div className="footer__row">
          <span>{c.line}</span>
          <span className="footer__meta">{c.op}</span>
        </div>
      </footer>
    </div>
  );
}

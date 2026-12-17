import { Link } from "react-router-dom";
import { getPath } from "../../app/paths.js";

// Full-width project row — case-study link (internal) + live-site link (external).
export default function ProjectRow({ project, locale }) {
  const title = project.title[locale] ?? project.title.es;
  const desc = project.desc[locale] ?? project.desc.es;

  return (
    <article className="proj">
      <div className="proj__body">
        <h3 className="proj__title">{title}</h3>
        <p className="proj__desc">{desc}</p>
        <div className="proj__tags">
          {project.tags.map((t) => <span key={t} className="tag">{t}</span>)}
        </div>
      </div>
      <div className="proj__actions">
        {project.routeKey && (
          <Link to={getPath(project.routeKey, locale)} className="proj__link">
            {locale === "es" ? "Caso de estudio" : "Case study"} <span className="arrow">→</span>
          </Link>
        )}
        {project.live && (
          <a
            href={project.live}
            target="_blank"
            rel="noopener noreferrer"
            className="proj__link"
            aria-label={`${title}: ${locale === "es" ? "sitio en vivo" : "live site"}`}
          >
            {locale === "es" ? "Sitio en vivo" : "Live site"} <span className="arrow">↗</span>
          </a>
        )}
      </div>
    </article>
  );
}

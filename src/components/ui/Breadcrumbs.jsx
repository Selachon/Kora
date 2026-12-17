import { Link } from "react-router-dom";
import { getBreadcrumbTrail } from "../../seo/meta.js";

// Visible trail matching the BreadcrumbList emitted in structured data.
// Home has no trail, so the component renders nothing there.
export default function Breadcrumbs({ routeKey, locale }) {
  const trail = getBreadcrumbTrail(routeKey, locale);
  if (trail.length < 2) return null;

  const label = locale === "es" ? "Ruta de navegación" : "Breadcrumb";

  return (
    <nav className="crumbs" aria-label={label}>
      <ol className="crumbs__list">
        {trail.map((crumb, index) => {
          const isLast = index === trail.length - 1;

          return (
            <li className="crumbs__item" key={`${crumb.name}-${index}`}>
              {isLast || !crumb.path ? (
                <span className="crumbs__current" aria-current="page">{crumb.name}</span>
              ) : (
                <>
                  <Link className="crumbs__link" to={crumb.path}>{crumb.name}</Link>
                  <span className="crumbs__sep" aria-hidden="true">/</span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

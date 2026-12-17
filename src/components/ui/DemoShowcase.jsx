import { Link } from "react-router-dom";
import { CONTENT } from "../../content/site.js";
import { getPath } from "../../app/paths.js";
import dashboardShot from "../../assets/shots/demo-dashboard.webp";
import automationShot from "../../assets/shots/demo-automation.webp";
import blogShot from "../../assets/shots/demo-blog.webp";
import loginShot from "../../assets/shots/demo-login.webp";

// Real captures of the demos that ship in this app, not mock-ups.
const SHOTS = {
  dashboard: { src: dashboardShot, width: 1400, height: 875 },
  automation: { src: automationShot, width: 1400, height: 875 },
  blog: { src: blogShot, width: 1400, height: 721 },
  auth: { src: loginShot, width: 1400, height: 627 },
};

const ALT = {
  dashboard: {
    es: "Demo del panel operativo: tarjetas de métricas, gráfica de solicitudes por período y lista de eventos recientes.",
    en: "Operations dashboard demo: metric tiles, a requests-over-time chart and a recent-events list.",
  },
  automation: {
    es: "Demo de automatización: configuración del flujo junto a la lista de pasos ejecutados con su duración.",
    en: "Automation demo: the flow configuration beside the list of executed steps and their durations.",
  },
  blog: {
    es: "Demo del CMS de blog: editor de artículo con listado lateral de entradas publicadas y borradores.",
    en: "Blog CMS demo: an article editor beside a list of published posts and drafts.",
  },
  auth: {
    es: "Demo de acceso por roles: pantalla de inicio de sesión dividida, con el panel de marca y el formulario.",
    en: "Role-based access demo: a split sign-in screen with the brand panel beside the form.",
  },
};

// Cell sizes are deliberately unequal: four items, four cells, no filler.
const SPAN = { dashboard: "demos-bento__cell--wide", automation: "", blog: "", auth: "demos-bento__cell--wide" };

export default function DemoShowcase({ locale, ctaLabel }) {
  const items = CONTENT.demos.items;

  return (
    <div className="demos-bento">
      {items.map((demo) => {
        const shot = SHOTS[demo.id];
        const alt = ALT[demo.id]?.[locale] ?? ALT[demo.id]?.es ?? "";

        return (
          <Link
            key={demo.id}
            to={getPath(demo.routeKey, locale)}
            className={`demos-bento__cell ${SPAN[demo.id]}`}
          >
            <div className="demos-bento__shot">
              <img
                src={shot.src}
                width={shot.width}
                height={shot.height}
                alt={alt}
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="demos-bento__body">
              <h3 className="demos-bento__t">{demo.title[locale] ?? demo.title.es}</h3>
              <p className="demos-bento__d">{demo.desc[locale] ?? demo.desc.es}</p>
              <span className="demos-bento__cta">
                {ctaLabel} <span className="arrow">→</span>
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

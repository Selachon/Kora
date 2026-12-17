import { Link } from "react-router-dom";
import { CONTENT } from "../content/site.js";
import { getPath } from "../app/paths.js";
import { waHref } from "../app/whatsapp.js";
import ProjectRow from "../components/ui/ProjectRow.jsx";
import DemoShowcase from "../components/ui/DemoShowcase.jsx";
import dashboardShot from "../assets/shots/demo-dashboard.webp";

export default function Home({ locale }) {
  const c = CONTENT.home[locale] ?? CONTENT.home.es;
  const contact = CONTENT.contact[locale] ?? CONTENT.contact.es;
  const featured = CONTENT.items.filter((p) => p.featured);

  const heroShotAlt =
    locale === "es"
      ? "Panel operativo construido por Kora: métricas, gráfica de solicitudes y eventos en vivo."
      : "An operations dashboard built by Kora: metrics, a requests chart and a live event feed.";

  return (
    <div className="page fade-in">
      {/* HERO — asymmetric split, real product capture on the right */}
      <section className="hero-split reveal">
        <div className="hero-split__copy">
          <h1 className="hero__title display">
            {c.titleLine1} <em className="ital">{c.titleItalic}</em>{c.titleLine2}
          </h1>

          <p className="hero__sub">{c.sub}</p>

          <div className="hero__ctas">
            <a
              className="btn btn--lg btn--solid"
              href={waHref(contact.whatsappPrefill)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {c.ctaPrimary} <span className="arrow">↗</span>
            </a>
            <Link className="btn btn--lg" to={getPath("projects", locale)}>
              {c.ctaSecondary} <span className="arrow">→</span>
            </Link>
          </div>
        </div>

        <figure className="hero-split__shot">
          <img
            src={dashboardShot}
            width="1400"
            height="875"
            alt={heroShotAlt}
            fetchPriority="high"
            decoding="async"
          />
        </figure>
      </section>

      {/* STATS — delivery and price anchors */}
      <section className="stats reveal">
        {c.stats.map((s) => (
          <div key={s.k}>
            <div className="stats__k">{s.k}</div>
            <div className="stats__v display">{s.v}</div>
          </div>
        ))}
      </section>

      {/* SERVICES — two offers at deliberately unequal weight */}
      <section className="reveal">
        <h2 className="section__title display">{c.servicesTitle}</h2>

        <div className="offers">
          {c.services.map((s, index) => (
            <article key={s.tag} className={index === 0 ? "offer offer--lead" : "offer"}>
              <div className="offer__tag mono-uppr">{s.tag}</div>
              <h3 className="offer__t display">{s.t}</h3>
              <p className="offer__b">{s.b}</p>
              <ul className="bullets">
                {s.bullets.map((b) => <li key={b}>{b}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* WHY — numbered editorial rows, not three identical cards */}
      <section className="reveal">
        <h2 className="section__title display">{c.whyTitle}</h2>

        <div className="whyrows">
          {c.feats.map((f, index) => (
            <article className="whyrow" key={f.t}>
              <div className="whyrow__n display">{String(index + 1).padStart(2, "0")}</div>
              <div className="whyrow__main">
                <h3 className="whyrow__t display">{f.t}</h3>
                <p className="whyrow__b">{f.b}</p>
              </div>
              <div className="whyrow__tag mono-uppr">{f.tag}</div>
            </article>
          ))}
        </div>
      </section>

      {/* DEMOS — four real captures, four cells */}
      <section className="reveal">
        <div className="section-rule">
          <span className="eyebrow">{c.demosEyebrow}</span>
          <span className="line" />
          <Link className="btn btn--sm" to={getPath("demos", locale)}>
            {locale === "es" ? "Ver todas" : "See all"} <span className="arrow">→</span>
          </Link>
        </div>
        <h2 className="section__title display">{c.demosTitle}</h2>
        <p className="section__lead">{c.demosText}</p>

        <DemoShowcase locale={locale} ctaLabel={c.demosCta} />
      </section>

      {/* PROOF — production cases */}
      <section className="reveal">
        <div className="section-rule">
          <span className="eyebrow">{c.proofEyebrow}</span>
          <span className="line" />
          <Link className="btn btn--sm" to={getPath("projects", locale)}>
            {locale === "es" ? "Todos los casos" : "All cases"} <span className="arrow">→</span>
          </Link>
        </div>

        <div>
          {featured.map((p) => (
            <ProjectRow key={p.slug} project={p} locale={locale} />
          ))}
        </div>
      </section>

      {/* CLOSING */}
      <section className="closing reveal">
        <div className="closing__copy">
          <h2 className="closing__t display">{c.closingTitle}</h2>
          <p className="closing__b">{c.closingText}</p>
        </div>
        <a
          className="btn btn--lg btn--solid"
          href={waHref(contact.whatsappPrefill)}
          target="_blank"
          rel="noopener noreferrer"
        >
          {c.closingCta} <span className="arrow">↗</span>
        </a>
      </section>
    </div>
  );
}

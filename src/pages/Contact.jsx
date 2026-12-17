import { CONTENT } from "../content/site.js";
import { Link } from "react-router-dom";
import { getPath } from "../app/paths.js";
import { waHref as buildWaHref } from "../app/whatsapp.js";
import PageHead from "../components/ui/PageHead.jsx";

export default function Contact({ locale }) {
  const c = CONTENT.contact[locale] ?? CONTENT.contact.es;
  const info = CONTENT.contact.info;
  const waHref = buildWaHref(c.whatsappPrefill);

  return (
    <div className="page fade-in">
      <PageHead eyebrow={c.eyebrow} title={c.title} sub={c.sub} />

      <section className="panel">
        <span className="panel__corner tl" /><span className="panel__corner tr" />
        <span className="panel__corner bl" /><span className="panel__corner br" />
        <div className="display" style={{ fontSize: "clamp(20px, 2.2vw, 28px)" }}>{c.scopeTitle}</div>
        <p style={{ color: "var(--ink-2)", margin: "8px 0 16px" }}>{c.scopeText}</p>
        <ul className="bullets">
          {c.scopeBullets.map((b) => <li key={b}>{b}</li>)}
        </ul>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 24 }}>
          <a className="btn btn--lg btn--solid" href={waHref} target="_blank" rel="noopener noreferrer">
            {c.ctaWa} <span className="arrow">↗</span>
          </a>
          <a className="btn btn--lg" href={`mailto:${info.email}`}>{c.cta} <span className="arrow">→</span></a>
        </div>
      </section>

      <section>
        <div className="contact-grid">
          <div>
            <div className="contact-k">{c.labels.email}</div>
            <div className="contact-v"><a href={`mailto:${info.email}`}>{info.email}</a></div>
          </div>
          <div>
            <div className="contact-k">{c.labels.response}</div>
            <div className="contact-v">{c.values.response}</div>
          </div>
          <div>
            <div className="contact-k">{c.labels.scope}</div>
            <div className="contact-v">{c.values.scope}</div>
          </div>
          <div>
            <div className="contact-k">{c.labels.availability}</div>
            <div className="contact-v"><span style={{ color: "var(--accent-text)" }}>●</span> {c.values.availability}</div>
          </div>
          <div>
            <div className="contact-k">{c.labels.linkedin}</div>
            <div className="contact-v"><a href={info.linkedin} target="_blank" rel="noopener noreferrer">josep99 ↗</a></div>
          </div>
          <div>
            <div className="contact-k">{c.labels.whatsapp}</div>
            <div className="contact-v"><a href={waHref} target="_blank" rel="noopener noreferrer">{info.whatsappDisplay} ↗</a></div>
          </div>
        </div>
      </section>

      <section style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        <Link className="btn btn--lg" to={getPath("projects", locale)}>
          {locale === "es" ? "Ver casos reales" : "See real cases"} <span className="arrow">→</span>
        </Link>
      </section>
    </div>
  );
}

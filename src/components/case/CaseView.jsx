import { Link } from "react-router-dom";
import { CONTENT } from "../../content/site.js";
import { CASES } from "../../content/cases.js";
import { getPath } from "../../app/paths.js";
import { waHref } from "../../app/whatsapp.js";
import PageHead from "../ui/PageHead.jsx";

// Generic case study, keyed by slug from the case-copy module.
export default function CaseView({ slug, locale }) {
  const data = CASES[slug];
  if (!data) return null;
  const c = data[locale] ?? data.es;
  const contact = CONTENT.contact[locale] ?? CONTENT.contact.es;

  return (
    <div className="page fade-in">
      <PageHead
        eyebrow={c.eyebrow}
        title={c.title}
        sub={c.sub}
        right={
          <Link className="btn" to={getPath("projects", locale)}>
            <span style={{ transform: "scaleX(-1)" }} className="arrow">→</span>{" "}
            {locale === "es" ? "Volver a los casos" : "Back to all cases"}
          </Link>
        }
      />

      <section>
        <div className="contact-grid">
          {c.meta.map((m) => (
            <div key={m.k}>
              <div className="contact-k">{m.k}</div>
              <div className="contact-v">{m.v}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel panel--ghost" style={{ border: 0, padding: 0 }}>
        <p
          style={{
            fontFamily: "var(--f-display)",
            fontSize: "clamp(20px, 2.2vw, 30px)",
            lineHeight: 1.35,
            letterSpacing: "-0.015em",
            color: "var(--ink)",
            margin: 0,
            maxWidth: "44ch",
          }}
        >
          {c.summary}
        </p>
      </section>

      <section>
        {c.sections.map((s) => (
          <div className="case-section" key={s.idx}>
            <div>
              <span className="case-section__n display">{s.idx}</span>
            </div>
            <div>
              <h2 className="case-section__t">{s.t}</h2>
              <p className="case-section__body">{s.body}</p>
              <ul className="bullets">
                {s.bullets.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            </div>
          </div>
        ))}
      </section>

      <section>
        <div className="cluster">
          {c.tags.map((t) => <span key={t} className="tag">{t}</span>)}
        </div>
      </section>

      <section
        className="panel"
        style={{ display: "flex", flexWrap: "wrap", gap: 18, alignItems: "center", justifyContent: "space-between" }}
      >
        <span className="panel__corner tl" /><span className="panel__corner tr" />
        <span className="panel__corner bl" /><span className="panel__corner br" />
        <div style={{ maxWidth: "44ch" }}>
          <div className="display" style={{ fontSize: "clamp(22px, 2.6vw, 32px)" }}>
            {locale === "es" ? "¿Quieres algo así para tu empresa?" : "Want something like this for your company?"}
          </div>
          <p style={{ color: "var(--ink-2)", marginTop: 8 }}>
            {locale === "es"
              ? "Cuéntame tu proceso y te respondo con alcance, precio y tiempo de entrega."
              : "Tell me your process and I'll reply with scope, price and delivery time."}
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <a className="btn btn--solid" href={waHref(contact.whatsappPrefill)} target="_blank" rel="noopener noreferrer">
            {locale === "es" ? "Cotizar por WhatsApp" : "Quote via WhatsApp"} <span className="arrow">↗</span>
          </a>
          <Link className="btn" to={getPath("contact", locale)}>
            {locale === "es" ? "Otros canales" : "Other channels"} <span className="arrow">→</span>
          </Link>
        </div>
      </section>
    </div>
  );
}

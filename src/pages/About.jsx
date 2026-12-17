import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { CONTENT } from "../content/site.js";
import { getPath } from "../app/paths.js";
import PageHead from "../components/ui/PageHead.jsx";
import aboutPhoto from "../assets/brand/about-photo.jpg";

export default function About({ locale }) {
  const c = CONTENT.about[locale] ?? CONTENT.about.es;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="page fade-in">
      <PageHead eyebrow={c.eyebrow} title={c.title} sub={c.sub} />

      <section className="about-grid">
        <div className="photo photo--filled">
          <img
            className="photo__img"
            src={aboutPhoto}
            alt={
              locale === "es"
                ? "Retrato de Jose, alias Sela, el desarrollador detrás de Kora by Sela."
                : "Portrait of Jose, aka Sela, the developer behind Kora by Sela."
            }
            width="1100"
            height="1375"
            loading="lazy"
            decoding="async"
          />
        </div>

        <div className="about-text">
          <p>{c.p1}</p>
          <p>{c.p2}</p>
          <p>{c.p3}</p>
          <div style={{ marginTop: 18 }}>
            <button type="button" className="btn" onClick={() => setOpen(true)}>
              {c.originBtn} <span className="arrow">→</span>
            </button>
          </div>
        </div>
      </section>

      <section>
        <h2 className="section__title display">{c.workTitle}</h2>
        <div className="whyrows">
          {c.bullets.map((b, i) => (
            <article className="whyrow whyrow--compact" key={b}>
              <div className="whyrow__n display">{String(i + 1).padStart(2, "0")}</div>
              <div className="whyrow__main">
                <p className="whyrow__b">{b}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section
        className="panel"
        style={{ display: "flex", flexWrap: "wrap", gap: 18, alignItems: "center", justifyContent: "space-between" }}
      >
        <span className="panel__corner tl" /><span className="panel__corner tr" />
        <span className="panel__corner bl" /><span className="panel__corner br" />
        <div>
          <div className="display" style={{ fontSize: "clamp(22px, 2.6vw, 32px)", lineHeight: 1.1, letterSpacing: "-0.02em" }}>
            {c.ctaTitle}
          </div>
          <p style={{ color: "var(--ink-2)", marginTop: 8 }}>{c.ctaText}</p>
        </div>
        <Link className="btn btn--solid" to={getPath("contact", locale)}>
          {c.ctaBtn} <span className="arrow">→</span>
        </Link>
      </section>

      {open && createPortal(
        <div className="modal-back" onClick={() => setOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal__close" onClick={() => setOpen(false)} aria-label="Close">×</button>
            <div className="mono-uppr" style={{ color: "var(--ink-3)", marginBottom: 12 }}>// ORIGIN</div>
            <h3 className="display">{c.originTitle}</h3>
            {c.originParas.map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

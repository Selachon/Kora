import { Link } from "react-router-dom";
import { CONTENT } from "../../content/site.js";
import { getPath } from "../../app/paths.js";
import PageHead from "../../components/ui/PageHead.jsx";

export default function DemoHub({ locale }) {
  const c = CONTENT.demos[locale] ?? CONTENT.demos.es;
  const items = CONTENT.demos.items;

  return (
    <div className="page fade-in">
      <PageHead eyebrow={c.eyebrow} title={c.title} sub={c.sub} />

      <section className="demos-grid">
        {items.map((d) => (
          <Link key={d.id} className="democard" to={getPath(d.routeKey, locale)}>
            <div className="democard__head">
              <span className="democard__id">{d.id.toUpperCase()}</span>
            </div>
            <h3 className="democard__t">{d.title[locale]}</h3>
            <p className="democard__d">{d.desc[locale]}</p>
            <span className="democard__cta">
              {locale === "es" ? "Abrir demo" : "Open demo"} <span className="arrow">→</span>
            </span>
          </Link>
        ))}
      </section>

      <section className="note" style={{ paddingTop: 14, borderTop: "1px solid var(--hair)" }}>
        <span className="arr">›</span> {CONTENT.demoCreds[locale]}
      </section>
    </div>
  );
}

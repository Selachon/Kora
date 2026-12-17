import { CONTENT } from "../content/site.js";
import PageHead from "../components/ui/PageHead.jsx";
import ProjectRow from "../components/ui/ProjectRow.jsx";

export default function Projects({ locale }) {
  const c = CONTENT.projects[locale] ?? CONTENT.projects.es;
  const items = CONTENT.items;
  const featured = items.filter((p) => p.featured);
  const lab = items.filter((p) => !p.featured);

  return (
    <div className="page fade-in">
      <PageHead eyebrow={c.eyebrow} title={c.title} sub={c.sub} />

      <section>
        <h2 className="section__title display">{c.featuredLabel}</h2>
        <div>
          {featured.map((p) => (
            <ProjectRow key={p.slug} project={p} locale={locale} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="section__title display">{c.labLabel}</h2>
        <p className="page__sub" style={{ marginBottom: 8 }}>{c.labText}</p>
        <div>
          {lab.map((p) => (
            <ProjectRow key={p.slug} project={p} locale={locale} />
          ))}
        </div>
      </section>
    </div>
  );
}

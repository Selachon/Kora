import { useEffect, useState } from "react";
import DemoReturn from "../../components/demo/DemoReturn.jsx";
import { fmtAgo } from "../../components/demo/demoUtils.js";

const STORAGE_KEY = "kora.demo.blog";

// Seed posts. In a module-level helper so the render path stays pure.
function getSeed(locale) {
  const now = Date.now();
  return [
    {
      id: "p1",
      title: locale === "es" ? "Bienvenida al taller" : "Welcome to the atelier",
      status: "published",
      body: locale === "es"
        ? "Esto es un demo de CRUD local. Los datos viven en tu navegador y persisten al recargar."
        : "This is a local CRUD demo. Data lives in your browser and persists on reload.",
      updated: now - 1000 * 60 * 60 * 24,
    },
    {
      id: "p2",
      title: locale === "es" ? "Sobre las decisiones técnicas" : "On technical decisions",
      status: "draft",
      body: locale === "es" ? "Borrador sobre decisiones de stack y arquitectura." : "Draft on stack and architecture decisions.",
      updated: now - 1000 * 60 * 30,
    },
  ];
}

/* DEMO 1 · BLOG CMS — skin "Atelier" (editorial paper) */
export default function DemoBlog({ locale }) {
  const [posts, setPosts] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : getSeed(locale);
    } catch {
      return getSeed(locale);
    }
  });
  const [selectedId, setSelectedId] = useState(() => posts[0]?.id || null);
  const [filter, setFilter] = useState("all");
  const [confirmId, setConfirmId] = useState(null);
  const [saved, setSaved] = useState(true);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(posts)); } catch { /* ignore */ }
  }, [posts]);

  // The save indicator reflects a real write, not a decorative label.
  useEffect(() => {
    if (saved) return undefined;
    const id = window.setTimeout(() => setSaved(true), 700);
    return () => window.clearTimeout(id);
  }, [saved]);

  const selected = posts.find((p) => p.id === selectedId);
  const filtered = filter === "all" ? posts : posts.filter((p) => p.status === filter);
  const update = (patch) => {
    if (!selected) return;
    setSaved(false);
    setPosts((arr) => arr.map((p) => (p.id === selected.id ? { ...p, ...patch, updated: Date.now() } : p)));
  };
  const add = () => {
    const id = "p" + Math.random().toString(36).slice(2, 7);
    setPosts([{ id, title: locale === "es" ? "Borrador sin título" : "Untitled draft", status: "draft", body: "", updated: Date.now() }, ...posts]);
    setSelectedId(id);
  };
  const remove = (id) => {
    setPosts((arr) => arr.filter((p) => p.id !== id));
    if (selectedId === id) setSelectedId(posts.find((p) => p.id !== id)?.id || null);
    setConfirmId(null);
  };
  const fLabel = {
    all: locale === "es" ? "Todos" : "All",
    published: locale === "es" ? "Publicados" : "Published",
    draft: locale === "es" ? "Borradores" : "Drafts",
  };

  return (
    <div className="page-demo fade-in">
      <DemoReturn locale={locale} n="01" name="BLOG CMS" styleName="Atelier — editorial" />
      <div className="skin-atelier">
        <div className="at-masthead">
          <div>
            <div className="at-kicker">The Atelier Review</div>
            <h1 className="at-title">Editorial Desk</h1>
          </div>
        </div>

        <div className="at-grid">
          <aside className="at-index">
            <div className="at-index__head">
              <h4>{locale === "es" ? "Índice" : "Contents"}</h4>
              <button className="at-newbtn" onClick={add}>+ {locale === "es" ? "Nuevo" : "New"}</button>
            </div>
            <div className="at-filters">
              {["all", "published", "draft"].map((f) => (
                <button key={f} className={"at-filter" + (filter === f ? " is-on" : "")} onClick={() => setFilter(f)}>{fLabel[f]}</button>
              ))}
            </div>
            {filtered.map((p) => (
              <div key={p.id} className={"at-entry" + (selectedId === p.id ? " is-sel" : "")}>
                <button type="button" className="at-entry__open" onClick={() => setSelectedId(p.id)} aria-current={selectedId === p.id ? "true" : undefined}>
                  <span className="at-entry__t">{p.title}</span>
                  <span className="at-entry__meta">
                    <span className={"at-status" + (p.status === "published" ? " is-pub" : "")}>
                      {p.status === "published" ? (locale === "es" ? "Publicado" : "Published") : (locale === "es" ? "Borrador" : "Draft")}
                    </span>
                    {fmtAgo(p.updated, locale)}
                  </span>
                </button>
                {confirmId === p.id ? (
                  <span className="at-confirm">
                    <button type="button" className="at-confirm__yes" onClick={() => remove(p.id)}>
                      {locale === "es" ? "Eliminar" : "Delete"}
                    </button>
                    <button type="button" className="at-confirm__no" onClick={() => setConfirmId(null)}>
                      {locale === "es" ? "Cancelar" : "Cancel"}
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    className="at-entry__x"
                    onClick={() => setConfirmId(p.id)}
                    aria-label={locale === "es" ? `Eliminar «${p.title}»` : `Delete “${p.title}”`}
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="at-empty">
                <p className="at-empty__t">
                  {filter === "all"
                    ? (locale === "es" ? "Todavía no hay entradas." : "No entries yet.")
                    : (locale === "es" ? "Ninguna entrada en este estado." : "No entries in this state.")}
                </p>
                <button type="button" className="at-newbtn" onClick={add}>
                  + {locale === "es" ? "Escribir la primera" : "Write the first one"}
                </button>
              </div>
            )}
          </aside>

          <section className="at-editor">
            {selected ? (
              <>
                <div className="at-editor__bar">
                  <span className="at-byline">{locale === "es" ? "por" : "by"} Sela · {fmtAgo(selected.updated, locale)}</span>
                  <button
                    className={"at-pubtoggle" + (selected.status === "published" ? " is-pub" : "")}
                    onClick={() => update({ status: selected.status === "published" ? "draft" : "published" })}
                  >
                    {selected.status === "published" ? (locale === "es" ? "Publicado" : "Published") : (locale === "es" ? "Publicar" : "Publish")}
                  </button>
                </div>
                <input
                  className="at-titlefield"
                  value={selected.title}
                  onChange={(e) => update({ title: e.target.value })}
                  placeholder={locale === "es" ? "Título del artículo" : "Article title"}
                />
                <textarea
                  className="at-bodyfield"
                  value={selected.body}
                  onChange={(e) => update({ body: e.target.value })}
                  placeholder={locale === "es" ? "Comienza a escribir tu historia…" : "Begin writing your story…"}
                />
                <div className="at-foot" aria-live="polite">
                  {saved
                    ? (locale === "es" ? `Guardado en tu navegador · ${fmtAgo(selected.updated, locale)}` : `Saved in your browser · ${fmtAgo(selected.updated, locale)}`)
                    : (locale === "es" ? "Guardando…" : "Saving…")}
                </div>
              </>
            ) : (
              <div className="at-empty at-empty--editor">
                <p className="at-empty__t">{locale === "es" ? "No hay ninguna entrada abierta." : "No entry is open."}</p>
                <p className="at-empty__b">{locale === "es" ? "Elige una del índice o empieza una nueva." : "Pick one from the contents or start a new one."}</p>
                <button type="button" className="at-newbtn" onClick={add}>+ {locale === "es" ? "Nueva entrada" : "New entry"}</button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

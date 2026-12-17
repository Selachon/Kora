import { useCallback, useMemo, useRef, useState } from "react";
import DemoReturn from "../../components/demo/DemoReturn.jsx";

/* DEMO · DASHBOARD — "Nebula" analytics surface.

   Built to the data-viz rules rather than to a look: one filter row scoping
   every panel, thin marks on a hairline grid, part-to-whole as a stacked bar
   (not a donut), a crosshair readout on the series, and a table twin for every
   chart so no value is gated behind a hover. */

const RANGES = [
  { id: "24h", es: "24 h", en: "24h", points: 24, unit: "h", label: { es: "las últimas 24 horas", en: "the last 24 hours" } },
  { id: "7d", es: "7 días", en: "7 days", points: 28, unit: "d", label: { es: "los últimos 7 días", en: "the last 7 days" } },
  { id: "30d", es: "30 días", en: "30 days", points: 30, unit: "d", label: { es: "los últimos 30 días", en: "the last 30 days" } },
];

// Deterministic pseudo-random: the demo must render the same numbers on every
// visit, so screenshots and repeat views agree.
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeSeries(seed, length, base, spread) {
  const rand = seeded(seed);
  const out = [];
  let v = base;
  for (let i = 0; i < length; i++) {
    v += (Math.sin(i * 0.45 + seed) * 0.6 + rand() - 0.5) * spread;
    v = Math.max(base * 0.55, Math.min(base * 1.45, v));
    out.push(Math.round(v));
  }
  return out;
}

const NUM = { es: "es-CO", en: "en-US" };

function formatCompact(value, locale) {
  return new Intl.NumberFormat(NUM[locale] ?? NUM.es, { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

function formatFull(value, locale) {
  return new Intl.NumberFormat(NUM[locale] ?? NUM.es).format(value);
}

/* ── Stat tile ─────────────────────────────── */

function Sparkline({ points }) {
  const w = 92;
  const h = 28;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const x = (i) => (i / (points.length - 1)) * w;
  const y = (v) => h - 2 - ((v - min) / Math.max(1, max - min)) * (h - 4);
  const d = points.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const lastX = x(points.length - 1);
  const lastY = y(points[points.length - 1]);

  return (
    <svg className="nb-spark" viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true" focusable="false">
      <path d={d} fill="none" stroke="var(--nb-series-mute)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {/* The current period is the point the reader is here for. */}
      <circle cx={lastX} cy={lastY} r="3.5" fill="var(--nb-series-1)" stroke="var(--nb-surface)" strokeWidth="2" />
    </svg>
  );
}

function StatTile({ label, value, delta, periodLabel, spark, locale }) {
  const good = delta.good;
  const arrow = delta.direction === "up" ? "↑" : "↓";
  const wordUp = locale === "es" ? "sube" : "up";
  const wordDown = locale === "es" ? "baja" : "down";

  return (
    <article className="nb-tile">
      <h3 className="nb-tile__label">{label}</h3>
      <div className="nb-tile__row">
        <p className="nb-tile__value">{value}</p>
        <Sparkline points={spark} />
      </div>
      <p className={`nb-tile__delta ${good ? "is-good" : "is-bad"}`}>
        <span aria-hidden="true" className="nb-tile__arrow">{arrow}</span>
        <span className="nb-tile__deltaValue">{delta.text}</span>
        <span className="nb-tile__deltaPeriod">
          <span className="sr-only">{delta.direction === "up" ? wordUp : wordDown}, </span>
          {locale === "es" ? "vs " : "vs "}{periodLabel}
        </span>
      </p>
    </article>
  );
}

/* ── Panel shell with a table twin ─────────── */

function Panel({ title, subtitle, children, table, locale, loading }) {
  const [showTable, setShowTable] = useState(false);

  return (
    <section className={`nb-panel${loading ? " is-loading" : ""}`}>
      <header className="nb-panel__head">
        <div>
          <h3 className="nb-panel__t">{title}</h3>
          {subtitle ? <p className="nb-panel__sub">{subtitle}</p> : null}
        </div>
        <button type="button" className="nb-toggle" onClick={() => setShowTable((v) => !v)} aria-pressed={showTable}>
          {showTable ? (locale === "es" ? "Ver gráfico" : "View chart") : (locale === "es" ? "Ver tabla" : "View table")}
        </button>
      </header>
      {showTable ? table : children}
    </section>
  );
}

/* ── Time series with crosshair readout ────── */

function TimeSeries({ data, labels, locale, unitLabel }) {
  const [active, setActive] = useState(null);
  const svgRef = useRef(null);

  const W = 1180;
  const H = 260;
  const PAD_L = 56;
  const PAD_B = 30;
  const PAD_T = 14;

  const max = Math.max(...data);
  const min = Math.min(...data);
  // Clean, rounded tick values rather than the raw extremes.
  const step = Math.max(1, Math.ceil((max - min * 0.85) / 3 / 100) * 100);
  const base = Math.max(0, Math.floor((min * 0.85) / step) * step);
  const ticks = [base, base + step, base + step * 2, base + step * 3];
  const top = ticks[ticks.length - 1];

  const x = (i) => PAD_L + (i / (data.length - 1)) * (W - PAD_L - 10);
  const y = (v) => PAD_T + (1 - (v - base) / Math.max(1, top - base)) * (H - PAD_T - PAD_B);

  const line = data.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const area = `${line} L${x(data.length - 1).toFixed(1)},${y(base).toFixed(1)} L${x(0).toFixed(1)},${y(base).toFixed(1)} Z`;

  // Readers aim at a time, never at a 2px line: snap to the nearest index.
  const pick = useCallback(
    (clientX) => {
      const rect = svgRef.current?.getBoundingClientRect();
      if (!rect) return;
      const ratio = (clientX - rect.left) / rect.width;
      const i = Math.round(ratio * W < PAD_L ? 0 : ((ratio * W - PAD_L) / (W - PAD_L - 10)) * (data.length - 1));
      setActive(Math.max(0, Math.min(data.length - 1, i)));
    },
    [data.length],
  );

  const onKey = (event) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      setActive((prev) => {
        const next = (prev ?? data.length - 1) + (event.key === "ArrowRight" ? 1 : -1);
        return Math.max(0, Math.min(data.length - 1, next));
      });
    }
  };

  const lastIndex = data.length - 1;

  return (
    <div className="nb-chart">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="nb-chart__svg"
        role="img"
        aria-label={
          locale === "es"
            ? `Solicitudes por ${unitLabel}. Mínimo ${min}, máximo ${max}.`
            : `Requests per ${unitLabel}. Minimum ${min}, maximum ${max}.`
        }
        tabIndex={0}
        onPointerMove={(e) => pick(e.clientX)}
        onPointerLeave={() => setActive(null)}
        onFocus={() => setActive(lastIndex)}
        onBlur={() => setActive(null)}
        onKeyDown={onKey}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD_L} x2={W - 10} y1={y(t)} y2={y(t)} stroke="var(--nb-grid)" strokeWidth="1" />
            <text x={PAD_L - 8} y={y(t) + 4} textAnchor="end" className="nb-axis">{formatCompact(t, locale)}</text>
          </g>
        ))}

        <path d={area} fill="var(--nb-series-1)" fillOpacity="0.1" />
        <path d={line} fill="none" stroke="var(--nb-series-1)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />

        {labels.map((label, i) =>
          label ? (
            <text key={label + i} x={x(i)} y={H - 8} textAnchor="middle" className="nb-axis">{label}</text>
          ) : null,
        )}

        {active !== null ? (
          <g pointerEvents="none">
            <line x1={x(active)} x2={x(active)} y1={PAD_T} y2={H - PAD_B} stroke="var(--nb-baseline)" strokeWidth="1" />
            <circle cx={x(active)} cy={y(data[active])} r="4.5" fill="var(--nb-series-1)" stroke="var(--nb-surface)" strokeWidth="2" />
          </g>
        ) : null}

        {/* Endpoint stays labelled so the headline value never needs a hover. */}
        <circle cx={x(lastIndex)} cy={y(data[lastIndex])} r="4" fill="var(--nb-series-1)" stroke="var(--nb-surface)" strokeWidth="2" />
      </svg>

      <div className="nb-readout" aria-live="polite">
        {active !== null ? (
          <>
            <span className="nb-readout__v">{formatFull(data[active], locale)}</span>
            <span className="nb-readout__k">{labels[active] || `${active + 1}`}</span>
          </>
        ) : (
          <>
            <span className="nb-readout__v">{formatFull(data[lastIndex], locale)}</span>
            <span className="nb-readout__k">{locale === "es" ? "último punto" : "latest point"}</span>
          </>
        )}
      </div>
    </div>
  );
}

/* ── Part-to-whole as a stacked bar ────────── */

function SourceBar({ sources, locale }) {
  const [active, setActive] = useState(null);
  const total = sources.reduce((sum, s) => sum + s.value, 0);

  return (
    <div className="nb-stack">
      <div className="nb-stack__bar">
        {sources.map((s, i) => {
          const pct = (s.value / total) * 100;
          return (
            <button
              type="button"
              key={s.id}
              className={`nb-stack__seg${active === i ? " is-active" : ""}`}
              style={{ width: `${pct}%`, background: s.color }}
              onPointerEnter={() => setActive(i)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              aria-label={`${s.label}: ${pct.toFixed(0)}%`}
            >
              {/* Only label inside the segment when the text genuinely fits. */}
              {pct >= 18 ? <span className="nb-stack__inline">{pct.toFixed(0)}%</span> : null}
            </button>
          );
        })}
      </div>

      <ul className="nb-legend">
        {sources.map((s, i) => (
          <li key={s.id} className={active === i ? "is-active" : ""}>
            <span className="nb-legend__sw" style={{ background: s.color }} aria-hidden="true" />
            <span className="nb-legend__l">{s.label}</span>
            <span className="nb-legend__v">{((s.value / total) * 100).toFixed(0)}%</span>
          </li>
        ))}
      </ul>
      <p className="nb-note">
        {locale === "es" ? `Total de sesiones: ${formatFull(total, locale)}` : `Total sessions: ${formatFull(total, locale)}`}
      </p>
    </div>
  );
}

/* ── Columns ───────────────────────────────── */

function Columns({ bars, labels, locale }) {
  const [active, setActive] = useState(null);
  const rawMax = Math.max(...bars);
  // Round the scale top to a clean number so the ticks read well.
  const max = Math.ceil(rawMax / 20) * 20;
  const ticks = [max, max / 2, 0];

  return (
    <div className="nb-colwrap">
      <div className="nb-colaxis">
        {ticks.map((t) => <span key={t}>{formatFull(t, locale)}</span>)}
      </div>
      <div className="nb-cols">
        <div className="nb-cols__grid" aria-hidden="true">
          <span style={{ top: 0 }} />
          <span style={{ top: "50%" }} />
          <span style={{ bottom: 0 }} />
        </div>
      {bars.map((v, i) => (
        <button
          type="button"
          key={labels[i] + i}
          className={`nb-col${active === i ? " is-active" : ""}`}
          onPointerEnter={() => setActive(i)}
          onPointerLeave={() => setActive(null)}
          onFocus={() => setActive(i)}
          onBlur={() => setActive(null)}
          aria-label={`${labels[i]}: ${v}`}
        >
          <span className="nb-col__cap">{v === rawMax ? formatFull(v, locale) : ""}</span>
          <span className="nb-col__fill" style={{ height: `${(v / max) * 100}%` }} />
          <span className="nb-col__l">{labels[i]}</span>
        </button>
      ))}
      </div>
    </div>
  );
}

/* ── Table twins ───────────────────────────── */

function SimpleTable({ head, rows }) {
  return (
    <table className="nb-table">
      <thead>
        <tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.join("|")}>
            {row.map((cell, i) => (i === 0 ? <th key={i} scope="row">{cell}</th> : <td key={i}>{cell}</td>))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function DemoDashboard({ locale }) {
  const [rangeId, setRangeId] = useState("24h");
  const [pending, setPending] = useState(false);
  const range = RANGES.find((r) => r.id === rangeId) ?? RANGES[0];

  const data = useMemo(() => {
    const seed = { "24h": 7, "7d": 23, "30d": 41 }[rangeId] ?? 7;
    return {
      requests: makeSeries(seed, range.points, 1280, 190),
      spark: [
        makeSeries(seed + 1, 12, 1280, 160),
        makeSeries(seed + 2, 12, 184, 24),
        makeSeries(seed + 3, 12, 40, 9),
        makeSeries(seed + 4, 12, 32, 5),
      ],
    };
  }, [rangeId, range.points]);

  // Refetch keeps the frame: hold the previous render at reduced opacity
  // instead of flashing a skeleton.
  const changeRange = (id) => {
    if (id === rangeId) return;
    setPending(true);
    setRangeId(id);
    window.setTimeout(() => setPending(false), 320);
  };

  const t = (es, en) => (locale === "es" ? es : en);

  const kpis = [
    {
      label: t("Solicitudes por hora", "Requests per hour"),
      value: formatFull(data.requests[data.requests.length - 1], locale),
      delta: { text: "+12.4%", direction: "up", good: true },
      spark: data.spark[0],
    },
    {
      label: t("Latencia p95", "Latency p95"),
      value: "184 ms",
      delta: { text: "-8.1%", direction: "down", good: true },
      spark: data.spark[1],
    },
    {
      label: t("Tasa de error", "Error rate"),
      value: "0.04%",
      delta: { text: "+0.01 pp", direction: "up", good: false },
      spark: data.spark[2],
    },
    {
      label: t("Conversión", "Conversion"),
      value: "3.2%",
      delta: { text: "+0.4 pp", direction: "up", good: true },
      spark: data.spark[3],
    },
  ];

  const sources = [
    { id: "direct", label: t("Directo", "Direct"), value: 5238, color: "var(--nb-series-1)" },
    { id: "organic", label: t("Orgánico", "Organic"), value: 3864, color: "var(--nb-series-2)" },
    { id: "referral", label: "Referral", value: 2119, color: "var(--nb-series-3)" },
    { id: "campaign", label: t("Campaña", "Campaign"), value: 1247, color: "var(--nb-series-4)" },
  ];

  const dayLabels = locale === "es" ? ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"] : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const conversions = [38, 62, 47, 80, 56, 71, 90];

  const events = [
    { ts: "23:14:02", name: "deploy.success", detail: "fares · main · 3a4f", state: "good" },
    { ts: "23:13:58", name: "cron.executed", detail: "auto · cron_07 · 240 ms", state: "good" },
    { ts: "23:13:50", name: "ticket.resolved", detail: "support · #4291", state: "good" },
    { ts: "23:12:11", name: "alert.cleared", detail: "latency · p95 < 200 ms", state: "warning" },
    { ts: "23:11:08", name: "user.login", detail: "admin@korabysela.dev", state: "good" },
  ];

  const seriesLabels = useMemo(() => {
    const out = new Array(range.points).fill("");
    const every = Math.max(1, Math.round(range.points / 5));
    for (let i = 0; i < range.points; i += every) {
      out[i] = range.unit === "h" ? `${String(i).padStart(2, "0")}:00` : `${range.points - i}${locale === "es" ? "d" : "d"}`;
    }
    return out;
  }, [range.points, range.unit, locale]);

  return (
    <div className="page-demo fade-in">
      <DemoReturn locale={locale} n="04" name={t("DASHBOARD", "DASHBOARD")} styleName="Nebula" />

      <div className="skin-nebula">
        <header className="nb-head">
          <div>
            <h1 className="nb-title">{t("Panel operativo", "Operations overview")}</h1>
            <p className="nb-sub">{t("Datos de simulación local. Ningún dato sale del navegador.", "Local simulated data. Nothing leaves the browser.")}</p>
          </div>
        </header>

        {/* One filter row, scoping everything below it. */}
        <div className="nb-filters" role="group" aria-label={t("Rango de tiempo", "Time range")}>
          <span className="nb-filters__l">{t("Rango", "Range")}</span>
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              className={`nb-range${rangeId === r.id ? " is-on" : ""}`}
              aria-pressed={rangeId === r.id}
              onClick={() => changeRange(r.id)}
            >
              {locale === "es" ? r.es : r.en}
            </button>
          ))}
        </div>

        <div className={`nb-grid${pending ? " is-pending" : ""}`}>
          <div className="nb-tiles">
            {kpis.map((k) => (
              <StatTile key={k.label} {...k} periodLabel={range.label[locale] ?? range.label.es} locale={locale} />
            ))}
          </div>

          <Panel
            title={t("Solicitudes", "Requests")}
            subtitle={t(`Por ${range.unit === "h" ? "hora" : "día"}, en ${range.label[locale] ?? range.label.es}`, `Per ${range.unit === "h" ? "hour" : "day"}, over ${range.label.en}`)}
            locale={locale}
            loading={pending}
            table={
              <SimpleTable
                head={[t("Punto", "Point"), t("Solicitudes", "Requests")]}
                rows={data.requests.map((v, i) => [seriesLabels[i] || `${i + 1}`, formatFull(v, locale)])}
              />
            }
          >
            <TimeSeries data={data.requests} labels={seriesLabels} locale={locale} unitLabel={range.unit === "h" ? t("hora", "hour") : t("día", "day")} />
          </Panel>

          <Panel
            title={t("Fuentes de tráfico", "Traffic sources")}
            subtitle={t("Participación sobre el total de sesiones", "Share of total sessions")}
            locale={locale}
            loading={pending}
            table={
              <SimpleTable
                head={[t("Fuente", "Source"), t("Sesiones", "Sessions"), t("Participación", "Share")]}
                rows={sources.map((s) => {
                  const total = sources.reduce((sum, x) => sum + x.value, 0);
                  return [s.label, formatFull(s.value, locale), `${((s.value / total) * 100).toFixed(1)}%`];
                })}
              />
            }
          >
            <SourceBar sources={sources} locale={locale} />
          </Panel>

          <Panel
            title={t("Conversiones", "Conversions")}
            subtitle={t("Por día de la semana", "By weekday")}
            locale={locale}
            loading={pending}
            table={
              <SimpleTable
                head={[t("Día", "Day"), t("Conversiones", "Conversions")]}
                rows={conversions.map((v, i) => [dayLabels[i], formatFull(v, locale)])}
              />
            }
          >
            <Columns bars={conversions} labels={dayLabels} locale={locale} />
          </Panel>

          <section className="nb-panel">
            <header className="nb-panel__head">
              <div>
                <h3 className="nb-panel__t">{t("Eventos recientes", "Recent events")}</h3>
                <p className="nb-panel__sub">{t("Los cinco últimos del registro", "The five most recent log entries")}</p>
              </div>
            </header>
            <table className="nb-table nb-table--events">
              <thead>
                <tr>
                  <th scope="col">{t("Hora", "Time")}</th>
                  <th scope="col">{t("Evento", "Event")}</th>
                  <th scope="col">{t("Detalle", "Detail")}</th>
                </tr>
              </thead>
              <tbody>
                {events.map((e) => (
                  <tr key={e.ts}>
                    <th scope="row" className="nb-table__ts">{e.ts}</th>
                    <td>
                      <span className={`nb-state nb-state--${e.state}`} aria-hidden="true" />
                      {e.name}
                    </td>
                    <td className="nb-table__detail">{e.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      </div>
    </div>
  );
}

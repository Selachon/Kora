import { useCallback, useRef, useState } from "react";
import DemoReturn from "../../components/demo/DemoReturn.jsx";

/* DEMO · AUTOMATION — "Relay" flow runner.

   Replaces the old fake-terminal skin: an automation product is a flow with
   steps, durations, statuses and a run history, not a green console. Includes
   the failure path, because handling a failed step is the actual product. */

const STEPS = [
  { id: "trigger", es: "Disparador recibido", en: "Trigger received", ms: 40 },
  { id: "auth", es: "Credenciales verificadas", en: "Credentials verified", ms: 120 },
  { id: "fetch", es: "Pedidos obtenidos", en: "Orders fetched", ms: 310 },
  { id: "transform", es: "Datos transformados", en: "Data transformed", ms: 90 },
  { id: "validate", es: "Validación de esquema", en: "Schema validation", ms: 60 },
  { id: "dispatch", es: "Mensaje enviado a Slack", en: "Message sent to Slack", ms: 240 },
];

const TRIGGERS = [
  { id: "cron", es: "Programado · 07:00 cada día", en: "Scheduled · 07:00 daily" },
  { id: "webhook", es: "Webhook · POST /pedidos", en: "Webhook · POST /orders" },
  { id: "manual", es: "Manual · desde el panel", en: "Manual · from the panel" },
];

const ACTIONS = [
  { id: "slack", es: "Notificar en Slack", en: "Notify in Slack" },
  { id: "email", es: "Enviar informe por correo", en: "Email the report" },
  { id: "sheet", es: "Escribir en Google Sheets", en: "Write to Google Sheets" },
];

const HISTORY = [
  { id: "r-482", started: "hoy 07:00", startedEn: "today 07:00", duration: "0,9 s", durationEn: "0.9 s", state: "ok" },
  { id: "r-481", started: "ayer 07:00", startedEn: "yesterday 07:00", duration: "1,1 s", durationEn: "1.1 s", state: "ok" },
  { id: "r-480", started: "ayer 06:00", startedEn: "yesterday 06:00", duration: "3,4 s", durationEn: "3.4 s", state: "failed", stepEs: "Pedidos obtenidos", stepEn: "Orders fetched" },
  { id: "r-479", started: "hace 2 días", startedEn: "2 days ago", duration: "0,8 s", durationEn: "0.8 s", state: "ok" },
];

function StatusPill({ state, locale }) {
  const label = {
    idle: { es: "En espera", en: "Idle" },
    running: { es: "Ejecutando", en: "Running" },
    ok: { es: "Completado", en: "Completed" },
    failed: { es: "Fallido", en: "Failed" },
  }[state];

  return (
    <span className={`rl-pill rl-pill--${state}`}>
      <span className="rl-pill__dot" aria-hidden="true" />
      {label[locale] ?? label.es}
    </span>
  );
}

export default function DemoAutomation({ locale }) {
  const t = (es, en) => (locale === "es" ? es : en);

  const [trigger, setTrigger] = useState("cron");
  const [action, setAction] = useState("slack");
  const [failAt, setFailAt] = useState(false);
  const [run, setRun] = useState({ state: "idle", done: [], failedStep: null });
  const timers = useRef([]);

  const clearTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };

  const start = useCallback(() => {
    clearTimers();
    setRun({ state: "running", done: [], failedStep: null });

    const failIndex = failAt ? 2 : -1;
    let elapsed = 0;

    STEPS.forEach((step, i) => {
      elapsed += step.ms + 120;
      const id = window.setTimeout(() => {
        if (i === failIndex) {
          setRun({ state: "failed", done: STEPS.slice(0, i).map((s) => s.id), failedStep: step.id });
          clearTimers();
          return;
        }
        setRun((prev) => {
          const done = [...prev.done, step.id];
          return { state: done.length === STEPS.length ? "ok" : "running", done, failedStep: null };
        });
      }, elapsed);
      timers.current.push(id);
    });
  }, [failAt]);

  const stepState = (step, index) => {
    if (run.failedStep === step.id) return "failed";
    if (run.done.includes(step.id)) return "ok";
    if (run.state === "running" && run.done.length === index) return "running";
    return "pending";
  };

  const isRunning = run.state === "running";

  return (
    <div className="page-demo fade-in">
      <DemoReturn locale={locale} n="03" name={t("AUTOMATIZACIÓN", "AUTOMATION")} styleName="Relay" />

      <div className="skin-relay">
        <header className="rl-head">
          <div>
            <p className="rl-crumb">{t("Flujos", "Flows")}</p>
            <h1 className="rl-title">{t("Pedidos del día a Slack", "Daily orders to Slack")}</h1>
          </div>
          <div className="rl-head__right">
            <StatusPill state={run.state} locale={locale} />
            <button type="button" className="rl-btn rl-btn--primary" onClick={start} disabled={isRunning}>
              {isRunning ? t("Ejecutando…", "Running…") : t("Ejecutar ahora", "Run now")}
            </button>
          </div>
        </header>

        <div className="rl-body">
          <section className="rl-card">
            <h2 className="rl-card__t">{t("Configuración", "Configuration")}</h2>

            <div className="rl-field">
              <label htmlFor="rl-trigger">{t("Disparador", "Trigger")}</label>
              <select id="rl-trigger" value={trigger} onChange={(e) => setTrigger(e.target.value)}>
                {TRIGGERS.map((o) => <option key={o.id} value={o.id}>{locale === "es" ? o.es : o.en}</option>)}
              </select>
              <p className="rl-help">{t("Cuándo se lanza el flujo.", "When the flow starts.")}</p>
            </div>

            <div className="rl-field">
              <label htmlFor="rl-action">{t("Acción final", "Final action")}</label>
              <select id="rl-action" value={action} onChange={(e) => setAction(e.target.value)}>
                {ACTIONS.map((o) => <option key={o.id} value={o.id}>{locale === "es" ? o.es : o.en}</option>)}
              </select>
              <p className="rl-help">{t("Qué ocurre al terminar.", "What happens at the end.")}</p>
            </div>

            <label className="rl-check">
              <input type="checkbox" checked={failAt} onChange={(e) => setFailAt(e.target.checked)} />
              <span>{t("Simular un fallo en el paso 3", "Simulate a failure at step 3")}</span>
            </label>
            <p className="rl-help">{t("Para ver cómo se comporta el flujo cuando algo se rompe.", "To see how the flow behaves when something breaks.")}</p>
          </section>

          <section className="rl-card rl-card--flow">
            <h2 className="rl-card__t">{t("Pasos", "Steps")}</h2>

            <ol className="rl-steps">
              {STEPS.map((step, i) => {
                const state = stepState(step, i);
                return (
                  <li key={step.id} className={`rl-step is-${state}`}>
                    <span className="rl-step__marker" aria-hidden="true">
                      {state === "ok" ? "✓" : state === "failed" ? "!" : i + 1}
                    </span>
                    <span className="rl-step__body">
                      <span className="rl-step__name">{locale === "es" ? step.es : step.en}</span>
                      <span className="rl-step__meta">
                        {state === "ok" ? `${step.ms} ms` : null}
                        {state === "running" ? t("en curso…", "running…") : null}
                        {state === "failed" ? t("tiempo de espera agotado tras 3 reintentos", "timed out after 3 retries") : null}
                        {state === "pending" ? t("pendiente", "pending") : null}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ol>

            {run.state === "idle" ? (
              <p className="rl-empty">{t("Este flujo no se ha ejecutado en esta sesión. Pulsa «Ejecutar ahora».", "This flow has not run in this session. Press “Run now”.")}</p>
            ) : null}

            {run.state === "failed" ? (
              <div className="rl-alert" role="alert">
                <strong>{t("La ejecución se detuvo.", "The run stopped.")}</strong>{" "}
                {t("El paso 3 no respondió. Los pasos siguientes no se ejecutaron y no se envió nada a Slack.", "Step 3 did not respond. The remaining steps did not run and nothing was sent to Slack.")}
              </div>
            ) : null}

            {run.state === "ok" ? (
              <div className="rl-alert rl-alert--ok" role="status">
                <strong>{t("Ejecución completada.", "Run completed.")}</strong>{" "}
                {t("6 de 6 pasos, 860 ms en total.", "6 of 6 steps, 860 ms total.")}
              </div>
            ) : null}
          </section>
        </div>

        <section className="rl-card">
          <h2 className="rl-card__t">{t("Ejecuciones recientes", "Recent runs")}</h2>
          <table className="rl-table">
            <thead>
              <tr>
                <th scope="col">{t("Ejecución", "Run")}</th>
                <th scope="col">{t("Inicio", "Started")}</th>
                <th scope="col">{t("Duración", "Duration")}</th>
                <th scope="col">{t("Resultado", "Result")}</th>
              </tr>
            </thead>
            <tbody>
              {HISTORY.map((h) => (
                <tr key={h.id}>
                  <th scope="row">{h.id}</th>
                  <td>{locale === "es" ? h.started : h.startedEn}</td>
                  <td className="rl-num">{locale === "es" ? h.duration : h.durationEn}</td>
                  <td>
                    <StatusPill state={h.state} locale={locale} />
                    {h.state === "failed" ? (
                      <span className="rl-table__note">{t(`falló en «${h.stepEs}»`, `failed at “${h.stepEn}”`)}</span>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <p className="rl-foot">{t("Simulación local. No hay llamadas externas ni datos reales.", "Local simulation. No external calls, no real data.")}</p>
      </div>
    </div>
  );
}

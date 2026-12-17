import { useEffect, useId, useRef, useState } from "react";
import DemoReturn from "../../components/demo/DemoReturn.jsx";

/* DEMO · ROLE-BASED ACCESS — "Aurora ID".

   The point of this demo is what the role does after sign-in, so the form is
   built to production standards (labels, helper text, inline validation, a
   reveal toggle, a pending state) and the console behind it shows exactly
   which surfaces each role may open. */

const STORAGE_KEY = "kora.demo.auth";

const ACCOUNTS = {
  "admin@korabysela.dev": { pw: "kora-admin-2026", role: "admin", name: "Sela", initials: "S" },
  "user@korabysela.dev": { pw: "kora-user-2026", role: "user", name: "Demo User", initials: "D" },
};

export default function DemoLogin({ locale }) {
  const t = (es, en) => (locale === "es" ? es : en);
  const fieldId = useId();

  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    } catch {
      return null;
    }
  });
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [reveal, setReveal] = useState(false);
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);
  const timer = useRef(null);

  useEffect(() => {
    try {
      if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* storage can be unavailable; the demo still works in memory */
    }
  }, [session]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const submit = (event) => {
    event.preventDefault();
    setError(null);
    setPending(true);

    // A real sign-in is never instant; the pending state is part of the design.
    timer.current = window.setTimeout(() => {
      const account = ACCOUNTS[email.trim().toLowerCase()];
      setPending(false);

      if (!account || account.pw !== pw) {
        setError(t("Ese correo y contraseña no coinciden con ninguna cuenta demo.", "That email and password do not match any demo account."));
        return;
      }

      setSession({ email: email.trim().toLowerCase(), role: account.role, name: account.name, initials: account.initials });
      setEmail("");
      setPw("");
    }, 620);
  };

  const fill = (address) => {
    setEmail(address);
    setPw(ACCOUNTS[address].pw);
    setError(null);
  };

  const SURFACES = [
    { id: "profile", es: "Mi perfil", en: "My profile", dEs: "Datos de la cuenta y preferencias.", dEn: "Account details and preferences.", admin: false },
    { id: "tasks", es: "Mis tareas", en: "My tasks", dEs: "El trabajo asignado a esta persona.", dEn: "Work assigned to this person.", admin: false },
    { id: "support", es: "Soporte", en: "Support", dEs: "Tickets abiertos y centro de ayuda.", dEn: "Open tickets and help centre.", admin: false },
    { id: "users", es: "Usuarios", en: "Users", dEs: "Altas, bajas y asignación de roles.", dEn: "Onboarding, offboarding and role assignment.", admin: true },
    { id: "settings", es: "Configuración", en: "Settings", dEs: "Parámetros globales del sistema.", dEn: "System-wide settings.", admin: true },
    { id: "audit", es: "Auditoría", en: "Audit log", dEs: "Quién hizo qué y cuándo.", dEn: "Who did what, and when.", admin: true },
  ];

  if (session) {
    const isAdmin = session.role === "admin";
    const allowed = SURFACES.filter((s) => !s.admin || isAdmin).length;

    return (
      <div className="page-demo fade-in">
        <DemoReturn locale={locale} n="02" name={t("ACCESO POR ROLES", "ROLE ACCESS")} styleName="Aurora ID" />
        <div className="skin-aurora">
          <header className="au-bar">
            <div className="au-who">
              <span className="au-avatar" aria-hidden="true">{session.initials}</span>
              <span>
                <span className="au-who__n">{session.name}</span>
                <span className="au-who__e">{session.email}</span>
              </span>
            </div>
            <div className="au-bar__right">
              <span className={`au-role${isAdmin ? " is-admin" : ""}`}>
                {isAdmin ? t("Administrador", "Administrator") : t("Usuario", "User")}
              </span>
              <button type="button" className="au-btn au-btn--ghost" onClick={() => setSession(null)}>
                {t("Cerrar sesión", "Sign out")}
              </button>
            </div>
          </header>

          <div className="au-console">
            <div className="au-console__head">
              <h1 className="au-console__t">{t("Espacio de trabajo", "Workspace")}</h1>
              <p className="au-console__sub">
                {t(
                  `Este rol puede abrir ${allowed} de ${SURFACES.length} secciones.`,
                  `This role can open ${allowed} of ${SURFACES.length} sections.`,
                )}
              </p>
            </div>

            <ul className="au-surfaces">
              {SURFACES.map((surface) => {
                const open = !surface.admin || isAdmin;
                return (
                  <li key={surface.id} className={`au-surface${open ? "" : " is-locked"}`}>
                    <div className="au-surface__head">
                      <h2 className="au-surface__t">{locale === "es" ? surface.es : surface.en}</h2>
                      <span className={`au-tag${open ? " is-open" : ""}`}>
                        {open ? t("Disponible", "Available") : t("Solo administrador", "Administrator only")}
                      </span>
                    </div>
                    <p className="au-surface__d">{locale === "es" ? surface.dEs : surface.dEn}</p>
                  </li>
                );
              })}
            </ul>

            <p className="au-foot">
              {t(
                "El rol se resuelve en el servidor en un sistema real. Aquí vive en tu navegador y se borra al cerrar sesión.",
                "In a real system the role is resolved server-side. Here it lives in your browser and clears on sign-out.",
              )}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-demo fade-in">
      <DemoReturn locale={locale} n="02" name={t("ACCESO POR ROLES", "ROLE ACCESS")} styleName="Aurora ID" />
      <div className="skin-aurora">
        <div className="au-split">
          <section className="au-brand">
            <p className="au-brand__k">Aurora ID</p>
            <h1 className="au-brand__t">{t("Un acceso, un rol, un alcance.", "One sign-in, one role, one scope.")}</h1>
            <p className="au-brand__b">
              {t(
                "El rol decide qué secciones existen para cada persona. Entra con las dos cuentas y compara lo que ve cada una.",
                "The role decides which sections exist for each person. Sign in with both accounts and compare what each one sees.",
              )}
            </p>
          </section>

          <section className="au-panel">
            <h2 className="au-panel__t">{t("Iniciar sesión", "Sign in")}</h2>

            <form onSubmit={submit} noValidate>
              <div className="au-field">
                <label htmlFor={`${fieldId}-email`}>{t("Correo", "Email")}</label>
                <input
                  id={`${fieldId}-email`}
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={error ? "true" : undefined}
                  aria-describedby={error ? `${fieldId}-error` : undefined}
                  required
                />
              </div>

              <div className="au-field">
                <label htmlFor={`${fieldId}-pw`}>{t("Contraseña", "Password")}</label>
                <div className="au-pw">
                  <input
                    id={`${fieldId}-pw`}
                    type={reveal ? "text" : "password"}
                    autoComplete="current-password"
                    value={pw}
                    onChange={(e) => setPw(e.target.value)}
                    aria-invalid={error ? "true" : undefined}
                    aria-describedby={error ? `${fieldId}-error` : undefined}
                    required
                  />
                  <button type="button" className="au-reveal" onClick={() => setReveal((v) => !v)} aria-pressed={reveal}>
                    {reveal ? t("Ocultar", "Hide") : t("Mostrar", "Show")}
                  </button>
                </div>
              </div>

              {error ? (
                <p className="au-error" id={`${fieldId}-error`} role="alert">{error}</p>
              ) : null}

              <button type="submit" className="au-btn au-btn--primary" disabled={pending}>
                {pending ? t("Comprobando…", "Checking…") : t("Entrar", "Sign in")}
              </button>
            </form>

            <div className="au-demo">
              <p className="au-demo__k">{t("Cuentas de prueba", "Test accounts")}</p>
              {Object.entries(ACCOUNTS).map(([address, account]) => (
                <button key={address} type="button" className="au-acct" onClick={() => fill(address)}>
                  <span className="au-acct__e">{address}</span>
                  <span className="au-acct__r">
                    {account.role === "admin" ? t("acceso total", "full access") : t("acceso limitado", "limited access")}
                  </span>
                </button>
              ))}
              <p className="au-hint">{t("Sin backend: la sesión vive solo en tu navegador.", "No backend: the session lives only in your browser.")}</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import koraLogo from "../assets/brand/kora-logo.png";
import koraLogoLight from "../assets/brand/kora-logo-light.png";
import { getLocalizedPath, getPath } from "../app/paths.js";
import { CONTENT } from "../content/site.js";

const SunIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
  </svg>
);

const MoonIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

const MenuIcon = ({ open }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
  </svg>
);

export default function Navbar({ theme, setTheme, locale, setLocale }) {
  const navigate = useNavigate();
  const location = useLocation();
  const labels = CONTENT.nav[locale] ?? CONTENT.nav.es;
  const [menuOpen, setMenuOpen] = useState(false);

  const items = [
    { key: "home", label: locale === "es" ? "Inicio" : "Home" },
    { key: "projects", label: labels.projects },
    { key: "about", label: labels.about },
    { key: "demos", label: labels.demos },
    { key: "contact", label: labels.contact },
  ];

  const homePath = getPath("home", locale);
  const isActive = (key) => {
    const path = getPath(key, locale);
    if (key === "home") return location.pathname === homePath;
    return location.pathname.startsWith(path);
  };

  const isTypingContext = (target) => {
    if (!(target instanceof HTMLElement)) return false;
    if (target.isContentEditable) return true;
    const tag = target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
    return Boolean(target.closest("[contenteditable='true'], [role='textbox'], input, textarea, select"));
  };

  const toggleLocale = useCallback(() => {
    const nextLocale = locale === "es" ? "en" : "es";
    const nextPathname = getLocalizedPath(location.pathname, nextLocale);

    setLocale(nextLocale);

    if (nextPathname !== location.pathname) {
      navigate(`${nextPathname}${location.search}${location.hash}`, { replace: true });
    }
  }, [locale, location.hash, location.pathname, location.search, navigate, setLocale]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const key = event.key?.toLowerCase();

      if (isTypingContext(event.target)) return;

      if ((key === "t" || key === "l") && event.repeat) return;

      if (key === "t") setTheme((value) => (value === "dark" ? "light" : "dark"));
      if (key === "l") toggleLocale();
      if (event.key === "Escape") {
        if (menuOpen) setMenuOpen(false);
        else navigate(getPath("home", locale));
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [locale, menuOpen, navigate, setTheme, toggleLocale]);

  return (
    <div className="container">
      <nav className="nav">
        <Link to={homePath} className="nav__brand" aria-label={locale === "es" ? "Kora by Sela, inicio" : "Kora by Sela, home"}>
          <img
            src={theme === "light" ? koraLogoLight : koraLogo}
            alt="Kora by Sela"
            className="nav__logo"
            width="160"
            height="100"
            decoding="async"
          />
        </Link>

        <div className={"nav__links" + (menuOpen ? " is-open" : "")} id="nav-links">
          {items.map((it) => (
            <Link
              key={it.key}
              to={getPath(it.key, locale)}
              className={"nav__link" + (isActive(it.key) ? " is-active" : "")}
              aria-current={isActive(it.key) ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {it.label}
            </Link>
          ))}
        </div>

        <div className="nav__util">
          <button
            type="button"
            className="iconbtn"
            onClick={toggleLocale}
            aria-label={locale === "es" ? "Cambiar idioma a inglés" : "Switch language to Spanish"}
            title={locale === "es" ? "Cambiar idioma (L)" : "Switch language (L)"}
          >
            {locale === "es" ? "EN" : "ES"}
          </button>
          <button
            type="button"
            className="iconbtn"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label={theme === "dark" ? "Cambiar a tema claro" : "Cambiar a tema oscuro"}
            title="Toggle theme (T)"
          >
            {theme === "dark" ? <SunIcon /> : <MoonIcon />}
          </button>
          <button
            type="button"
            className="iconbtn nav__menubtn"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
            aria-controls="nav-links"
          >
            <MenuIcon open={menuOpen} />
          </button>
        </div>
      </nav>
    </div>
  );
}

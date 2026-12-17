import { SUPPORTED_LOCALES } from "./constants.js";
import { LOCALE_BY_PATH } from "./paths.js";
import { readStorageItem } from "./storage.js";

function getBrowserPrefersDark() {
  if (typeof window === "undefined") return false;

  try {
    return window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ?? false;
  } catch {
    return false;
  }
}

export function getInitialTheme() {
  const saved = readStorageItem("theme");
  if (saved === "light" || saved === "dark") return saved;

  return getBrowserPrefersDark() ? "dark" : "light";
}

export function getInitialLocale() {
  const pathname = typeof window !== "undefined" ? window.location?.pathname : "";
  const localeFromPath = LOCALE_BY_PATH[pathname];
  if (SUPPORTED_LOCALES.includes(localeFromPath)) return localeFromPath;

  const saved = readStorageItem("locale");
  if (SUPPORTED_LOCALES.includes(saved)) return saved;

  // On the URLs both locales share ("/" and "/demos"), the prerendered HTML is
  // Spanish and hreflang x-default points there. Falling back to the browser
  // language here would make the rendered page disagree with the document a
  // crawler was served, so the visitor's own saved choice is the only override.
  return "es";
}

/* ────────────────────────────────────────────────────────────
   HEAD TAGS — one description of a page's <head>, consumed by
   scripts/prerender.mjs (serialized into static HTML) and by
   src/components/Seo.jsx (applied to the DOM on SPA navigation).
   Keeping one builder means both paths can never disagree.
   ──────────────────────────────────────────────────────────── */

import { ROUTE_PATHS } from "../app/paths.js";
import { SITE, absoluteUrl, getPageSeo, hasLocalizedUrls, PAGE_SEO } from "./meta.js";

const INDEX_ROBOTS = "index, follow, max-image-preview:large, max-snippet:-1";
const NOINDEX_ROBOTS = "noindex, follow";

const OG_IMAGE_WIDTH = "1200";
const OG_IMAGE_HEIGHT = "630";

export function canonicalPathFor(routeKey, locale) {
  const paths = ROUTE_PATHS[routeKey];
  if (!paths) return null;
  return paths[locale] ?? paths[SITE.defaultLocale] ?? null;
}

/**
 * @param {object} args
 * @param {string} args.routeKey  key in PAGE_SEO / ROUTE_PATHS
 * @param {"es"|"en"} args.locale
 * @param {string} [args.pathname] actual URL path (used for 404s, which have no route path)
 */
export function buildHead({ routeKey, locale, pathname }) {
  const entry = PAGE_SEO[routeKey] ?? PAGE_SEO.home;
  const seo = getPageSeo(routeKey, locale);
  const noindex = Boolean(entry.noindex);

  const path = canonicalPathFor(routeKey, locale) ?? pathname ?? "/";
  const canonical = absoluteUrl(path);
  const image = absoluteUrl(entry.image ?? SITE.defaultImage);
  const otherLocale = locale === "es" ? "en" : "es";

  const meta = [
    { name: "description", content: seo.description },
    { name: "robots", content: noindex ? NOINDEX_ROBOTS : INDEX_ROBOTS },
    { name: "author", content: `${SITE.founder} (${SITE.founderAlias}) — ${SITE.name}` },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: SITE.name },
    { property: "og:title", content: seo.title },
    { property: "og:description", content: seo.description },
    { property: "og:url", content: canonical },
    { property: "og:image", content: image },
    { property: "og:image:width", content: OG_IMAGE_WIDTH },
    { property: "og:image:height", content: OG_IMAGE_HEIGHT },
    { property: "og:image:alt", content: `${seo.title} — ${SITE.name}` },
    { property: "og:locale", content: SITE.ogLocale[locale] },
    { property: "og:locale:alternate", content: SITE.ogLocale[otherLocale] },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: seo.title },
    { name: "twitter:description", content: seo.description },
    { name: "twitter:image", content: image },
    { name: "twitter:image:alt", content: `${seo.title} — ${SITE.name}` },
  ];

  const links = [{ rel: "canonical", href: canonical }];

  // hreflang only where the two locales really are two URLs.
  if (hasLocalizedUrls(routeKey)) {
    const esHref = absoluteUrl(canonicalPathFor(routeKey, "es"));
    const enHref = absoluteUrl(canonicalPathFor(routeKey, "en"));
    links.push(
      { rel: "alternate", hreflang: "es", href: esHref },
      { rel: "alternate", hreflang: "en", href: enHref },
      { rel: "alternate", hreflang: "x-default", href: esHref },
    );
  }

  return { lang: locale, title: seo.title, description: seo.description, canonical, image, noindex, meta, links };
}

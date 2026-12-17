/* ────────────────────────────────────────────────────────────
   PRERENDER — runs after `vite build`.

   The app is a client-rendered SPA, so without this step every
   URL would ship the same <head>. For each route this writes a
   real HTML document carrying that page's title, description,
   canonical, hreflang, Open Graph tags and JSON-LD, then emits
   404.html, sitemap.xml, robots.txt and llms.txt.

   Two files are written per route — `about.html` and
   `about/index.html` — so a deep link resolves on GitHub Pages
   whichever lookup order it applies, with no redirect hop.
   ──────────────────────────────────────────────────────────── */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { ROUTE_PATHS } from "../src/app/paths.js";
import { buildHead } from "../src/seo/headTags.js";
import { INDEXABLE_ROUTE_KEYS, PAGE_SEO, PRERENDERED_ROUTE_KEYS, SITE, absoluteUrl } from "../src/seo/meta.js";
import { buildJsonLd } from "../src/seo/structuredData.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
// Leading indentation is part of the match so re-running stays idempotent.
const HEAD_MARKER = /[ \t]*<!--seo-head-->[\s\S]*?<!--\/seo-head-->/;
const BUILD_DATE = new Date().toISOString().slice(0, 10);

function escapeAttribute(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeText(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

// `</script` inside JSON-LD would close the tag early.
function escapeJsonLd(data) {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

function renderHead(head, jsonLd) {
  const lines = [
    "<!--seo-head-->",
    `<title>${escapeText(head.title)}</title>`,
    ...head.meta.map(({ name, property, content }) =>
      name
        ? `<meta name="${name}" content="${escapeAttribute(content)}" />`
        : `<meta property="${property}" content="${escapeAttribute(content)}" />`,
    ),
    ...head.links.map((link) =>
      link.hreflang
        ? `<link rel="${link.rel}" hreflang="${link.hreflang}" href="${escapeAttribute(link.href)}" />`
        : `<link rel="${link.rel}" href="${escapeAttribute(link.href)}" />`,
    ),
    `<script type="application/ld+json" data-kora-seo>${escapeJsonLd(jsonLd)}</script>`,
    "<!--/seo-head-->",
  ];

  return lines.map((line) => `    ${line}`).join("\n");
}

function renderDocument(template, { routeKey, locale, pathname }) {
  const head = buildHead({ routeKey, locale, pathname });
  const jsonLd = buildJsonLd({ routeKey, locale, canonical: head.canonical });

  // Replacer functions, not strings: "$$" / "$&" in metadata would otherwise be
  // interpreted as replacement patterns and silently mangle the output.
  return template
    .replace('<html lang="es">', () => `<html lang="${head.lang}">`)
    .replace(HEAD_MARKER, () => renderHead(head, jsonLd));
}

async function writeFileEnsured(relativePath, contents) {
  const target = join(DIST, relativePath);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, contents, "utf8");
  return relativePath;
}

// "/" → index.html · "/proyectos" → proyectos.html + proyectos/index.html
async function writeRouteDocument(pathname, html) {
  if (pathname === "/") {
    await writeFileEnsured("index.html", html);
    return ["index.html"];
  }

  const slug = pathname.replace(/^\//, "").replace(/\/$/, "");
  await writeFileEnsured(`${slug}.html`, html);
  await writeFileEnsured(`${slug}/index.html`, html);
  return [`${slug}.html`, `${slug}/index.html`];
}

function routeTargets() {
  const targets = [];

  for (const routeKey of PRERENDERED_ROUTE_KEYS) {
    const paths = ROUTE_PATHS[routeKey];
    if (!paths) throw new Error(`prerender: no route path for "${routeKey}"`);
    if (!PAGE_SEO[routeKey]) throw new Error(`prerender: no page metadata for "${routeKey}"`);

    const seen = new Set();
    for (const locale of ["es", "en"]) {
      const pathname = paths[locale];
      if (!pathname || pathname.includes(":") || seen.has(pathname)) continue;
      seen.add(pathname);
      targets.push({ routeKey, locale, pathname });
    }
  }

  return targets;
}

function buildSitemap() {
  const urls = INDEXABLE_ROUTE_KEYS.flatMap((routeKey) => {
    const paths = ROUTE_PATHS[routeKey];
    const entry = PAGE_SEO[routeKey];
    const localized = paths.es !== paths.en;

    const alternates = localized
      ? [
          `    <xhtml:link rel="alternate" hreflang="es" href="${absoluteUrl(paths.es)}" />`,
          `    <xhtml:link rel="alternate" hreflang="en" href="${absoluteUrl(paths.en)}" />`,
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${absoluteUrl(paths.es)}" />`,
        ]
      : [];

    const locales = localized ? ["es", "en"] : ["es"];

    return locales.map((locale) =>
      [
        "  <url>",
        `    <loc>${absoluteUrl(paths[locale])}</loc>`,
        ...alternates,
        `    <lastmod>${BUILD_DATE}</lastmod>`,
        `    <changefreq>${entry.changefreq}</changefreq>`,
        `    <priority>${entry.priority}</priority>`,
        "  </url>",
      ].join("\n"),
    );
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");
}

function buildRobots() {
  return [
    "# https://korabysela.dev",
    "User-agent: *",
    "Allow: /",
    "",
    "# The demo sandboxes under /demos/* are intentionally crawlable: they carry",
    "# their own noindex,follow tag, which a Disallow here would hide from crawlers.",
    "",
    `Sitemap: ${SITE.url}/sitemap.xml`,
    "",
  ].join("\n");
}

function buildLlmsTxt() {
  const line = (routeKey, locale) =>
    `- [${PAGE_SEO[routeKey][locale].breadcrumb}](${absoluteUrl(ROUTE_PATHS[routeKey][locale])}): ${PAGE_SEO[routeKey][locale].description}`;

  return [
    `# ${SITE.name}`,
    "",
    `> Custom internal systems, dashboards, backends, automations and business websites for small and mid-sized companies. Run by ${SITE.founder} (alias ${SITE.founderAlias}) from ${SITE.locality}, Colombia, serving clients across LATAM and remotely.`,
    "",
    "The site is bilingual: Spanish pages are the default, English pages live at the English paths listed below.",
    "",
    "## Services",
    "",
    "- Business website or landing page — from $400 USD, delivered in days.",
    "- Automation or single integration — from $500 USD.",
    "- Complete internal system (dashboard + backend + role-based auth) — from $1,500 USD, typically 2–4 weeks.",
    "- Fixed scope and fixed price agreed before work starts; optional monthly support after delivery.",
    "",
    "## Pages (Spanish)",
    "",
    ...INDEXABLE_ROUTE_KEYS.map((routeKey) => line(routeKey, "es")),
    "",
    "## Pages (English)",
    "",
    ...INDEXABLE_ROUTE_KEYS.filter((routeKey) => ROUTE_PATHS[routeKey].es !== ROUTE_PATHS[routeKey].en).map((routeKey) =>
      line(routeKey, "en"),
    ),
    "",
    "## Contact",
    "",
    `- Email: ${SITE.email}`,
    `- WhatsApp: ${SITE.whatsapp}`,
    `- LinkedIn: ${SITE.linkedin}`,
    `- Timezone: ${SITE.timezone} · usual reply time under 24 hours.`,
    "",
    "## Notes",
    "",
    "- The demo pages under /demos are interactive samples running on simulated local data, not production systems or real customer data.",
    "- The console-style status feed on the homepage is illustrative, not live telemetry.",
    "",
  ].join("\n");
}

async function main() {
  const template = await readFile(join(DIST, "index.html"), "utf8");

  if (!HEAD_MARKER.test(template)) {
    throw new Error("prerender: <!--seo-head--> marker missing from dist/index.html");
  }

  const written = [];

  for (const target of routeTargets()) {
    const html = renderDocument(template, target);
    written.push(...(await writeRouteDocument(target.pathname, html)));
  }

  // GitHub Pages serves this for any unmatched path; the SPA then renders the
  // 404 page at the requested URL, and the response keeps its 404 status.
  written.push(
    await writeFileEnsured("404.html", renderDocument(template, { routeKey: "notFound", locale: "es", pathname: "/404" })),
  );

  written.push(await writeFileEnsured("sitemap.xml", buildSitemap()));
  written.push(await writeFileEnsured("robots.txt", buildRobots()));
  written.push(await writeFileEnsured("llms.txt", buildLlmsTxt()));

  console.log(`prerender: wrote ${written.length} files`);
  written.forEach((file) => console.log(`  · ${file}`));
}

await main();

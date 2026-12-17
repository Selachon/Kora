/* ────────────────────────────────────────────────────────────
   SEO — single source of truth for per-page metadata.

   Imported by BOTH the browser bundle (src/components/Seo.jsx)
   and the Node build step (scripts/prerender.mjs), so it must
   stay free of any browser-only API.
   ──────────────────────────────────────────────────────────── */

import { ROUTE_PATHS } from "../app/paths.js";

export const SITE = Object.freeze({
  url: "https://korabysela.dev",
  name: "Kora by Sela",
  shortName: "Kora",
  founder: "Jose",
  founderAlias: "Sela",
  email: "info@korabysela.dev",
  telephone: "+573505550445",
  whatsapp: "https://wa.me/573505550445",
  linkedin: "https://www.linkedin.com/in/josep99/",
  locality: "Bogotá",
  region: "Bogotá D.C.",
  country: "CO",
  timezone: "America/Bogota",
  defaultLocale: "es",
  ogLocale: Object.freeze({ es: "es_CO", en: "en_US" }),
  logo: "/brand/kora-icon-dark.png",
  defaultImage: "/social/og-default.png",
});

// Routes that belong in the sitemap and get their own prerendered document.
// `image` is resolved against SITE.url; `noindex` keeps thin demo sandboxes
// out of the index while still letting crawlers follow their links.
export const PAGE_SEO = Object.freeze({
  home: {
    priority: "1.0",
    changefreq: "monthly",
    image: "/social/og-home.png",
    es: {
      title: "Kora by Sela | Sistemas internos y webs a medida",
      description:
        "Dashboards, backends y automatizaciones a medida para empresas que operan en Excel o papel. Precio cerrado, entrega en 2-4 semanas. Bogotá y remoto en LATAM.",
      breadcrumb: "Inicio",
    },
    en: {
      title: "Kora by Sela | Custom internal systems and websites",
      description:
        "Custom dashboards, backends and automations for companies still running on spreadsheets or paper. Fixed price, delivered in 2-4 weeks. Bogotá and remote across LATAM.",
      breadcrumb: "Home",
    },
  },
  projects: {
    priority: "0.9",
    changefreq: "monthly",
    image: "/social/og-projects.png",
    es: {
      title: "Casos en producción | Kora by Sela",
      description:
        "Sistemas e infraestructura que hoy sostienen la operación diaria de empresas reales: portales de inspección, apps móviles offline-first y automatización contable.",
      breadcrumb: "Casos",
    },
    en: {
      title: "Production case studies | Kora by Sela",
      description:
        "Systems and infrastructure running real companies day to day: inspection portals, offline-first mobile apps and accounting automation. Not mockups, they are in use.",
      breadcrumb: "Cases",
    },
  },
  about: {
    priority: "0.7",
    changefreq: "yearly",
    image: "/social/og-about.png",
    es: {
      title: "Sobre Jose, alias Sela | Kora by Sela",
      description:
        "Quién está detrás de Kora: base en soporte técnico e infraestructura en producción, alcance y precio cerrados antes de empezar, e IA para acelerar sin delegar la responsabilidad.",
      breadcrumb: "Sobre mí",
    },
    en: {
      title: "About Jose, aka Sela | Kora by Sela",
      description:
        "Who is behind Kora: a foundation in technical support and production infrastructure, scope and price fixed before starting, and AI used to accelerate without outsourcing accountability.",
      breadcrumb: "About",
    },
  },
  contact: {
    priority: "0.8",
    changefreq: "yearly",
    image: "/social/og-contact.png",
    es: {
      title: "Contacto y cotización | Kora by Sela",
      description:
        "Cuéntame qué proceso quieres resolver y respondo con alcance, precio y tiempo de entrega, normalmente en menos de 24 horas. WhatsApp, correo o LinkedIn.",
      breadcrumb: "Contacto",
    },
    en: {
      title: "Contact and quotes | Kora by Sela",
      description:
        "Tell me which process you want to solve and I reply with scope, price and delivery time, usually within 24 hours. WhatsApp, email or LinkedIn.",
      breadcrumb: "Contact",
    },
  },
  caseFares: {
    priority: "0.8",
    changefreq: "yearly",
    image: "/social/og-case-fares.png",
    es: {
      title: "Caso FARES: web, portal, app móvil e infraestructura",
      description:
        "Cuatro etapas en una relación de años: sitio web, portal que reemplazó el registro manual de inspecciones, app móvil offline-first para campo y el dominio corporativo con LDAPS.",
      breadcrumb: "Caso FARES",
    },
    en: {
      title: "FARES case study: website, portal, mobile app, infra",
      description:
        "Four stages across a multi-year relationship: website, a portal replacing manual inspection logging, an offline-first field app, and the corporate domain with LDAPS access.",
      breadcrumb: "FARES case",
    },
  },
  caseContaGo: {
    priority: "0.8",
    changefreq: "yearly",
    image: "/social/og-case-contago.png",
    es: {
      title: "Caso ContaGO: portal contable automatizado",
      description:
        "Trabajo en curso con una firma contable: sitio web y portal que automatiza la causación de documentos e integra su software contable vía las APIs de Siigo, Drive y Sheets.",
      breadcrumb: "Caso ContaGO",
    },
    en: {
      title: "ContaGO case study: automated accounting portal",
      description:
        "Ongoing work with an accounting firm: website plus a portal that automates document filing and integrates their accounting software through the Siigo, Drive and Sheets APIs.",
      breadcrumb: "ContaGO case",
    },
  },
  demos: {
    priority: "0.6",
    changefreq: "monthly",
    image: "/social/og-demos.png",
    es: {
      title: "Demos interactivas | Kora by Sela",
      description:
        "Flujos interactivos que muestran el tipo de sistema interno que entrego: dashboard operativo, automatización, autenticación por roles y un CMS de blog. Datos simulados.",
      breadcrumb: "Demos",
    },
    en: {
      title: "Interactive demos | Kora by Sela",
      description:
        "Interactive flows showing the kind of internal system I deliver: operations dashboard, automation, role-based authentication and a blog CMS. Simulated data only.",
      breadcrumb: "Demos",
    },
  },

  // Sandboxes: real pages, but thin mock UIs — followed, not indexed.
  demoDashboard: {
    noindex: true,
    parent: "demos",
    es: { title: "Demo: dashboard operativo | Kora by Sela", description: "Demo interactiva de un panel operativo con KPIs, series temporales y filtros sobre datos simulados.", breadcrumb: "Dashboard" },
    en: { title: "Demo: operations dashboard | Kora by Sela", description: "Interactive demo of an operations dashboard with KPIs, time series and filters over simulated data.", breadcrumb: "Dashboard" },
  },
  demoAutomation: {
    noindex: true,
    parent: "demos",
    es: { title: "Demo: automatización | Kora by Sela", description: "Demo interactiva de un flujo de automatización: disparador, acciones encadenadas y registro de ejecución.", breadcrumb: "Automatización" },
    en: { title: "Demo: automation | Kora by Sela", description: "Interactive demo of an automation flow: trigger, chained actions and an execution log.", breadcrumb: "Automation" },
  },
  demoLogin: {
    noindex: true,
    parent: "demos",
    es: { title: "Demo: acceso por roles | Kora by Sela", description: "Demo interactiva de autenticación con dos perfiles, donde el rol define qué vistas y acciones quedan disponibles.", breadcrumb: "Acceso por roles" },
    en: { title: "Demo: role-based access | Kora by Sela", description: "Interactive authentication demo with two profiles, where the role decides which views and actions are available.", breadcrumb: "Role-based access" },
  },
  demoBlog: {
    noindex: true,
    parent: "demos",
    es: { title: "Demo: CMS de blog | Kora by Sela", description: "Demo interactiva de un CMS: crear, editar, publicar y archivar artículos con estado persistente en el navegador.", breadcrumb: "CMS de blog" },
    en: { title: "Demo: blog CMS | Kora by Sela", description: "Interactive CMS demo: create, edit, publish and archive articles with state persisted in the browser.", breadcrumb: "Blog CMS" },
  },
  demoBlogPost: {
    noindex: true,
    parent: "demos",
    es: { title: "Demo: CMS de blog | Kora by Sela", description: "Demo interactiva de un CMS de blog.", breadcrumb: "CMS de blog" },
    en: { title: "Demo: blog CMS | Kora by Sela", description: "Interactive blog CMS demo.", breadcrumb: "Blog CMS" },
  },

  notFound: {
    noindex: true,
    image: "/social/og-default.png",
    es: {
      title: "Página no encontrada (404) | Kora by Sela",
      description: "Esta dirección no existe en korabysela.dev. Desde aquí puedes volver al inicio, ver los casos en producción o escribirme directamente.",
      breadcrumb: "No encontrada",
    },
    en: {
      title: "Page not found (404) | Kora by Sela",
      description: "This address does not exist on korabysela.dev. From here you can go back home, browse the production case studies or get in touch.",
      breadcrumb: "Not found",
    },
  },
});

// Pages that get a prerendered document, a sitemap entry and an OG image.
export const INDEXABLE_ROUTE_KEYS = Object.freeze([
  "home",
  "projects",
  "about",
  "contact",
  "caseFares",
  "caseContaGo",
  "demos",
]);

export const PRERENDERED_ROUTE_KEYS = Object.freeze([
  ...INDEXABLE_ROUTE_KEYS,
  "demoDashboard",
  "demoAutomation",
  "demoLogin",
  "demoBlog",
]);

export function absoluteUrl(pathOrUrl) {
  if (/^https?:\/\//.test(pathOrUrl)) return pathOrUrl;
  if (pathOrUrl === "/") return `${SITE.url}/`;
  return `${SITE.url}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

export function getPageSeo(routeKey, locale) {
  const entry = PAGE_SEO[routeKey] ?? PAGE_SEO.home;
  return entry[locale] ?? entry[SITE.defaultLocale];
}

// A route is single-URL when both locales share the same path (/, /demos):
// there is no alternate to point at, so we skip hreflang for it.
export function hasLocalizedUrls(routeKey) {
  const paths = ROUTE_PATHS[routeKey];
  return Boolean(paths) && paths.es !== paths.en;
}

// Breadcrumb trail (root → current) as [{ name, path }]. Home returns [] so
// the homepage renders no crumbs and emits no BreadcrumbList.
export function getBreadcrumbTrail(routeKey, locale) {
  if (routeKey === "home") return [];

  const trail = [{ name: getPageSeo("home", locale).breadcrumb, path: ROUTE_PATHS.home[locale] ?? "/" }];
  const parentKey = PAGE_SEO[routeKey]?.parent;

  if (parentKey) {
    const parentPaths = ROUTE_PATHS[parentKey];
    trail.push({
      name: getPageSeo(parentKey, locale).breadcrumb,
      path: parentPaths?.[locale] ?? parentPaths?.es ?? "/",
    });
  }

  const paths = ROUTE_PATHS[routeKey];
  trail.push({
    name: getPageSeo(routeKey, locale).breadcrumb,
    path: paths?.[locale] ?? paths?.es ?? null,
  });

  return trail;
}

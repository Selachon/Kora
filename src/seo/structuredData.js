/* ────────────────────────────────────────────────────────────
   STRUCTURED DATA — schema.org graphs shared by the prerender
   step and the client-side head sync. Every value here must be
   verifiable on the page itself; nothing is invented.
   ──────────────────────────────────────────────────────────── */

import { SITE, absoluteUrl, getBreadcrumbTrail, getPageSeo } from "./meta.js";

const BUSINESS_ID = `${SITE.url}/#business`;
const WEBSITE_ID = `${SITE.url}/#website`;
const PERSON_ID = `${SITE.url}/#jose`;

export function personNode() {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: SITE.founder,
    alternateName: SITE.founderAlias,
    url: absoluteUrl("/sobre-mi"),
    jobTitle: "Software developer and systems operator",
    email: `mailto:${SITE.email}`,
    sameAs: [SITE.linkedin],
    worksFor: { "@id": BUSINESS_ID },
    knowsLanguage: ["es", "en"],
  };
}

// LocalBusiness (ProfessionalService) — the local-business schema.
export function businessNode() {
  return {
    "@type": "ProfessionalService",
    "@id": BUSINESS_ID,
    name: SITE.name,
    alternateName: SITE.shortName,
    url: `${SITE.url}/`,
    description:
      "Custom internal systems, dashboards, backends, automations and business websites, built for small and mid-sized companies in Colombia and across LATAM.",
    logo: absoluteUrl(SITE.logo),
    image: absoluteUrl(SITE.defaultImage),
    email: `mailto:${SITE.email}`,
    telephone: SITE.telephone,
    founder: { "@id": PERSON_ID },
    address: {
      "@type": "PostalAddress",
      addressLocality: SITE.locality,
      addressRegion: SITE.region,
      addressCountry: SITE.country,
    },
    areaServed: [
      { "@type": "Country", name: "Colombia" },
      { "@type": "Place", name: "Latin America" },
    ],
    availableLanguage: ["es", "en"],
    priceRange: "$$",
    currenciesAccepted: "USD",
    sameAs: [SITE.linkedin],
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "sales",
        telephone: SITE.telephone,
        email: `mailto:${SITE.email}`,
        availableLanguage: ["Spanish", "English"],
        areaServed: ["CO", "Latin America"],
      },
    ],
    makesOffer: [
      {
        "@type": "Offer",
        name: "Business website",
        description:
          "A clear, fast informational site or landing page with custom design, built to present a business, its services and how to get in touch.",
        priceSpecification: { "@type": "PriceSpecification", minPrice: 400, priceCurrency: "USD" },
      },
      {
        "@type": "Offer",
        name: "Automation or integration",
        description: "A targeted automation or integration between the systems a team already uses.",
        priceSpecification: { "@type": "PriceSpecification", minPrice: 500, priceCurrency: "USD" },
      },
      {
        "@type": "Offer",
        name: "Internal system",
        description:
          "A complete internal system: dashboard, backend and role-based authentication, built around an existing process.",
        priceSpecification: { "@type": "PriceSpecification", minPrice: 1500, priceCurrency: "USD" },
      },
    ],
  };
}

export function websiteNode() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${SITE.url}/`,
    name: SITE.name,
    inLanguage: ["es", "en"],
    publisher: { "@id": BUSINESS_ID },
  };
}

function breadcrumbNode(routeKey, locale) {
  const trail = getBreadcrumbTrail(routeKey, locale);
  if (trail.length < 2) return null;

  return {
    "@type": "BreadcrumbList",
    "@id": `${absoluteUrl(trail[trail.length - 1].path ?? "/")}#breadcrumb`,
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      ...(crumb.path ? { item: absoluteUrl(crumb.path) } : {}),
    })),
  };
}

const PAGE_TYPE_BY_ROUTE = {
  about: "AboutPage",
  contact: "ContactPage",
  projects: "CollectionPage",
  demos: "CollectionPage",
};

function webPageNode(routeKey, locale, canonical) {
  const seo = getPageSeo(routeKey, locale);
  const breadcrumb = breadcrumbNode(routeKey, locale);

  return {
    "@type": PAGE_TYPE_BY_ROUTE[routeKey] ?? "WebPage",
    "@id": `${canonical}#webpage`,
    url: canonical,
    name: seo.title,
    description: seo.description,
    inLanguage: locale,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": BUSINESS_ID },
    ...(breadcrumb ? { breadcrumb: { "@id": breadcrumb["@id"] } } : {}),
  };
}

// Case pages describe delivered work; a CreativeWork node states that plainly.
const CASE_WORK = {
  caseFares: {
    name: "FARES — website, inspection portal, field app and infrastructure",
    keywords: "React, Node.js, React Native, offline-first, Windows Server, Active Directory, LDAPS",
  },
  caseContaGo: {
    name: "ContaGO — accounting tools portal",
    keywords: "Express, TypeScript, React, Google Drive API, Google Sheets API, Siigo API",
  },
};

function caseWorkNode(routeKey, locale, canonical) {
  const work = CASE_WORK[routeKey];
  if (!work) return null;

  return {
    "@type": "CreativeWork",
    "@id": `${canonical}#work`,
    name: work.name,
    description: getPageSeo(routeKey, locale).description,
    keywords: work.keywords,
    inLanguage: locale,
    creator: { "@id": BUSINESS_ID },
    mainEntityOfPage: { "@id": `${canonical}#webpage` },
  };
}

// One @graph per page keeps node identity stable across the whole site.
export function buildJsonLd({ routeKey, locale, canonical }) {
  const graph = [businessNode(), websiteNode(), webPageNode(routeKey, locale, canonical)];

  const breadcrumb = breadcrumbNode(routeKey, locale);
  if (breadcrumb) graph.push(breadcrumb);

  if (routeKey === "about" || routeKey === "contact") graph.push(personNode());

  const work = caseWorkNode(routeKey, locale, canonical);
  if (work) graph.push(work);

  return { "@context": "https://schema.org", "@graph": graph };
}

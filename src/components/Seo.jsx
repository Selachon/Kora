import { useEffect } from "react";

const MANAGED = "data-kora-seo";

function upsertMeta({ name, property, content }) {
  const selector = name ? `meta[name="${name}"]` : `meta[property="${property}"]`;
  let el = document.head.querySelector(selector);

  if (!el) {
    el = document.createElement("meta");
    if (name) el.setAttribute("name", name);
    else el.setAttribute("property", property);
    el.setAttribute(MANAGED, "");
    document.head.appendChild(el);
  }

  el.setAttribute("content", content);
}

function applyLinks(links) {
  // Alternates are rebuilt wholesale: their count changes between routes.
  document.head.querySelectorAll("link[rel='alternate'][hreflang]").forEach((el) => el.remove());

  links.forEach((link) => {
    if (link.rel === "canonical") {
      let el = document.head.querySelector("link[rel='canonical']");
      if (!el) {
        el = document.createElement("link");
        el.setAttribute("rel", "canonical");
        el.setAttribute(MANAGED, "");
        document.head.appendChild(el);
      }
      el.setAttribute("href", link.href);
      return;
    }

    const el = document.createElement("link");
    el.setAttribute("rel", link.rel);
    el.setAttribute("hreflang", link.hreflang);
    el.setAttribute("href", link.href);
    el.setAttribute(MANAGED, "");
    document.head.appendChild(el);
  });
}

function applyJsonLd(data) {
  let el = document.head.querySelector(`script[type="application/ld+json"][${MANAGED}]`);

  if (!el) {
    el = document.createElement("script");
    el.setAttribute("type", "application/ld+json");
    el.setAttribute(MANAGED, "");
    document.head.appendChild(el);
  }

  el.textContent = JSON.stringify(data);
}

/* Keeps the document head in sync during client-side navigation.
   The first paint of every route already ships these tags statically from
   scripts/prerender.mjs; this only takes over once the router moves. */
export default function Seo({ routeKey, locale, pathname }) {
  useEffect(() => {
    let cancelled = false;

    // The metadata builders are pulled in after paint: the document already
    // carries this route's head from the prerender step, so they are only
    // needed to follow later navigation and language switches.
    Promise.all([import("../seo/headTags.js"), import("../seo/structuredData.js")])
      .then(([{ buildHead }, { buildJsonLd }]) => {
        if (cancelled) return;

        const head = buildHead({ routeKey, locale, pathname });

        document.title = head.title;
        head.meta.forEach(upsertMeta);
        applyLinks(head.links);
        applyJsonLd(buildJsonLd({ routeKey, locale, canonical: head.canonical }));
      })
      .catch(() => {
        // A failed chunk load must not take the page down; the prerendered
        // head stays in place.
      });

    return () => {
      cancelled = true;
    };
  }, [routeKey, locale, pathname]);

  return null;
}

# Kora by Sela - Portfolio + Interactive Demo Lab

This repository is the source code for my public portfolio website (`Kora by Sela`).
It is both:

- a bilingual portfolio (ES/EN) with real case studies, and
- an interactive demo lab where clients can try product-like flows.

The goal is to show not only visual design, but also execution quality: architecture, UX decisions, maintainability, and shipping discipline.

## What Is Included

- Main pages: Home, Projects, About, Contact.
- Case studies:
  - FARES (website, portal, mobile app, infrastructure)
  - ContaGO (website + internal accounting tools portal)
- Interactive demos:
  - Blog CMS demo (local CRUD flow)
  - Role-based auth demo (Admin/User interaction)
  - Operations automation demo

## Tech Stack

- React 19
- React Router 7
- Vite 7
- ESLint 9

No backend is required to run this project locally, and the site ships no
runtime dependencies beyond React and the router.

## Local Development

### Requirements

- Node.js 20+ (recommended)
- npm 10+

### Run Locally

```bash
npm ci
npm run dev
```

App runs on Vite default local server (`http://localhost:5173`).

### Build and Validate

```bash
npm run lint         # ESLint
npm run build        # vite build + scripts/prerender.mjs
npm run check:links  # asserts the contents of dist/ (see below)
npm run preview
```

Brand assets (favicons and social share images) are generated from
`public/brand/kora-icon-dark.png` and committed, so a normal build never needs
Python:

```bash
npm run build:assets   # python3 scripts/generate-brand-assets.py
```

## Demo Credentials (Role Flow)

Defined in `src/pages/demos/DemoLogin.jsx` and shown on the demos hub
(`CONTENT.demoCreds` in `src/content/site.js`):

- Admin
  - Email: `admin@korabysela.dev`
  - Password: `kora-admin-2026`
- User
  - Email: `user@korabysela.dev`
  - Password: `kora-user-2026`

These credentials are intentionally demo-only and used for portfolio simulation.

## Project Structure

```txt
src/
  App.jsx
  app/            route paths, locale/theme preferences, safe storage wrappers
    hooks/
    routes/       AppRoutes.jsx — the single route table
  components/
    Seo.jsx       keeps the document head in sync during client navigation
    background/ case/ demo/ ui/
  content/
    site.js       all UI copy (ES/EN) + project list
    cases.js      long-form case-study copy, loaded with the case pages
  pages/
    demos/
  seo/
    meta.js            site constants + per-page titles/descriptions
    headTags.js        builds one page's head (used by build and runtime)
    structuredData.js  schema.org graph builders
  styles/
scripts/
  prerender.mjs           per-route HTML, 404.html, sitemap, robots, llms.txt
  check-build.mjs         verifies dist/ before it is published
  generate-brand-assets.py  favicons + Open Graph images
```

## SEO and Metadata

The app is client-rendered, so `scripts/prerender.mjs` runs after `vite build`
and writes a real HTML document per route. Each one carries that page's title,
meta description, canonical URL, hreflang alternates, Open Graph/Twitter tags
and a schema.org `@graph` (ProfessionalService + WebSite + WebPage +
BreadcrumbList, plus Person or CreativeWork where they apply). The same
builders in `src/seo/` drive `src/components/Seo.jsx`, which updates the head
during client-side navigation, so the two can never disagree.

The step also emits `sitemap.xml`, `robots.txt`, `llms.txt` and the custom
`404.html`. Every route is written twice — `about.html` and `about/index.html`
— so a deep link resolves without a redirect whichever lookup order the host
applies. `npm run check:links` then asserts the result: no broken local
references, no source maps, one title/description/canonical/JSON-LD block per
document, unique titles and descriptions, and a sitemap that matches the files
on disk.

Adding a page means adding it to `ROUTE_PATHS` (`src/app/paths.js`), `PAGE_SEO`
and the route-key lists in `src/seo/meta.js`, and the route table in
`AppRoutes.jsx`. The build fails if metadata is missing.

## Design System

The 2026-08 overhaul replaced the serif display with a grotesque and rebuilt the
home page around real product captures. The rules the code assumes:

- **One display face.** `--f-display` is Space Grotesk. Emphasis inside a
  headline is colour and weight in the same family, never a second family and
  never a synthesised italic (Space Grotesk ships none).
- **One shape system.** Every surface is square: border-radius 0. Do not
  introduce rounded cards or pill buttons piecemeal.
- **Two accent tokens.** `--accent` fills and borders; `--accent-text` is the
  darker tint used wherever the accent carries small text, because the light
  theme's pink fails WCAG AA below 18px. Palette switching in
  `src/app/hooks/useTweaks.js` sets both, plus `--accent-ink` (text on a filled
  button), which differs per palette so each combination clears 4.5:1.
- **Real images only.** The captures in `src/assets/shots/` are screenshots of
  the demos in this repo, regenerated with a headless browser. No mock product
  UI built from `<div>`s.
- **Motion without a library.** Scroll reveals use CSS `animation-timeline:
  view()` behind `@supports` and `prefers-reduced-motion`. The reveal animates
  from 0.55 opacity, never 0, so content that was never scrolled to still
  exists for print, in-page search and screenshots.
- **Eyebrows are rationed** to roughly one per three sections, and never carry
  section numbers.

To roll the overhaul back: `bash scripts/revert-overhaul.sh`.

## Architecture Notes

- Routing is centralized in `src/app/routes/AppRoutes.jsx` using localized path helpers from `src/app/paths.js`.
- Theme and locale persistence are managed with safe storage wrappers (`src/app/storage.js`) to avoid browser storage edge-case crashes.
- Every route below the landing page is lazy-loaded, and React/React Router are split into a long-lived `vendor` chunk so content changes do not invalidate them.
- Production source maps are disabled explicitly in `vite.config.js`.
- Demo data persistence is local-only (`localStorage`) and scoped for simulation purposes.

## Security and Privacy

This repository is prepared to be public:

- No `.env` secrets are required or committed.
- No production credentials/tokens are present.
- A restrictive CSP is declared in `index.html`. `frame-ancestors` is deliberately omitted: browsers ignore it in a `<meta>` tag (and log an error), and GitHub Pages cannot set response headers, so framing is blocked by the frame-buster in `src/main.jsx`.
- GitHub Actions in deploy workflow are pinned to immutable SHAs.
- External links that open new tabs use safe `rel` attributes.

Additional verification used during maintenance:

```bash
npm audit --omit=dev
```

## Deploy

This project is configured for GitHub Pages deploy via:

- `.github/workflows/deploy-pages.yml`

The workflow lints, builds (Vite + prerender), verifies `dist/` with
`npm run check:links`, and publishes. The custom domain comes from
`public/CNAME` (`korabysela.dev`); `404.html` is a real 404 page that also boots
the SPA, so unknown URLs return a 404 status and still render in-app.

## Why This Repo Matters

For clients and collaborators, this codebase demonstrates:

- production-oriented frontend architecture,
- bilingual UX handling,
- realistic interactive demos for business workflows,
- attention to performance, maintainability, and delivery quality.

/* ────────────────────────────────────────────────────────────
   BUILD CHECK — asserts the published output is actually sound.

   Run after `npm run build` (or via `npm run check:links`). It
   walks dist/ and verifies: every referenced local file exists,
   every page has exactly one title / description / canonical /
   H1-bearing route entry point, titles and descriptions are
   unique, JSON-LD parses, the sitemap matches what was built,
   and no source maps or scaffolding leftovers shipped.
   ──────────────────────────────────────────────────────────── */

import { readFile, readdir } from "node:fs/promises";
import { existsSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { ROUTE_PATHS } from "../src/app/paths.js";
import { INDEXABLE_ROUTE_KEYS, SITE, absoluteUrl } from "../src/seo/meta.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");

const failures = [];
const notes = [];

function check(condition, message) {
  if (!condition) failures.push(message);
}

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else files.push(full);
  }

  return files;
}

// Mirrors how a static host resolves a URL path: exact file, then `.html`,
// then a directory index.
function resolveLocalUrl(urlPath) {
  const clean = urlPath.split("#")[0].split("?")[0];
  const base = join(DIST, decodeURIComponent(clean));

  for (const candidate of [base, `${base}.html`, join(base, "index.html")]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }

  return null;
}

function collectReferences(html) {
  const refs = new Set();
  const attribute = /(?:src|href)="([^"]+)"/g;

  let match;
  while ((match = attribute.exec(html))) refs.add(match[1]);

  return [...refs];
}

function collectCssReferences(css) {
  const refs = new Set();
  const url = /url\(\s*["']?([^"')]+)["']?\s*\)/g;

  let match;
  while ((match = url.exec(css))) refs.add(match[1]);

  return [...refs];
}

function isLocal(ref) {
  return ref.startsWith("/") && !ref.startsWith("//");
}

function single(html, pattern, label, file) {
  const matches = [...html.matchAll(pattern)];
  check(matches.length === 1, `${file}: expected exactly one ${label}, found ${matches.length}`);
  return matches[0]?.[1] ?? null;
}

async function main() {
  check(existsSync(DIST), "dist/ is missing — run npm run build first");
  if (failures.length) return;

  const files = await walk(DIST);
  const htmlFiles = files.filter((file) => file.endsWith(".html"));
  const cssFiles = files.filter((file) => file.endsWith(".css"));

  check(files.every((file) => !file.endsWith(".map")), "source maps found in dist/");
  check(!existsSync(join(DIST, "vite.svg")), "scaffolding leftover: dist/vite.svg");

  const required = ["sitemap.xml", "robots.txt", "llms.txt", "404.html", "CNAME", "favicon.ico", "site.webmanifest"];
  for (const name of required) check(existsSync(join(DIST, name)), `missing required file: ${name}`);

  // The rest of the checks read those files, so stop here if any is absent.
  if (failures.length) return;

  check(
    (await readFile(join(DIST, "CNAME"), "utf8")).trim() === SITE.url.replace("https://", ""),
    `CNAME does not match SITE.url (${SITE.url})`,
  );

  const titles = new Map();
  const descriptions = new Map();

  for (const file of htmlFiles) {
    const rel = relative(DIST, file);
    const html = await readFile(file, "utf8");

    const title = single(html, /<title>([^<]*)<\/title>/g, "<title>", rel);
    const description = single(html, /<meta name="description" content="([^"]*)"/g, "meta description", rel);
    single(html, /<link rel="canonical" href="([^"]*)"/g, "canonical link", rel);

    check(Boolean(title) && !/vite|react app/i.test(title), `${rel}: title looks like scaffolding ("${title}")`);
    check(Boolean(description) && description.length >= 80, `${rel}: description too short`);
    check(description.length <= 200, `${rel}: description over 200 chars (${description?.length})`);

    const jsonLd = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
    check(jsonLd.length === 1, `${rel}: expected exactly one JSON-LD block, found ${jsonLd.length}`);

    if (jsonLd.length === 1) {
      try {
        const parsed = JSON.parse(jsonLd[0][1]);
        const types = (parsed["@graph"] ?? []).map((node) => node["@type"]);
        check(types.includes("ProfessionalService"), `${rel}: JSON-LD missing local-business node`);
      } catch (error) {
        failures.push(`${rel}: JSON-LD does not parse (${error.message})`);
      }
    }

    // Duplicate titles/descriptions are only expected between the two files
    // written for the same route (about.html and about/index.html).
    const key = rel.replace(/\/index\.html$/, ".html");
    if (titles.has(title) && titles.get(title) !== key) {
      failures.push(`duplicate <title> across routes: "${title}" (${titles.get(title)} and ${key})`);
    }
    titles.set(title, key);

    if (descriptions.has(description) && descriptions.get(description) !== key) {
      failures.push(`duplicate meta description across routes: ${descriptions.get(description)} and ${key}`);
    }
    descriptions.set(description, key);

    for (const ref of collectReferences(html)) {
      if (!isLocal(ref)) continue;
      check(Boolean(resolveLocalUrl(ref)), `${rel}: broken local reference ${ref}`);
    }
  }

  for (const file of cssFiles) {
    const css = await readFile(file, "utf8");
    for (const ref of collectCssReferences(css)) {
      if (!isLocal(ref) || ref.startsWith("data:")) continue;
      check(Boolean(resolveLocalUrl(ref)), `${relative(DIST, file)}: broken local reference ${ref}`);
    }
  }

  // Sitemap must list every indexable URL, and only URLs that exist.
  const sitemap = await readFile(join(DIST, "sitemap.xml"), "utf8");
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);

  const expected = INDEXABLE_ROUTE_KEYS.flatMap((routeKey) => {
    const paths = ROUTE_PATHS[routeKey];
    return paths.es === paths.en ? [absoluteUrl(paths.es)] : [absoluteUrl(paths.es), absoluteUrl(paths.en)];
  });

  for (const url of expected) check(locs.includes(url), `sitemap missing ${url}`);
  for (const loc of locs) {
    check(loc.startsWith(SITE.url), `sitemap URL outside site: ${loc}`);
    const path = loc.slice(SITE.url.length) || "/";
    check(Boolean(resolveLocalUrl(path === "/" ? "/index.html" : path)), `sitemap URL has no file: ${loc}`);
  }

  const robots = await readFile(join(DIST, "robots.txt"), "utf8");
  check(robots.includes(`Sitemap: ${SITE.url}/sitemap.xml`), "robots.txt does not point at the sitemap");

  notes.push(`${htmlFiles.length} HTML documents checked · ${titles.size} unique titles · ${descriptions.size} unique descriptions`);
  notes.push(`${locs.length} sitemap URLs, all resolving to files in dist/`);
}

await main();

notes.forEach((note) => console.log(`  · ${note}`));

if (failures.length) {
  console.error(`\ncheck-build: ${failures.length} problem(s)\n`);
  failures.forEach((failure) => console.error(`  ✗ ${failure}`));
  process.exit(1);
}

console.log("\ncheck-build: all checks passed");

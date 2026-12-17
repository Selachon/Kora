/* ────────────────────────────────────────────────────────────
   SERVE-DIST — preview the built site the way GitHub Pages will.

   `vite preview` falls back to index.html for every unknown path,
   which hides broken deep links and never returns a 404. This
   server mirrors Pages instead: exact file, then `<path>.html`,
   then `<path>/index.html`, and finally 404.html with a real 404
   status.

     node scripts/serve-dist.mjs [--port 4173] [--host 127.0.0.1]
   ──────────────────────────────────────────────────────────── */

import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i !== -1 && args[i + 1] ? args[i + 1] : fallback;
};

const PORT = Number(flag("port", 4173));
const HOST = flag("host", "127.0.0.1");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

// Resolve a URL path the way a static host does, refusing to escape dist/.
function resolveFile(urlPath) {
  const clean = normalize(decodeURIComponent(urlPath.split("?")[0].split("#")[0]));
  const base = join(DIST, clean);
  if (!base.startsWith(DIST)) return null;

  for (const candidate of [base, `${base}.html`, join(base, "index.html")]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
}

if (!existsSync(join(DIST, "index.html"))) {
  console.error("dist/ no está construido. Ejecuta: npm run build");
  process.exit(1);
}

const server = createServer((req, res) => {
  const file = resolveFile(req.url ?? "/");
  const status = file ? 200 : 404;
  const target = file ?? join(DIST, "404.html");
  const body = readFileSync(target);

  res.writeHead(status, {
    "content-type": TYPES[extname(target)] ?? "application/octet-stream",
    "cache-control": "no-store",
    "content-length": body.length,
  });
  res.end(req.method === "HEAD" ? undefined : body);
  console.log(`${status} ${req.method} ${req.url}`);
});

server.listen(PORT, HOST, () => {
  console.log(`Sirviendo dist/ como GitHub Pages en http://${HOST}:${PORT}`);
});

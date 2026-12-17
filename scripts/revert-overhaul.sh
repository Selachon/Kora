#!/usr/bin/env bash
# Restores the site to the state captured before the 2026-08 visual overhaul.
#
#   bash scripts/revert-overhaul.sh          # asks for confirmation
#   bash scripts/revert-overhaul.sh --force  # no prompt
#
# The source trees are replaced wholesale rather than extracted over, so files
# added by the overhaul (demo captures, DemoShowcase, the light logo) are
# removed instead of being left behind as orphans.
set -euo pipefail

BACKUP="/home/dev/kora-preoverhaul-20260831-0659.tar.gz"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
RESTORE=(src public index.html vite.config.js package.json eslint.config.js README.md .github)

[ -f "$BACKUP" ] || { echo "No encuentro el respaldo: $BACKUP" >&2; exit 1; }

if [ "${1:-}" != "--force" ]; then
  echo "Esto reemplaza ${RESTORE[*]} en $ROOT con el estado previo al overhaul."
  read -r -p "Continuar? [s/N] " answer
  [ "$answer" = "s" ] || { echo "Cancelado."; exit 0; }
fi

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
tar -xzf "$BACKUP" -C "$TMP"

cd "$ROOT"
for path in "${RESTORE[@]}"; do
  rm -rf "${ROOT:?}/$path"
  if [ -e "$TMP/$path" ]; then
    cp -a "$TMP/$path" "$ROOT/$path"
  fi
done

echo "Revertido. Ahora ejecuta:  npm ci && npm run build && npm run check:links"

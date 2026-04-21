#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

# Common Node installers / version managers (PATH is often minimal in IDE tasks)
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
if [[ -s "$NVM_DIR/nvm.sh" ]]; then
  # shellcheck source=/dev/null
  . "$NVM_DIR/nvm.sh"
  if [[ -f "$ROOT/.nvmrc" ]]; then
    nvm install 2>/dev/null || true
    nvm use 2>/dev/null || true
  fi
fi

if command -v fnm >/dev/null 2>&1; then
  eval "$(fnm env 2>/dev/null)" || true
  if [[ -f "$ROOT/.nvmrc" ]]; then
    fnm use 2>/dev/null || true
  fi
fi

if [[ -s "$HOME/.volta/load.sh" ]]; then
  # shellcheck source=/dev/null
  . "$HOME/.volta/load.sh"
fi

if ! command -v npm >/dev/null 2>&1; then
  cat <<'EOF' >&2

  npm was not found, so the preview server cannot start.

  Fix (pick one):
    • Install Node.js LTS: https://nodejs.org — then quit and reopen Cursor.
    • If you use nvm: install it, run "nvm install" in this folder, then try again.
    • If you use Docker: Command Palette → "Dev Containers: Reopen in Container",
      then run this task again.

EOF
  exit 127
fi

if [[ ! -d node_modules ]]; then
  npm install --no-fund --no-audit
fi

exec npm run dev

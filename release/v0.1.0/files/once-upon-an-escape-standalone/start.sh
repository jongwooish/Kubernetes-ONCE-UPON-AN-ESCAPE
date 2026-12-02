#!/usr/bin/env bash
# ONCE UPON AN ESCAPE v0.1.0 - standalone (Linux / macOS)
set -e
cd "$(dirname "$0")"
PY=$(command -v python3 || command -v python || true)
[ -z "$PY" ] && { echo "Python 3.10+ is required: https://www.python.org/downloads/"; exit 1; }
if [ ! -f web/assets/index.json ]; then
  echo "Downloading CC0 3D assets from Poly Haven - first run only, a few minutes..."
  "$PY" scripts/fetch_assets.py || true
fi
export ESCAPE_SESSION_PODS=0 ESCAPE_LISTEN_PORT=${PORT:-8080}
( sleep 1.5; (xdg-open "http://localhost:${ESCAPE_LISTEN_PORT}/" || open "http://localhost:${ESCAPE_LISTEN_PORT}/") >/dev/null 2>&1 ) &
exec "$PY" -m server.main

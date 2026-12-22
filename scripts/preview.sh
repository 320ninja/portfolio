#!/usr/bin/env bash
# Serve the site locally at http://localhost:8080 (Ctrl+C to stop).
cd "$(git rev-parse --show-toplevel)"
port="${1:-8080}"
echo "Open http://localhost:$port"
( sleep 1; command -v open >/dev/null && open "http://localhost:$port" ) &
python3 -m http.server "$port"

#!/usr/bin/env bash
# Start a new Codex task: backup first, then a fresh branch codex/<name> from hostinger-deploy.
# Usage: scripts/start-task.sh fix-footer-spacing
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
name="${1:?give a short task name, e.g. fix-footer-spacing}"
if [ -n "$(git status --porcelain)" ]; then
  echo "You have uncommitted changes. Commit them or run scripts/backup.sh first."; exit 1
fi
scripts/backup.sh "before-$name"
git fetch origin hostinger-deploy || echo "(offline: using local hostinger-deploy)"
git checkout hostinger-deploy
git merge --ff-only origin/hostinger-deploy 2>/dev/null || true
git checkout -b "codex/$name"
echo "Ready on branch codex/$name. Now run: codex"

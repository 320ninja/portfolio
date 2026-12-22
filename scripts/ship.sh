#!/usr/bin/env bash
# Publish a finished codex/<task> branch: check, backup, bump cache version,
# merge into hostinger-deploy and push. Then upload changed files to Hostinger.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
branch="$(git rev-parse --abbrev-ref HEAD)"
case "$branch" in codex/*) ;; *) echo "Run this from a codex/<task> branch (you are on $branch)"; exit 1;; esac
[ -n "$(git status --porcelain)" ] && { echo "Commit your changes first."; exit 1; }
scripts/check.sh
scripts/backup.sh "before-ship-${branch#codex/}"
base="$(git merge-base HEAD hostinger-deploy)"
scripts/bump-version.sh && git commit -qam "Bump cache version" || true
git checkout hostinger-deploy
git merge --no-ff "$branch" -m "Ship $branch"
echo; echo "Files to upload to Hostinger public_html:"
git diff --name-only "$base" HEAD -- . ':!AGENTS.md' ':!README.md' ':!scripts' ':!.codex' ':!.gitignore' | tee "$(dirname "$PWD")/ninja-portfolio-backups/last-ship-files.txt"
git push origin hostinger-deploy || echo "Push failed: run 'git push origin hostinger-deploy' once you are online."

#!/usr/bin/env bash
# Backup the portfolio in three places:
#  1. Zip of the working folder (uncommitted changes included) in ../ninja-portfolio-backups/
#  2. A git tag backup/<date-time> on the current commit
#  3. Pushes that tag and the current branch to GitHub (skipped if offline)
# Keeps the newest 20 zips.  Usage: scripts/backup.sh [label]
set -uo pipefail
root="$(git rev-parse --show-toplevel)"; cd "$root"
label="${1:-manual}"; stamp="$(date +%Y-%m-%d_%H%M%S)"
dest="$(dirname "$root")/ninja-portfolio-backups"; mkdir -p "$dest"
zipf="$dest/ninja-portfolio_${stamp}_${label}.zip"
zip -qr "$zipf" . -x '.git/*' '*.DS_Store' && echo "Zip:  $zipf ($(du -h "$zipf" | cut -f1))"
git bundle create "$dest/ninja-portfolio_${stamp}.gitbundle" --all >/dev/null 2>&1 && echo "Git history: $dest/ninja-portfolio_${stamp}.gitbundle"
tag="backup/${stamp}"
git tag -f "$tag" >/dev/null && echo "Tag:  $tag"
branch="$(git rev-parse --abbrev-ref HEAD)"
if git push -q origin "$tag" "$branch" 2>/dev/null; then echo "Pushed $branch and $tag to GitHub"; else echo "(GitHub push skipped: offline or no login)"; fi
ls -1t "$dest"/*.zip 2>/dev/null | tail -n +21 | while read -r old; do rm -f "$old"; done
ls -1t "$dest"/*.gitbundle 2>/dev/null | tail -n +6 | while read -r old; do rm -f "$old"; done

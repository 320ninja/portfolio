#!/usr/bin/env bash
# Quick sanity checks for the static site. Exit code 1 if something is wrong.
cd "$(git rev-parse --show-toplevel)"
fail=0
# 1. Name style
if grep -rIn --include='*.html' --include='*.js' --include='*.css' 'nin ja' . --exclude-dir=.git; then
  echo "FAIL: write 'ninja' as one word"; fail=1; fi
# 2. Local files referenced from index.html and demos exist
server_only='media/video/(np|cn)-|media/img/poster-(np|cn)-'
for f in index.html demos/*/index.html; do
  dir=$(dirname "$f")
  grep -oE '(src|href|poster)="[^"#:]+"' "$f" | sed -E 's/^[a-z]+="//; s/"$//; s/\?.*//' | sort -u | while read -r ref; do
    [ -z "$ref" ] && continue
    case "$ref" in /*|mailto*|tel*|data*|http*|*'${'*) continue;; esac
    path="$dir/$ref"
    if [ ! -e "$path" ] && ! echo "$ref" | grep -qE "$server_only"; then echo "MISSING in $f: $ref"; fi
  done
done | tee /tmp/ninja-missing.txt
[ -s /tmp/ninja-missing.txt ] && fail=1
# 3. One cache version across index.html
vers=$(grep -oE '\?v=[A-Za-z0-9]+' index.html | sort -u | grep -v '^$' || true)
n=$(echo "$vers" | grep -c . || true)
echo "Cache versions in index.html: $(echo $vers)"
[ "$n" -gt 1 ] && echo "NOTE: more than one ?v= value (fine if intentional; scripts/bump-version.sh unifies them)"
[ $fail -eq 0 ] && echo "check.sh: OK" || echo "check.sh: problems found"
exit $fail

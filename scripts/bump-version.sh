#!/usr/bin/env bash
# Replace every ?v=<anything> in index.html with a new version (default: date+time, e.g. d1222a1530).
cd "$(git rev-parse --show-toplevel)"
new="${1:-d$(date +%m%d%H%M)}"
perl -pi -e "s/\?v=[A-Za-z0-9]+/?v=$new/g" index.html
echo "Cache version is now ?v=$new"

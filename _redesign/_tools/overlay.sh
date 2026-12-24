#!/bin/bash
# overlay.sh <concept> <folder>: put a concept's files over a copy of the site
set -e
here=$(cd "$(dirname "$0")/.." && pwd); name=$1; to=$2
[ -d "$here/$name" ] && [ -d "$to" ] || { echo "usage: overlay.sh <concept> <folder>"; exit 1; }
rm -f "$to/assets/site/life.js" "$to/_src/life.js"   # the present front page's script, which no concept uses
[ -f "$here/$name/_data/look.yml" ] && cp -R "$here/_base/." "$to/"
grep -qs '^kit: true' "$here/$name/_data/look.yml" && cp -R "$here/_kit/." "$to/"
cp -R "$here/$name/." "$to/"

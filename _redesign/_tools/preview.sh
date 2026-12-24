#!/bin/bash
# See the redesigns here, in a temporary folder. Nothing in the repo changes.
#   _redesign/_tools/preview.sh              all of them as one site: a different one each visit
#   _redesign/_tools/preview.sh ink          that one, with the others left out
#   PORT=5000 _redesign/_tools/preview.sh    on another port
set -e
root=$(cd "$(dirname "$0")/../.." && pwd); work=${TMPDIR:-/tmp}/pgtgrly-preview${1:+-$1}
[ -z "$1" ] || [ -f "$root/_redesign/$1/index.html" ] || { echo "Which one? $(cd "$root/_redesign" && ls -d [a-z]*/ | tr -d / | tr '\n' ' ')"; exit 1; }
python3 "$root/_redesign/_tools/assemble.py" "$work" $1; cd "$work"
# the versions GitHub Pages builds with, plus the parser and server Jekyll 3 needs beside it
printf '%s\n' "source 'https://rubygems.org'" "gem 'jekyll', '~> 3.10'" "gem 'kramdown-parser-gfm'" "gem 'jekyll-sitemap'" "gem 'jekyll-seo-tag'" "gem 'webrick'" > Gemfile; rm -f Gemfile.lock
bundle check >/dev/null 2>&1 || bundle install --quiet
echo "Open http://localhost:${PORT:-4000}/   To ask for one design: http://localhost:${PORT:-4000}/?look=blink"
bundle exec jekyll serve --port "${PORT:-4000}"

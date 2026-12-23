#!/bin/bash
# Build one concept on top of the site, in a temporary folder, and serve it here. Nothing in the repo changes.
#   _redesign/_tools/preview.sh ink          then open http://localhost:4000
#   _redesign/_tools/preview.sh ink build    only build, and print where it went
set -e
root=$(cd "$(dirname "$0")/../.." && pwd); name=$1
[ -n "$name" ] && [ -d "$root/_redesign/$name" ] || { echo "Which one? $(cd "$root/_redesign" && ls -d [a-z]*/ | tr -d / | tr '\n' ' ')"; exit 1; }
work=${TMPDIR:-/tmp}/pgtgrly-$name; rm -rf "$work"; mkdir -p "$work"
(cd "$root" && git ls-files | grep -v '^_redesign/' | tar cf - -T -) | tar xf - -C "$work"
"$root/_redesign/_tools/overlay.sh" "$name" "$work"
cd "$work"
# the versions GitHub Pages builds with, plus the parser and server Jekyll 3 needs beside it
printf '%s\n' "source 'https://rubygems.org'" "gem 'jekyll', '~> 3.10'" "gem 'kramdown-parser-gfm'" "gem 'jekyll-sitemap'" "gem 'jekyll-seo-tag'" "gem 'webrick'" > Gemfile; rm -f Gemfile.lock
bundle check >/dev/null 2>&1 || bundle install --quiet
if [ "$2" = build ]; then bundle exec jekyll build -q -d "$work/_site"; echo "$work/_site"; else bundle exec jekyll serve --port "${PORT:-4000}"; fi

#!/bin/bash
# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
# Put the worlds in place in your working copy: remix/ and the pieces its pages use. It neither commits nor pushes, and leaves the front page and the blog alone.
# Run it again after changing a design in _redesign/. Words are never overwritten: once content/ exists, it is yours.
set -e
root=$(cd "$(dirname "$0")/../.." && pwd); cd "$root"
[ -z "$(git status --porcelain -- . ':(exclude)_redesign')" ] || { echo "Commit or stash your other changes first, so this is easy to undo."; exit 1; }
new=$(mktemp -d); trap 'rm -rf "$new"' EXIT
python3 _redesign/_tools/assemble.py "$new/site"
# files the new site no longer has, then the new ones
git ls-files -z -- . ':(exclude)_redesign' | while IFS= read -r -d '' f; do [ -e "$new/site/$f" ] || rm -f "$f"; done
cp -R "$new/site/." .
echo "In place. Look at it with: git status. Undo it, all of it and nothing in _redesign/, with: git restore -- . ':(exclude)_redesign' && git clean -fd -- . ':(exclude)_redesign'"
echo "It goes live when it reaches master."

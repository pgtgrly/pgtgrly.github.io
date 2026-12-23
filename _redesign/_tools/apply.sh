#!/bin/bash
# Make one concept the real site, in your working copy only. It neither commits nor pushes: look at `git diff`, then decide.
set -e
root=$(cd "$(dirname "$0")/../.." && pwd); name=$1
[ -n "$name" ] && [ -d "$root/_redesign/$name" ] || { echo "Which one? $(cd "$root/_redesign" && ls -d [a-z]*/ | tr -d / | tr '\n' ' ')"; exit 1; }
cd "$root"; [ -z "$(git status --porcelain -- . ':(exclude)_redesign')" ] || { echo "Commit or stash your other changes first, so this one is easy to undo."; exit 1; }
"$root/_redesign/_tools/overlay.sh" "$name" "$root"
echo "$name is in place. Undo it with: git restore . && git clean -fd assets/site _data _includes _layouts blog"

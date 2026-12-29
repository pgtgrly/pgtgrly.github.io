#!/bin/bash
# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
# Time this branch on a Mac and a real phone. Run this once in Terminal.
#
#   git clone --depth 1 -b codex/remix-151 https://github.com/pgtgrly/pgtgrly.github.io.git "$HOME/worlds-151/repo" && bash "$HOME/worlds-151/repo/_redesign/_tools/mac/start.sh" --time
#
# With --time the results stay in the clone. Without it the original
# mac-results worker uses ~/worlds-test. Compatible with macOS bash 3.2.

TOP="$HOME/worlds-test"
case "$*" in
  --time) TOP="$HOME/worlds-151" ;;
  "") ;;
  *) echo "Usage: bash start.sh [--time]"; exit 2 ;;
esac
REPO="$TOP/repo"
stop() { echo; echo "$1"; exit 1; }

[ "$(uname)" = Darwin ] || [ -n "$WORLDS_ANYWHERE" ] || stop "This one is for a Mac."
[ -f "$REPO/_redesign/_tools/mac/test.py" ] || stop "Start it with the whole line you were given: it fetches the site to $TOP first."
[ "$(ls -A "$TOP" | grep -vxE 'repo|results|old|tools|tmp|kept|\.running|\.DS_Store' | head -1)" = "" ] || stop "There is something of yours in $TOP. Move it away, then start this again."

# ---- the programs it needs, wherever they are
for d in /opt/homebrew/bin /usr/local/bin /opt/homebrew/opt/ruby*/bin /usr/local/opt/ruby*/bin "$HOME"/.rbenv/versions/*/bin "$HOME"/.rubies/*/bin "$HOME"/.rvm/rubies/*/bin \
  "$HOME"/.asdf/installs/ruby/*/bin "$HOME"/.local/share/mise/installs/ruby/*/bin "$HOME"/.volta/bin "$HOME"/.nvm/versions/node/*/bin /opt/homebrew/opt/node*/bin; do
  [ -d "$d" ] && PATH="$PATH:$d"
done

# the first program of a name that is new enough: pick <name> <a test that says yes>
pick() {
  local d IFS=:
  for d in $PATH; do
    [ -x "$d/$1" ] && "$d/$1" -e "$2" >/dev/null 2>&1 && { echo "$d"; return; }
  done
}
NODE=$(pick node 'process.exit(+process.versions.node.split(".")[0] >= 18 ? 0 : 1)')
RUBY=$(pick ruby 'exit((2.7..3.3).cover?(RUBY_VERSION.to_f))') # the Jekyll of GitHub Pages does not start with a newer one
MISSING=""
[ -n "$NODE" ] || MISSING="$MISSING node"
[ -n "$RUBY" ] || MISSING="$MISSING ruby@3.3"
if [ -n "$MISSING" ]; then
  command -v brew >/dev/null || stop "Missing:$MISSING (Node 18 or newer, Ruby 2.7 to 3.3). Get Homebrew from https://brew.sh, then: brew install$MISSING"
  stop "Missing:$MISSING. Get it with: brew install$MISSING   Then start this again."
fi
PATH="$RUBY:$NODE:$PATH"
command -v git >/dev/null && command -v python3 >/dev/null && python3 -c 'import sys; sys.exit(sys.version_info < (3, 9))' 2>/dev/null || stop "Missing: Apple's command line tools (git, Python 3.9). Get them with: xcode-select --install"
[ -x "$RUBY/bundle" ] || stop "Missing: Bundler. Get it with: $RUBY/gem install bundler"

# ---- everything stays in the one folder
mkdir -p "$TOP/tools" "$TOP/tmp" "$TOP/kept"
export PATH TMPDIR="$TOP/tmp" PYTHONDONTWRITEBYTECODE=1
export BUNDLE_PATH="$TOP/tools/gems" BUNDLE_USER_HOME="$TOP/tools/bundler" BUNDLE_SILENCE_ROOT_WARNING=1
export npm_config_cache="$TOP/tools/npm" npm_config_update_notifier=false PLAYWRIGHT_BROWSERS_PATH="$TOP/tools/browsers"
export GIT_TERMINAL_PROMPT=0
unset RUBYOPT GEM_HOME GEM_PATH BUNDLE_GEMFILE BUNDLE_WITHOUT NODE_OPTIONS PYTHONPATH

# one at a time, and awake for as long as it runs
if [ -f "$TOP/.running" ] && kill -0 "$(cat "$TOP/.running")" 2>/dev/null; then stop "It is running already, in another window."; fi
echo $$ > "$TOP/.running"
command -v caffeinate >/dev/null && caffeinate -is -w $$ &

cd "$REPO" || exit 1
exec python3 _redesign/_tools/mac/test.py "$TOP" "$@"

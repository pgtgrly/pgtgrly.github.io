# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Builds the real site, with all the worlds or a few, in a temporary folder of its own. Nothing in the repo changes.

It is the site as visitors get it: assemble.py puts it together and Jekyll builds it. There is one folder for each kind of
build, and the next build writes over the last. It is used again as long as nothing it was made from has changed. Pictures
and typefaces are links to the ones in the repo, so a build takes little room. `worlds tidy` clears all of it.
"""
import fcntl
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile

from . import repo, variants

# the kinds: now, the site as it is · see, the same for `worlds see`, which stays open · many, few, none: other words
WORK = os.path.join(tempfile.gettempdir(), "pgtgrly-worlds")
GEMS = """source 'https://rubygems.org'
gem 'jekyll', '~> 3.10'
gem 'kramdown-parser-gfm'
gem 'jekyll-sitemap'
gem 'jekyll-seo-tag'
gem 'webrick'
"""


def gems():
    """The versions GitHub Pages builds with. Fetched the first time."""
    need = "It builds the site. On a Mac: brew install ruby. On Linux: apt install ruby-full. Then: gem install bundler"
    repo.need("ruby", need)
    repo.need("bundle", "Get it with: gem install bundler")
    path = f"{WORK}/gems/Gemfile"
    if not os.path.exists(path):
        repo.write(path, GEMS)
    env = {**os.environ, "BUNDLE_GEMFILE": path}
    if subprocess.run(["bundle", "check"], env=env, capture_output=True).returncode:
        print("Fetching Jekyll. This happens once.")
        if subprocess.run(["bundle", "install", "--quiet"], env=env).returncode:
            repo.stop("Jekyll could not be fetched. Is there a network? The line above says what went wrong.")
    return env


def made_from(names, kind):
    """One short text for the state of everything a build is made from."""
    sum_ = hashlib.sha1(f"{names} {kind}".encode())
    tops = [f"{repo.SRC}/{n}" for n in [*names, *repo.SHARED, "_live", "_tools"]] + [repo.content()]
    for top in tops:
        for f in sorted(repo.files(top)):
            if f.endswith(".json") and "_tools" in top:  # results are no part of the site
                continue
            at = os.stat(f"{top}/{f}")
            sum_.update(f"{f} {at.st_size} {at.st_mtime_ns}".encode())
    for p in repo.git("ls-files", "--", ".", ":(exclude)_redesign").splitlines():
        if os.path.exists(f"{repo.ROOT}/{p}"):
            sum_.update(f"{p} {os.stat(f'{repo.ROOT}/{p}').st_mtime_ns}".encode())
    return sum_.hexdigest()


HELD = {}  # a lock for each kind of build this command uses. The system lets go of them when the command ends


def hold(kind, alone):
    """Keeps other `worlds` commands from writing over a build in use. False when one of them is using it."""
    if kind not in HELD:
        os.makedirs(WORK, exist_ok=True)
        HELD[kind] = open(f"{WORK}/{kind}.lock", "a")
    try:
        fcntl.flock(HELD[kind], (fcntl.LOCK_EX if alone else fcntl.LOCK_SH) | fcntl.LOCK_NB)
        return True
    except BlockingIOError:
        return False


def fresh(top, names, kind):
    """Whether the last build of this kind has these worlds in it, and nothing has changed since."""
    if not os.path.exists(f"{top}/made-from"):
        return False
    last = json.loads(repo.read(f"{top}/made-from"))
    return set(names) <= set(last["names"]) <= set(repo.worlds()) and made_from(last["names"], kind) == last["state"]


def readable(names):
    """Stops when a data file has a mistake in it, and says where."""
    tops = [f"{repo.SRC}/{n}/_data" for n in [*names, *repo.SHARED]] + [repo.content()]
    data = [f"{top}/{f}" for top in tops for f in sorted(repo.files(top)) if f.endswith(".yml")]
    look = "ARGV.each { |f| begin; YAML.parse_file(f); rescue Psych::SyntaxError => e; puts e.message; end }"
    wrong = subprocess.run(["ruby", "-ryaml", "-e", look, *data], capture_output=True, text=True).stdout.strip()
    if wrong:
        repo.stop("There is a mistake in a data file:\n" + wrong.replace(f"{repo.ROOT}/", ""))


def step(command, says, **where):
    done = subprocess.run(command, capture_output=True, text=True, **where)
    if done.returncode:
        # Ruby says why first, and then for fifty lines how it got there. Python does it the other way round
        lines = [n for n in (done.stderr or done.stdout).splitlines() if not re.search(r"^\s+from |warning: |silence this warning", n)]
        why = lines[-3:] if any(n.startswith("Traceback") for n in lines) else lines[:12]
        repo.stop(f"{says}:\n" + "\n".join(why)[:1500])


def site(names, kind="now", quiet=False):
    """Builds these worlds and gives back the folder of the finished site. `kind` can change the words: see variants.py."""
    top, env = f"{WORK}/{kind}", gems()
    if hold(kind, alone=False) and fresh(top, names, kind):
        return f"{top}/site"
    if not hold(kind, alone=True):
        repo.stop("Another `worlds` command is still using that build. Wait until it is done, or stop it.")
    every = sorted(names) == repo.worlds()
    if not quiet:
        print(f"Building {'every world' if every else ', '.join(names)}{variants.SAYS.get(kind, '')} ...", flush=True)
    readable(names)
    state = made_from(names, kind)
    repo.write(f"{top}/made-from", json.dumps({"names": [], "state": ""}))  # not finished yet
    step([sys.executable, f"{repo.TOOLS}/assemble.py", "--link", f"{top}/source", *([] if every else names)], "The site could not be put together")
    if kind in variants.SAYS:
        variants.change(f"{top}/source", kind)
    step(["bundle", "exec", "jekyll", "build", "-q", "-d", f"{top}/site"], "Jekyll could not build the site", cwd=f"{top}/source", env=env)
    repo.write(f"{top}/made-from", json.dumps({"names": names, "state": state}))
    hold(kind, alone=False)
    return f"{top}/site"

# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Where things are in this repo, which worlds there are, and which of them rest."""
import datetime
import difflib
import functools
import json
import os
import re
import shutil
import subprocess
import sys

TOOLS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.dirname(TOOLS)  # _redesign/
ROOT = os.path.dirname(SRC)
SHARED = ("_base", "_kit")  # what every world is laid over


def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)


def stop(message):
    """Say one thing and end, with the exit code that means something is wrong."""
    sys.exit(message)


def need(program, how):
    if not shutil.which(program):
        stop(f"{program} is missing. {how}")


# ---- worlds
def worlds():
    """Every folder here that is a world: it has a page and says who it is."""
    whole = lambda n: all(os.path.exists(f"{SRC}/{n}/{f}") for f in ("index.html", "_data/look.yml"))
    return sorted(n for n in os.listdir(SRC) if n[0] not in "_." and whole(n))


def pick(names):
    """The worlds somebody named, or all of them."""
    all_ = worlds()
    for n in names:
        if n not in all_:
            near = difflib.get_close_matches(n, all_, 3, 0.5)
            stop(f"There is no world called {n}." + (f" Did you mean {' or '.join(near)}?" if near else ""))
    return list(names) or all_


@functools.lru_cache(maxsize=None)
def look(name):
    """What a world says about itself: the lines of its look.yml. They are flat, so no YAML reader is needed."""
    out = {}
    for line in read(f"{SRC}/{name}/_data/look.yml").splitlines():
        m = re.match(r"""(\w+):\s*("(?:\\.|[^"\\])*"|\[[^\]]*\]|[^#]*)""", line)
        if m:
            value = m[2].strip()
            is_list = value.startswith("[")
            parts = [v.strip().strip("\"'") for v in value.strip("[]").split(",") if v.strip()]
            out[m[1]] = parts if is_list else value.strip('"')
    return out


def files(top):
    """Every file under a folder, as paths from there."""
    for where, dirs, names in os.walk(top):
        dirs[:] = [d for d in dirs if d not in ("node_modules", ".git")]
        for n in names:
            yield os.path.relpath(os.path.join(where, n), top)


# ---- words, and which worlds are in the rotation
def content():
    """The folder with the words: content/ once the site is in place, _redesign/_content/ until then."""
    placed = os.path.join(ROOT, "content")
    return placed if os.path.exists(placed + "/site.yml") else os.path.join(SRC, "_content")


def posts():
    """The folder with the blog posts: beside the other words, or where it always was until the site is in place."""
    beside = content() + "/_posts"
    return beside if os.path.exists(beside) else os.path.join(ROOT, "_posts")


def rotation():
    """The worlds visitors get, and the ones that rest. The one place that says so is looks.yml, beside the other words.

    A line with a # in front is a world that rests. Until the site is in place there may be no such file: then all are in.
    """
    path = content() + "/looks.yml"
    lines = read(path).splitlines() if os.path.exists(path) else []
    on = [m[1] for line in lines if (m := re.match(r"-\s*([\w-]+)", line))]
    off = [m[1] for line in lines if (m := re.match(r"#\s*-\s*([\w-]+)", line))]
    known = worlds()
    if not path.startswith(os.path.join(ROOT, "content")):  # a world nobody has put in the list yet is in, until the site is in place
        on += [n for n in known if n not in on and n not in off]
    return [n for n in on if n in known], [n for n in known if n not in on]


# ---- results that are kept in the repo
def results(name):
    path = f"{TOOLS}/{name}.json"
    return json.loads(read(path)) if os.path.exists(path) else {}


def keep(name, data):
    write(f"{TOOLS}/{name}.json", json.dumps(data, indent=1, sort_keys=True, ensure_ascii=False) + "\n")


def today():
    return datetime.date.today().isoformat()


def budgets():
    return json.loads(read(f"{TOOLS}/budgets.json"))


# ---- git
def git(*args):
    done = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True)
    return done.stdout if done.returncode == 0 else ""


def changed():
    """The worlds touched by work that is not on the server yet, and whether the pages they share were touched.
    A change in what all worlds are made from means all of them."""
    base = git("merge-base", "HEAD", "@{upstream}").strip() or "HEAD"
    paths = git("diff", "--name-only", base).splitlines()
    paths += git("ls-files", "--others", "--exclude-standard").splitlines()
    tops = {p.split("/")[1] for p in paths if p.startswith("_redesign/") and p.count("/") > 1}
    words = any(p.startswith(("content/", "_posts/", "_redesign/_content/")) and not p.endswith("/looks.yml") for p in paths)
    everything = words or bool(tops & set(SHARED))
    return worlds() if everything else [n for n in worlds() if n in tops], everything or "_live" in tops

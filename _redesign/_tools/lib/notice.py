# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""The line at the top of every file that says whose it is and that nobody may copy it.

    worlds notice              put it on every file in this repo that can have one and is without
    worlds notice mill         only on this world's
    worlds notice --list       say which files go without, and why. Nothing changes

Run it after adding files, and after merging work that was made without it. Files that have the line already stay as they
are. To say something else, change WORDS below and run it again: the old line makes way for the new one.

The pages, scripts and styles that visitors get have the line as well: `worlds put` sees to that by itself. Other people's
work never gets it, and stays under its own licence: WITHOUT says which files those are. LICENCE.txt says all of this in full.
"""
import os
import re

from . import repo, table

MARK = "© Pranav Garg. All rights reserved."  # how the line is recognised. Keep this when the rest changes
WORDS = f"{MARK} No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt"

# files with something in them that belongs to somebody else: what the line says about it
PARTLY = {
    r"^assets/site/life\.js$": "Not three.js, which is in this file too and stays under its MIT licence.",
    r"(^|/)planisphere/(assets/site/)?sky\.js$": "Not the star figures: see data-credits.txt.",
}

# files that go without, by reason. The first one that fits counts
THEIRS = "somebody else's work"
WITHOUT = {
    "a licence itself": [r"(^|/)(OFL|[^/]*LICEN[CS]E|[^/]*-OFL)[^/]*$|^licences/|(^|/)data-credits\.txt$"],
    THEIRS: [
        r"(^|/)three\.min\.js$",
        # the theme this site started from in 2017, with Bootstrap, jQuery and Font Awesome
        r"^(css|js)/|^_includes/css/|^_layouts/(default\.html|style\.css)$|^style\.css$|^README\.md$",
        r"^_includes/(about|contact|footer|head|header|js|map|nav|projects|resume)\.html$",
        r"^_includes/(magnetmob-)?analytics\.html$",  # Google's tag
    ],
    "read by search engines, AI tools and stores, who are welcome": [r"(^|/)(robots|llms|llms-full|app-ads)\.txt$|^\.well-known/"],
}
HASH = (".py", ".sh", ".yml", ".yaml", ".rb", ".toml", "Gemfile", ".gitignore", ".prettierignore", "/worlds")
SLASH = (".js", ".mjs", ".css")
MARKUP = (".html", ".svg", ".xml", ".md")

LINE = rf"{re.escape(MARK)}[^\n]*?"
OLD = re.compile(rf"(?:<!-- {LINE} -->|/\* {LINE} \*/|\{{%- comment %\}} {LINE} \{{% endcomment -%\}}|# {LINE}(?=\n)|^{LINE}(?=\n))(\n?)", re.M)
FRONT = re.compile(r"---\n.*?^---\n", re.S | re.M)  # what Jekyll reads first
TOP = re.compile(r"(?:\s|\{%.*?%\})*(?:<\?xml[^>]*\?>|<!doctype[^>]*>)\n?", re.I | re.S)  # on a page nothing may come before these


def words(path):
    return ". ".join([WORDS, *(also for rule, also in PARTLY.items() if re.search(rule, path))])


def why_not(path, text):
    """Why a file goes without the line, or None when it should have it. `path` is seen from the top of the repo."""
    for reason, rules in WITHOUT.items():
        if any(re.search(r, path) for r in rules):
            return reason
    if not text.strip():
        return "nothing in it"
    known = path.endswith((*SLASH, *MARKUP, ".txt")) or f"/{path}".endswith(HASH)
    return None if known or FRONT.match(text) else "this kind of file has no place for a remark"


def without(text, same_lines=False):
    """The text as it was before it got the line."""
    return OLD.sub(r"\1" if same_lines else "", text, count=1) if MARK in text else text


def stamp(path, text, same_lines=False):
    """The text with the line in its place. `same_lines` leaves every other line where it was, for scripts that were made smaller."""
    text, says = without(text, same_lines), words(path)
    front = FRONT.match(text)
    at = front.end() if front else 0
    top = TOP.match(text, at) if path.endswith(MARKUP) else None
    if path.endswith(SLASH):
        line = f"/* {says} */" + ("" if same_lines else "\n")
    elif top and not ("/_includes/" in f"/{path}"):
        at, line = top.end(), f"<!-- {says} -->" + ("\n" if top[0].endswith("\n") else "")
    elif front:  # Jekyll takes this one away
        at, line = 4, f"# {says}\n"
    elif path.endswith(".html") or "/_includes/" in f"/{path}":  # a piece of a page: once in the source is enough
        line = f"{{%- comment %}} {says} {{% endcomment -%}}\n"
    elif path.endswith(MARKUP):
        line = f"<!-- {says} -->\n"
    elif path.endswith(".txt"):
        line = f"{says}\n"
    else:
        at, line = len(re.match(r"(#!.*\n)?", text)[0]), f"# {says}\n"
    return text[:at] + line + text[at:]


def everything():
    """Every file of the repo that is kept or about to be, as (path, text). The text is None for pictures and typefaces."""
    top = repo.ROOT
    for path in sorted(set(repo.git("ls-files", "-z", "-co", "--exclude-standard").split("\0"))):
        if path and os.path.isfile(f"{top}/{path}") and not os.path.islink(f"{top}/{path}"):
            yield path, text_of(f"{top}/{path}")


def text_of(path):
    try:
        with open(path, encoding="utf-8", newline="") as f:
            return f.read()
    except UnicodeDecodeError:
        return None


def folder(top, leave=()):
    """Sees to it that a site that was just put together has the line everywhere, whatever it was made from."""
    for path in sorted(repo.files(top)):
        at = f"{top}/{path}"
        text = None if os.path.islink(at) or path.startswith(tuple(leave)) else text_of(at)
        if text is not None and not why_not(path, text) and MARK not in text:
            repo.write(at, stamp(path, text, same_lines=True))


# ---- faults, for `worlds check`
def faults(files):
    """What is wrong with these files, given as (path, text): the line is missing, or it is on somebody else's work."""
    bare, wrong = [], []
    for path, text in files:
        if text is not None:
            reason = why_not(path, text)
            if not reason and MARK not in text:
                bare.append(path)
            elif reason == THEIRS and MARK in text:
                wrong.append(path)
    out = [f"{table.count(len(bare), 'file')} without the line that says whose it is, such as {bare[0]}. Run: worlds notice"] if bare else []
    return out + [f"{path} is somebody else's, and has Pranav's line on it" for path in wrong]


def run(args):
    show, names = "--list" in args, [a for a in args if a != "--list"]
    if any(a.startswith("-") for a in names):
        repo.stop(__doc__.strip())
    tops = tuple(f"_redesign/{n}/" for n in repo.pick(names)) if names else ("",)
    put, had, left = 0, 0, {}
    for path, text in everything():
        if not path.startswith(tops):
            continue
        reason = "a picture, a typeface or a PDF" if text is None else why_not(path, text)
        if reason:
            left.setdefault(reason, []).append(path)
        elif words(path) in text:
            had += 1
        else:
            put += 1
            if not show:
                with open(f"{repo.ROOT}/{path}", "w", encoding="utf-8", newline="") as f:
                    f.write(stamp(path, text, same_lines=path.startswith("looks/")))
    print(f"{table.count(put, 'file')} {'would get' if show else 'got'} the line, {had} had it.")
    for reason, paths in left.items():
        print(f"{len(paths)} without: {reason}")
        for path in paths if show else []:
            print(f"    {path}")
    return 0

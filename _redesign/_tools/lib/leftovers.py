# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Are any of Pranav's words typed into a world? Compares the words in content/ with a site where every one of them was changed."""
import html
import os
import re

from . import repo, variants

SCRIPTS = (".js", ".mjs")
SENTENCE = 4  # this many of Pranav's words in a row are no accident


def values(path):
    """The lines of one file with words, without addresses and settings."""
    for line in repo.read(path).splitlines():
        m = re.match(r"^\s*(?:- )?(\w+):\s+(.*?)(\s+#.*)?$", line)
        if not m or line.lstrip().startswith("#") or m[1] in variants.KEEP:
            continue
        for value in re.findall(r'"([^"]+)"', m[2]) or [m[2]]:
            if not re.match(r"https?:|/|\{", value):
                yield m[1], value


def facts(folder):
    """What only the data should say: the names of apps, the studio, employers and events, and Pranav's sentences.

    Not the places: a world may know how to draw Amsterdam, as long as it can draw a place it doesn't know."""
    names, sentences, posts = set(), set(), runs(repo.posts())
    for path in variants.word_files(folder):
        if re.search(r"(?m)^show: false", repo.read(path)):
            continue
        for key, value in values(path):
            words = re.findall(r"[\w’']+", re.sub(r"\{\w+\}", "|", value))
            if key in ("employer", "project", "event") or key == "name" and "/_apps/" in path:
                names.add(re.sub(r"\s+\d{4}$", "", value))
            for i in range(len(words) - SENTENCE + 1):
                sentences.add(" ".join(words[i : i + SENTENCE]).lower())
    studio = re.search(r"(?ms)^studio:\n  name: (.+?)$", repo.read(folder + "/site.yml"))
    if studio:
        names.add(studio[1].strip('" '))
    return names, sentences - posts  # a post may say the same, and posts are shown as they are


def runs(folder):
    """Every few words in a row in the posts."""
    out = set()
    for f in os.listdir(folder):
        words = re.findall(r"[\w’']+", re.sub(r"<[^>]+>", " ", repo.read(f"{folder}/{f}")).lower())
        out |= {" ".join(words[i : i + SENTENCE]) for i in range(len(words) - SENTENCE + 1)}
    return out


def visible(page):
    """What a page says: its text, and the attributes that are read aloud or drawn."""
    page = re.sub(r"<!--.*?-->|<(style)\b.*?</\1>|<script\b(?![^>]*application/json).*?</script>", " ", page, flags=re.S)
    said = re.findall(r'(?:alt|aria-label|title|content|data-[\w-]+)="([^"]*)"', page)
    return html.unescape(" ".join([re.sub(r"<[^>]+>", " ", page), *said]))


def code(text):
    """A script without its comments and addresses."""
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    text = re.sub(r"(^|[\s;{}(])//[^\n]*", r"\1", text)
    return re.sub(r"https?://[^\s\"'`]+", "", text)


class Finder:
    def __init__(self, folder):
        names, self.sentences = facts(folder)
        self.names = re.compile("|".join(rf"\b{re.escape(n)}\b" for n in sorted(names, key=len, reverse=True)), re.I)

    def __call__(self, text):
        """Every word of Pranav's in a piece of text that has no business there."""
        text = re.sub(r"https?://\S+|[\w-]+\.(?:com|in|org)\S*", " ", text)
        found = {m[0].lower(): m[0] for m in self.names.finditer(text)}
        words = re.findall(r"[\w’']+", text)
        run = next((i for i in range(len(words) - SENTENCE + 1) if " ".join(words[i : i + SENTENCE]).lower() in self.sentences), None)
        if run is not None:
            found["sentence"] = " ".join(words[run : run + 7])
        return list(found.values())


def of_world(name, changed_site, find):
    """What one world still says after every word was changed. Its own scripts are read where they are written."""
    page = repo.read(f"{changed_site}/remix/worlds/{name}/index.html")
    out = [f"“{x}” is typed into its page. Take it from the data" for x in find(visible(page))]
    top = f"{repo.SRC}/{name}/assets/site"
    for f in repo.files(top):
        if f.endswith(SCRIPTS) and ".min." not in f and "three" not in f:
            out += [f"“{x}” is typed into {f}. Take it from words.js" for x in find(code(repo.read(f"{top}/{f}")))]
    return out


def letters(name):
    """The game's words must come from words.js as well: a world shows whichever pair it has."""
    pairs = [re.findall(r"\w+", p) for f in os.listdir(repo.content() + "/_apps") for p in re.findall(r"(?m)^\s*- \[(\w+, \w+)\]", repo.read(f"{repo.content()}/_apps/{f}"))]
    if not pairs:
        return []
    mine = pairs[int(repo.look(name).get("pair", 0)) % len(pairs)]
    listed = lambda w: ", *".join("['\"]" + c + "['\"]" for c in w)  # the two words side by side in a list
    typed = "|".join(rf"""(?<=['"`>]){w}(?=['"`<])|{listed(w)}""" for w in {*mine, *pairs[0]})
    out = []
    top = f"{repo.SRC}/{name}"
    for f in repo.files(top):
        if f.endswith((*SCRIPTS, ".html")) and ".min." not in f and not f.startswith("_src/"):
            m = re.search(typed, code(repo.read(f"{top}/{f}")))
            if m:
                out.append(f"the game's letters ({m[0]}) are typed into {f}. Use before, after and tiles from words.js")
    return out

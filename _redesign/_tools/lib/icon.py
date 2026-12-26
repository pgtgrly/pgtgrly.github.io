# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Makes the icon for phones from the one for browser tabs, and shows both kinds of tab on one sheet.

    worlds icon mill      make icon.png from icon.svg again
    worlds icon           every world whose icon.png is missing or no longer fits its icon.svg

You draw assets/site/icon.svg: PG in the world's own way, on a square of 32 by 32, that can be read at 16 pixels on a light tab
and on a dark one. The letters are shapes, not text, and the element around them carries id="pg". This makes icon.png from it,
180 by 180, for the home screen of a phone. Phones turn what is see-through into black, so those parts get the world's
theme_color. Then it says where the sheet is: look at it.
"""
import functools
import gzip
import hashlib
import os
import re
import struct
import xml.etree.ElementTree as ET
import zlib

from . import browser, build, notice, repo, table

SIDE = 180
MARK = b"tEXt"  # the kind of block in a PNG that holds a line of text. Ours says what the picture was made from
WORD = b"Made from\0"
SHEET = f"{build.WORK}/icons.png"
NO_PLACE = {"text": "text", "title": "a title", "image": "a picture", "foreignObject": "a piece of a page", "script": "a script"}
SHAPES = {"path", "rect", "circle", "ellipse", "line", "polyline", "polygon", "use"}


def path(name, kind):
    return f"{repo.SRC}/{name}/assets/site/icon.{kind}"


def print_of(name):
    """A short fingerprint of what icon.png is made from: the drawing, and the colour behind it. Not the line about whose it is."""
    return hashlib.sha1((notice.without(repo.read(path(name, "svg"))) + repo.look(name).get("theme_color", "")).encode()).hexdigest()[:12]


# ---- the PNG: what it says about itself
def sign(png, text):
    """Puts a line of text into a PNG, right after its head."""
    block = MARK + WORD + text.encode()
    return png[:33] + struct.pack(">I", len(block) - 4) + block + struct.pack(">I", zlib.crc32(block)) + png[33:]


def about(png):
    """Width, height, and what it was made from. The text is empty when `worlds icon` did not make it."""
    if png[:8] != b"\x89PNG\r\n\x1a\n":
        return 0, 0, ""
    text = re.search(MARK + WORD + b"(\\w{12})", png)
    return *struct.unpack(">II", png[16:24]), text[1].decode() if text else ""


def fits(name):
    if not os.path.exists(path(name, "png")):
        return False
    with open(path(name, "png"), "rb") as f:
        return about(f.read()) == (SIDE, SIDE, print_of(name))


# ---- faults, for `worlds check`
def bare(svg):
    """A drawing without its comments and spaces, to tell whether two are the same."""
    return re.sub(r"\s+", "", re.sub(r"<!--.*?-->", "", svg, flags=re.S))


@functools.lru_cache(maxsize=None)
def drawings():
    """Every drawing, and the worlds that have it."""
    out = {}
    for n in repo.worlds():
        if os.path.exists(path(n, "svg")):
            out.setdefault(bare(repo.read(path(n, "svg"))), []).append(n)
    return out


def drawing(svg):
    """What is wrong with the drawing itself."""
    try:
        top = ET.fromstring(svg)
    except ET.ParseError as why:
        return [f"icon.svg cannot be read: {why}"]
    tag = lambda e: e.tag.rsplit("}", 1)[-1]
    bad, box = [], top.get("viewBox", "").replace(",", " ").split()
    if len(box) != 4 or box[2] != box[3]:
        bad.append('icon.svg is not square. It needs viewBox="0 0 32 32"')
    parts = list(top.iter())
    for kind in sorted({tag(e) for e in parts} & set(NO_PLACE)):
        bad.append(f"icon.svg has {NO_PLACE[kind]} in it. It is shapes only: a tab has no typefaces and loads nothing")
    letters = [e for e in parts if e.get("id") == "pg"]
    if not any(tag(e) in SHAPES for pg in letters for e in pg.iter()):
        bad.append('icon.svg has no letters. Draw PG as shapes, with id="pg" on the element around them')
    said = [v for e in parts for v in (*e.attrib.values(), e.text or "")]
    refs = [v for e in parts for k, v in e.attrib.items() if k.rsplit("}", 1)[-1] == "href"]
    if any(re.search(r"https?:|url\((?![\"']?#)|@import", v) for v in said) or any(not v.startswith("#") for v in refs):
        bad.append("icon.svg asks for something outside itself")
    most = repo.budgets()["files"]["icon"]
    sent = len(gzip.compress(svg.encode(), 6))  # the way it travels
    if sent > most:
        bad.append(f"icon.svg is {table.kb(sent)} to download. {table.kb(most)} is the most")
    return bad


def faults(name):
    if not os.path.exists(path(name, "svg")):
        return ["there is no icon.svg for browser tabs. Draw one, then run: worlds icon " + name]
    svg = repo.read(path(name, "svg"))
    if bare(svg) == bare(repo.read(f"{repo.TOOLS}/start/both/assets/site/icon.svg")):
        return [f"it still has the icon that new worlds start with. Draw its own icon.svg, then run: worlds icon {name}"]
    bad, same = drawing(svg), [n for n in drawings()[bare(svg)] if n != name]
    if same:
        bad.append(f"icon.svg is the same as the one of {same[0]}")
    if not fits(name):
        bad.append(f"icon.png is missing, or was not made from this icon.svg and theme_color. Run: worlds icon {name}")
    return bad


# ---- making them
def run(args):
    names = repo.pick(args)
    without = [n for n in names if not os.path.exists(path(n, "svg"))]
    names = [n for n in names if n not in without]
    if without:
        print(f"No icon.svg yet, so nothing to make it from: {', '.join(without)}")
    if not names:
        return 1
    make = [n for n in names if args or not fits(n)]
    made = []

    def hear(said):
        name, at = said.get("name"), path(said.get("name"), "png")
        if "sheet" in said:
            print(f"{table.count(len(names), 'icon')} at 64, 32 and 16 pixels, on a light and a dark tab: {SHEET}")
        elif not said["ok"]:
            print(f"{name}: the browser cannot draw its icon.svg, so icon.png stays as it was")
        else:
            with open(at, "rb") as f:
                png = sign(f.read(), print_of(name))
            with open(at, "wb") as f:
                f.write(png)
            made.append(name)
            print(f"{name}: {at.replace(repo.ROOT + '/', '')}, {table.kb(len(png))}")

    if not make:
        print("Every icon.png fits its icon.svg.")
    os.makedirs(build.WORK, exist_ok=True)
    icons = [{"name": n, "svg": path(n, "svg"), "to": path(n, "png") if n in make else "", "colour": repo.look(n).get("theme_color", "#fff")} for n in names]
    browser.run("icon.mjs", {"side": SIDE, "icons": icons, "sheet": SHEET}, hear)
    return 0 if len(made) == len(make) and not without else 1

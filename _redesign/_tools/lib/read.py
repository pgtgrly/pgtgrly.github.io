# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Faults that can be found by reading: no browser needed. Each check gives back plain sentences."""
import html
import json
import os
import re
import struct

from . import graph, icon, leftovers, notice, repo

FILES_ALLOWED = (".js", ".mjs", ".css", ".html", ".yml", ".txt", ".svg", ".json")
PICTURES_ALLOWED = ("assets/site/og.jpg", "assets/site/icon.png")
SCENE_MAY_SAY = {"button", "label", "nav", "h1", "h2", "h3", "output", "legend", "summary", "dt", "figcaption", "a", "script", "style", "title", "svg", "noscript", "template"}
VOID = set("area base br col embed hr img input link meta source track wbr path use".split())


# ---- the picture for shared links
def jpeg_size(path):
    """Width and height from the head of a JPEG."""
    with open(path, "rb") as f:
        data = f.read()
    at = 2
    while at < len(data) - 9:
        mark, long = data[at + 1], struct.unpack(">H", data[at + 2 : at + 4])[0]
        if 0xC0 <= mark <= 0xCF and mark not in (0xC4, 0xC8, 0xCC):
            high, wide = struct.unpack(">HH", data[at + 5 : at + 9])
            return wide, high
        at += 2 + long
    return 0, 0


def picture(name, _):
    path = f"{repo.SRC}/{name}/assets/site/og.jpg"
    if not os.path.exists(path):
        return ["there is no picture for shared links. Take one with: worlds picture " + name]
    size = jpeg_size(path)
    bad = [] if size == (1200, 630) else [f"og.jpg is {size[0]} by {size[1]}, not 1200 by 630"]
    return bad + ([] if len(repo.look(name).get("og_alt", "")) > 40 else ["og_alt in look.yml should describe the picture"])


# ---- look.yml and files
def about(name, _):
    """What look.yml must say, and that no other world has the same."""
    mine, bad = repo.look(name), []
    for key in ("title", "says", "theme_color", "pair"):
        if not mine.get(key):
            bad.append(f"look.yml has no {key}")
    same = [n for n in repo.worlds() if n != name and repo.look(n).get("title") == mine.get("title")]
    return bad + ([f"look.yml has the same title as {same[0]}"] if same else [])


def of_itself(top, f):
    """A picture that the world takes of itself: a WebP in its own assets/site/, with the script that makes such pictures in its _src/."""
    if not (f.startswith("assets/site/") and f.endswith(".webp")):
        return False
    with open(f"{top}/{f}", "rb") as file:
        head = file.read(12)
    makers = [x for x in repo.files(top) if x.startswith("_src/") and x.endswith((".mjs", ".py"))]
    return head[:4] == b"RIFF" and head[8:] == b"WEBP" and any(".webp" in repo.read(f"{top}/{x}") for x in makers)


def own_files(name, _):
    """Everything is code: the only other files are the share picture, the icon for phones, typefaces that came with a licence and pictures that the world takes of itself."""
    top, bad = f"{repo.SRC}/{name}", []
    for f in repo.files(top):
        licensed = f.endswith(".woff2") and any("LICEN" in x.upper() or "OFL" in x for x in os.listdir(os.path.dirname(f"{top}/{f}")))
        if not f.endswith(FILES_ALLOWED) and f not in PICTURES_ALLOWED and not licensed and not f.startswith("_src/") and not of_itself(top, f):
            bad.append(f"{f} is not code" + (" and has no licence beside it" if f.endswith(".woff2") else ""))
    _, missing = graph.walk(name)
    return bad + [f"{by} asks for {what}, which is not there" for what, by in missing]


# A line for the console may stay where something went wrong, and where a world is held still for a photograph (?u=)
WRONG = r"\bcatch\b|\bon\w*error\b|['\"]error['\"]|\.error\b|InfoLog|remove\('js'|function fail|\((e|err|error|why)\) => |\bif \((e|err|error|why)\)"
HELD = r"photograph|\bpin(ned)?\b|'warm'|' ready'|console\.\w+\('(tris|parts)'"


def notes(name, _):
    """Lines that were only there for whoever built it: they write to the console of every visitor, or stop the page there."""
    out = []
    for f in repo.files(f"{repo.SRC}/{name}"):
        if not f.endswith((".js", ".html")) or f.endswith(".min.js") or f.startswith("_src/"):
            continue
        lines = repo.read(f"{repo.SRC}/{name}/{f}").splitlines()
        for i, line in enumerate(lines):
            code = re.sub(r"(^|\s)//.*", "", line)
            near = "\n".join(lines[max(0, i - 3) : i + 3])
            if re.search(r"\bdebugger\b", code) or ("console." in code and not re.search(WRONG, near, re.I) and not re.search(HELD, near)):
                out.append(f"{f}:{i + 1} is left from building it: {line.strip()[:70]}")
    return out


def dashes(name, _):
    out = []
    for f in repo.files(f"{repo.SRC}/{name}"):
        if f.endswith((".html", ".yml")) and (m := re.search("[^\n]{0,30}[\u2013\u2014]", repo.read(f"{repo.SRC}/{name}/{f}"))):
            out.append(f"a long dash in {f}: {m[0].strip()}")
    return out


# ---- Pranav's words and the scene's
def sentences(page):
    """Every piece of text typed into a page, with the tags and classes around it. What Liquid fills in is \x01."""
    page = re.sub(r"^---.*?---\n|\{%-? *comment.*?endcomment *-?%\}", "", page, flags=re.S)
    page = re.sub(r"\{\{.*?\}\}", "\x01", re.sub(r"\{%.*?%\}|<!.*?>", "", page, flags=re.S), flags=re.S)
    around = []
    for m in re.finditer(r"<(/?)([a-zA-Z][\w-]*)((?:\"[^\"]*\"|'[^']*'|[^>\"'])*)>|([^<]+)", page):
        close, tag, attributes, text = m.groups()
        if text is not None:
            if len(re.sub(r"[^A-Za-z]", "", text)) > 3 and not re.match(r"[\w-]+=\"", text):  # not attributes on their way into a tag
                yield " ".join(text.split()), around[:]
        elif not close and tag not in VOID and not attributes.endswith("/"):
            around.append((tag, (re.search(r'class="([^"]*)"', attributes) or ["", ""])[1].split()))
        elif close:
            at = max((i for i, (t, _) in enumerate(around) if t == tag), default=None)
            if at is not None:
                del around[at:]


def voices(name, _):
    """Lines that belong to the scene stand apart (class="aside") and never speak as Pranav."""
    bad = []
    for text, around in sentences(repo.read(f"{repo.SRC}/{name}/index.html")):
        tags, classes = {t for t, _ in around}, {c for _, cs in around for c in cs}
        said = text.replace("\x01", "…")[:70]
        if "aside" in classes:
            if re.search(r"\b(I|I[’']m|I[’']ve|me|my|mine)\b", text):
                bad.append(f"the scene speaks as Pranav: “{said}”")
        elif not tags & SCENE_MAY_SAY and not classes & {"skip", "vh", "painted", "says", "say", "cap", "tools", "count"}:
            bad.append(f"“{said}” stands among Pranav's words. Give it a <p class=\"aside\"> of its own")
    return bad


def letters(name, _):
    return leftovers.letters(name)


def icons(name, _):
    return icon.faults(name)


def whose(name, site):
    """Every file says that it is Pranav's and may not be copied, here and on the site."""
    mine, made = f"_redesign/{name}", f"remix/worlds/{name}"
    bad = notice.faults((f"{mine}/{f}", notice.text_of(f"{repo.SRC}/{name}/{f}")) for f in repo.files(f"{repo.SRC}/{name}"))
    on_site = [f for f in repo.files(f"{site}/{made}") if f.endswith((".html", ".js", ".mjs", ".css", ".svg")) and notice.MARK not in repo.read(f"{site}/{made}/{f}")]
    return bad + [f"on the site, {made}/{f} is without the line that says whose it is" for f in on_site]


# ---- the finished page
def page_of(name, site):
    return repo.read(f"{site}/remix/worlds/{name}/index.html")


def links(name, site):
    page, bad = page_of(name, site), []
    page = re.sub(r"(<script\b[^>]*>).*?</script>", r"\1", page, flags=re.S)
    ids = set(re.findall(r'\bid="([^"]+)"', page))
    for ref in sorted(set(re.findall(r'\b(?:href|src)="([^"]*)"', page))):
        if ref.startswith("#"):
            if ref[1:] and ref[1:] not in ids:
                bad.append(f"a link to {ref}, which is not on the page")
        elif ref.startswith("/") and not there(site, ref):
            bad.append(f"a link to {ref}, which is not there")
        elif not re.match(r"https://|/|data:|\?", ref):
            bad.append(f"a link to “{ref}”")
    return bad


def there(site, ref):
    path = site + re.split(r"[?#]", ref)[0]
    return os.path.isfile(path) or os.path.isfile(f"{path}/index.html") or os.path.isfile(path + ".html")


def telemetry(name, site):
    page = page_of(name, site)
    needs = {"googletagmanager.com/gtag": "Analytics", "telemetry.js": "telemetry.js", "root.dataset.look": "the line that says which world it is"}
    return [f"the page is without {what}" for mark, what in needs.items() if mark not in page]


def data(name, site):
    """The data for search engines: it reads as data, and says who this is about."""
    blocks = re.findall(r'<script type="application/ld\+json">(.*?)</script>', page_of(name, site), flags=re.S)
    if not blocks:
        return ["the page has no data for search engines (person.html)"]
    try:
        kinds = {x.get("@type") for b in blocks for x in json.loads(b).get("@graph", [])}
    except ValueError as why:
        return [f"the data for search engines cannot be read: {why}"]
    return [] if "Person" in kinds else ["the data for search engines names no person"]


def head(name, site):
    page, bad = page_of(name, site), []
    home = re.search(r'<link rel="canonical" href="([^"]*)"', page)
    if not home or not home[1].endswith("/remix/"):
        bad.append("the page does not name /remix/ as its original")
    h1 = re.findall(r"<h1\b.*?</h1>", page, flags=re.S)
    if len(h1) != 1:
        bad.append(f"the page has {len(h1)} main headings (h1), not one")
    elif re.sub(r"<(\w+)[^>]*aria-hidden=\"true\".*?</\1>|<[^>]+>|\W", "", html.unescape(h1[0]), flags=re.S) != re.sub(r"\W", "", owner()):
        bad.append("the main heading (h1) is not Pranav's name")
    return bad


def owner():
    return re.search(r"(?m)^name: (.*)$", repo.read(repo.content() + "/site.yml"))[1].strip('" ')


def no_address(name, site):
    """An email address must not be anywhere a machine can pick it up."""
    bad = []
    for f in repo.files(f"{site}/remix/worlds/{name}"):
        if f.endswith((".html", ".js", ".css")) and ".min." not in f and (m := re.search(r"mailto:|[\w.]+@[\w-]+\.(?:com|in|org|net)\b", repo.read(f"{site}/remix/worlds/{name}/{f}"))):
            bad.append(f"an email address in {f}")
    return bad


CHECKS = {"look.yml": about, "files": own_files, "share picture": picture, "icon": icons, "dashes": dashes, "notes to self": notes, "licence": whose, "Pranav's words": voices, "letters": letters, "links": links, "telemetry": telemetry, "search data": data, "head": head, "email": no_address}


def world(name, site, changed_site, find):
    """Everything there is to read about one world: a list of (check, what is wrong)."""
    out = [(kind, what) for kind, check in CHECKS.items() for what in check(name, site)]
    return out + [("typed words", what) for what in leftovers.of_world(name, changed_site, find)]

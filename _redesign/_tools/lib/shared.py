# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""The pages that belong to no world: /remix/ with its plain page, list of worlds, about page and blog, the front page and
the blog that are Pranav's own, the sitemap, llms.txt.
Can a search engine read them, and do all their links lead somewhere?"""
import collections
import html
import json
import os
import re

from . import notice, read, repo

OWN = ("index.html", "blog/index.html", "404.html", "remix/index.html", "remix/plain/index.html", "remix/worlds/index.html", "remix/about/index.html", "remix/blog/index.html", "remix/404.html")
LOST = ("404.html", "remix/404.html")


def original(path):
    """The page that this one names as its original: the plain page is /remix/ in other clothes, and so is each blog page under /remix/."""
    return {"remix/plain/index.html": "remix/index.html"}.get(path, path.replace("remix/blog/", "blog/")).removesuffix("index.html")


def address():
    """The site's address, from _config.yml."""
    return re.search(r"(?m)^url:\s*[\"']?([^\"'\s]+)", repo.read(repo.ROOT + "/_config.yml"))[1].rstrip("/")


def moved(page):
    return 'http-equiv="refresh"' in page


def pages(site):
    """These pages and every post, as (path, text)."""
    posts = [f"{top}/{f}" for top in ("blog", "remix/blog") for f in repo.files(f"{site}/{top}") if f.endswith(".html") and f != "index.html"]
    for path in (*OWN, *posts):
        if os.path.exists(f"{site}/{path}"):
            page = repo.read(f"{site}/{path}")
            if not moved(page):
                yield path, page
        else:
            yield path, None


def one(page, rule):
    """The only match of a rule, or None when there are none or several."""
    found = re.findall(rule, page, flags=re.S)
    return html.unescape(found[0]).strip() if len(found) == 1 else None


def head(path, page, home):
    """One title, one description, one main heading, and the right address as its original."""
    title, says = one(page, "<title>(.*?)</title>"), one(page, '<meta name="description" content="(.*?)">')
    named, want = one(page, '<link rel="canonical" href="(.*?)">'), f"{home}/{original(path)}"
    if not title or read.owner() not in title:
        yield "should have one title, with Pranav's name in it"
    if not says:
        yield "should have one description"
    if len(re.findall(r"<h1[ >]", page)) != 1:
        yield "should have one main heading (h1)"
    if path in LOST:
        return
    if named != want:
        yield f"names {named} as its original, not {want}"
    if says and not 50 <= len(says) <= 210:
        yield f"has a description of {len(says)} letters; 50 to 210 is good"
    if "noindex" in page.split("</head>")[0]:
        yield "tells search engines to stay away"


def data(page):
    for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', page, flags=re.S):
        try:
            json.loads(block)
        except ValueError as why:
            yield f"has data for search engines that can't be read: {why}"


def links(site, page):
    page = re.sub(r"(<script\b[^>]*>).*?</script>", r"\1", page, flags=re.S)
    for ref in sorted(set(re.findall(r'\b(?:href|src)="(/[^"/][^"]*)"', page))):
        if not read.there(site, ref):
            yield f"has a link to {ref}, which is not there"


def lists(site, home, seen):
    """The sitemap has every page once and no world; the files for robots and for AI tools are there."""
    for f in ("sitemap.xml", "robots.txt", "llms.txt"):
        if not os.path.exists(f"{site}/{f}"):
            yield f"/{f} is missing"
            return
    mapped = re.findall("<loc>([^<]*)", repo.read(site + "/sitemap.xml"))
    for u, n in collections.Counter(mapped).items():
        if n > 1:
            yield f"the sitemap has {u} twice"
        if "/remix/worlds/" in u and not u.endswith("/remix/worlds/"):
            yield f"the sitemap has a world in it: {u}"
        if not read.there(site, u.removeprefix(home)):
            yield f"the sitemap has {u}, which is not there"
    for path in seen:
        u = path.removesuffix("index.html")
        if path not in LOST and (u == original(path)) != (f"{home}/{u}" in mapped):
            yield f"the sitemap {'is without' if u == original(path) else 'should be without'} /{u}"
    if read.owner() not in repo.read(site + "/llms.txt"):
        yield "llms.txt does not say whose site this is"


def whose(site, seen):
    """The files that belong to no world say whose they are as well, and so do the pages made from them."""
    worlds = tuple(f"_redesign/{n}/" for n in repo.worlds())
    yield from notice.faults((path, text) for path, text in notice.everything() if not path.startswith(worlds))
    for path in seen:
        if notice.MARK not in repo.read(f"{site}/{path}"):
            yield f"/{path} is without the line that says whose it is"


def faults(site):
    """Everything that is wrong with the shared pages: a list of (check, where, what)."""
    out, home, titles = [], address(), collections.defaultdict(list)
    seen = []
    for path, page in pages(site):
        at = "/" + path.removesuffix("index.html")
        if page is None:
            out.append(("shared pages", "", f"{at} is missing"))
            continue
        seen.append(path)
        titles[one(page, "<title>(.*?)</title>")].append(path)
        old_post = path.startswith(("blog/2", "remix/blog/2"))  # Pranav's words and pictures from years ago: only our part of the page counts
        found = [*head(path, page, home), *data(page), *([] if old_post else links(site, page))]
        out += [("shared pages", "", f"{at} {what}") for what in found]
    out += [("shared pages", "", f"{' and '.join(where)} have the same title") for title, where in titles.items() if title and len({original(p) for p in where} - {*LOST}) > 1]
    out += [("licence", "", what) for what in whose(site, seen)]
    return out + [("shared pages", "", what) for what in lists(site, home, seen)]

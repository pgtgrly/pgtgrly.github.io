# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Which files a world really loads: follows its page to scripts and styles, and those to everything they ask for."""
import os
import re

from . import repo

IMPORT = re.compile(r"""(?:\bfrom\s*|\bimport\s*\(?\s*|new URL\(\s*|new Worker\(\s*(?:new URL\(\s*)?|\burl\(\s*)["'`]?([^"'`)\s]+\.(?:js|mjs|css|json|svg|woff2|wasm|glsl))["'`)]""")
QUOTED = re.compile(r"""["'`]([^"'`\s<>{}]+\.(?:js|mjs|css|json|svg|woff2))["'`]""")
STATIC = re.compile(r"""\b(?:from\s*|import\s*)["']([^"']+)["']""")


def find(name, path):
    """A file as the page names it, in the world's own folder or in one of the shared ones."""
    for top in (name, *repo.SHARED):
        at = os.path.normpath(f"{repo.SRC}/{top}/{path}")
        if os.path.isfile(at):
            return at
    return None


def asks(name, path, text):
    """The addresses in one file, as paths from the site's root, and whether each one is certain to be a file."""
    here = os.path.dirname(path)
    certain = set(IMPORT.findall(text)) if not path.endswith(".html") else set()
    for ref in certain | set(QUOTED.findall(text)):
        if re.match(r"https?:|data:|//", ref):
            continue
        to = ref.lstrip("/") if ref.startswith("/") else os.path.normpath(f"{here}/{ref}")
        yield to, ref in certain and "$" not in ref


def entries(name):
    """What the page and its look.yml ask for directly."""
    look = repo.look(name)
    listed = look.get("modules") or []
    yield from (f"assets/site/{m}.js" for m in ([listed] if isinstance(listed, str) else listed))
    yield from (f"assets/site/type/{f}" for f in look.get("type") or [])
    yield from ("assets/site/site.css", "assets/site/type/type.css", "assets/site/tune.js", "assets/site/og.jpg", "assets/site/icon.svg", "assets/site/icon.png")
    if look.get("kit"):
        yield "assets/site/scene.js"
    for part in ("index.html", "_includes/inner-top.html", "_includes/inner-end.html"):
        yield part


def walk(name):
    """Every file the world uses, and what it asks for that is not there."""
    seen, missing, todo = set(), [], [(e, None) for e in entries(name)]
    while todo:
        path, asked_by = todo.pop()
        at = find(name, path)
        if at is None:
            if asked_by:
                missing.append((path, asked_by))
            continue
        if at in seen:
            continue
        seen.add(at)
        if at.endswith((".js", ".mjs", ".css", ".html")) and ".min." not in at:
            text = re.sub(r"/\*.*?\*/|(?<![:'\"`\\])//[^\n]*", "", repo.read(at), flags=re.S)
            todo += [(to, path if sure else None) for to, sure in asks(name, path, text)]
    return seen, missing


def unused(name):
    """Scripts, styles and fonts in the world's folder that nothing loads."""
    used, _ = walk(name)
    top = f"{repo.SRC}/{name}/assets/site"
    code = [f for f in repo.files(top) if f.endswith((".js", ".mjs", ".css", ".woff2", ".svg", ".json"))]
    return [f for f in sorted(code) if f"{top}/{f}" not in used]

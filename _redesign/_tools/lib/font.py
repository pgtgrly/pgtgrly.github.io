# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Gives a world a typeface of its own.

    worlds font mill "Schibsted Grotesk"         one file with every weight, if there is one, or 400 and 700
    worlds font mill "Vollkorn" 400 700          these weights
    worlds font mill "Vollkorn" 400 --italic     the slanted one

It fetches a free typeface (from Fontsource, on npm), keeps the letters this site can need, and puts the file, its licence
and the lines for type.css in the world's assets/site/type/. Names of typefaces: https://fontsource.org. Two families for
one world at most, and one that no other world has.
"""
import io
import json
import os
import re
import tarfile
import tempfile
import urllib.request

from . import letters, notice, repo, table

RULE = """@font-face {{
  font-family: '{family}';
  src: url('/assets/site/type/{file}') format('woff2');
  font-weight: {weight};
  font-style: {style};
  font-display: swap;
}}
"""


def package(kind, slug):
    """Fetches a typeface's package and gives back its files in memory, or None when there is no such one."""
    address = f"https://registry.npmjs.org/@{kind}%2f{slug}"
    try:
        with urllib.request.urlopen(address, timeout=30) as r:
            about = json.load(r)
        with urllib.request.urlopen(about["versions"][about["dist-tags"]["latest"]]["dist"]["tarball"], timeout=60) as r:
            packed = r.read()
    except urllib.error.HTTPError:
        return None
    except OSError as why:
        repo.stop(f"The typeface could not be fetched: {why}")
    with tarfile.open(fileobj=io.BytesIO(packed)) as tar:
        wanted = lambda n: n.endswith("LICENSE") or n.endswith(".woff2") and "-latin-" in n and "latin-ext" not in n
        return {os.path.basename(m.name): tar.extractfile(m).read() for m in tar.getmembers() if m.isfile() and wanted(m.name)}


def sources(slug, weights, style):
    """The files to cut: (name of the new file, its bytes, the weights it covers), and the licence."""
    whole = package("fontsource-variable", slug) if len(weights) != 1 else None
    one = whole and whole.get(f"{slug}-latin-wght-{style}.woff2")
    if one:
        return [("", one, None)], whole["LICENSE"]
    single = package("fontsource", slug)
    if not single:
        repo.stop(f"There is no typeface called {slug} at https://fontsource.org")
    out = []
    for w in weights or [400, 700]:
        data = single.get(f"{slug}-latin-{w}-{style}.woff2")
        if data:
            out.append((f"-{w}", data, str(w)))
        else:
            has = sorted({m[1] for f in single if (m := re.search(rf"-latin-(\d+)-{style}", f))})
            print(f"There is no {w} {style}. It has: {', '.join(has) or 'none of these'}")
    return out, single["LICENSE"]


def covers(path):
    """The weights a file with all of them goes through, as CSS writes it."""
    _, font = letters.tools()
    axis = next(a for a in font(path)["fvar"].axes if a.axisTag == "wght")
    return f"{int(axis.minValue)} {int(axis.maxValue)}"


def add(world, family, weights=(), italic=False):
    slug, style = re.sub(r"[^a-z0-9]+", "-", family.lower()).strip("-"), "italic" if italic else "normal"
    folder = f"{repo.SRC}/{world}/assets/site/type"
    files, licence = sources(slug, list(weights), style)
    css = f"{folder}/type.css"
    rules = repo.read(css) if os.path.exists(css) else "/* This world's own type. The licences are beside the files. */\n"
    for end, data, weight in files:
        name = f"{slug}{end}{'-italic' if italic else ''}.woff2"
        with tempfile.NamedTemporaryFile(suffix=".woff2") as raw:
            raw.write(data)
            raw.flush()
            os.makedirs(folder, exist_ok=True)
            size = letters.cut(raw.name, f"{folder}/{name}", letters.LATIN)
        if name not in rules:
            rules += RULE.format(family=family, file=name, weight=weight or covers(f"{folder}/{name}"), style=style)
        print(f"{name}, {table.kb(size)}")
    repo.write(css, notice.stamp(css, rules))
    repo.write(f"{folder}/{slug}-LICENSE.txt", licence.decode())
    return [f"{slug}{end}{'-italic' if italic else ''}.woff2" for end, _, _ in files]


def run(args):
    italic, args = "--italic" in args, [a for a in args if a != "--italic"]
    if len(args) < 2:
        repo.stop(__doc__.strip())
    (world, family, *weights) = args
    repo.pick([world])
    letters.tools()
    new = add(world, family, [int(w) for w in weights if w.isdigit()], italic)
    if new:
        print(f"Now name it: --body: '{family}', … in {world}/assets/site/site.css, and type: [{new[0]}] in {world}/_data/look.yml.")
    return 0 if new else 1

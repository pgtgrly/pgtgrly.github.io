# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Typefaces: which letters a font file needs, and cutting it down to them. Uses fontTools, which is only needed here."""
import os

from . import repo

GET = "fontTools is missing. It cuts typefaces. Get it with: pip3 install fonttools brotli"

# what Pranav's words can ever need: English, names with accents, and the marks around them
LATIN = "".join(map(chr, range(32, 127))) + (
    "\u00a0éèêëáàâäåãçíìîïñóòôöõøúùûüýÿÉÈÊËÁÀÂÄÅÃÇÍÌÎÏÑÓÒÔÖÕØÚÙÛÜÝßæÆœŒ¡¿‘’“”«»\u2013\u2014…·•×÷±°©®™€£¥§¶†‡←→↑↓−′″¼½¾"
)


def tools():
    try:
        import brotli  # noqa: F401  (woff2 needs it)
        from fontTools import subset
        from fontTools.ttLib import TTFont
    except ImportError:
        repo.stop(GET)
    return subset, TTFont


def installed():
    try:
        tools()
    except SystemExit:
        return False
    return True


def has(path):
    """The letters in a font file."""
    _, font = tools()
    return {chr(c) for c in font(path).getBestCmap()}


def cut(path, out, letters):
    """Writes a font with only these letters and gives back its size. What is left looks the same as before."""
    subset, _ = tools()
    o = subset.Options()
    o.flavor, o.layout_features, o.notdef_outline, o.hinting = "woff2", ["*"], True, False
    font = subset.load_font(path, o)
    # Keep the licence, the family and any label that STAT actually
    # points to. Firefox drops the entire table for one dangling name.
    ids = {0, 1, 2, 3, 4, 5, 6, 13, 14}
    if "STAT" in font:
        table = font["STAT"].table
        if table.DesignAxisRecord:
            ids.update(axis.AxisNameID for axis in table.DesignAxisRecord.Axis)
        if table.AxisValueArray:
            ids.update(value.ValueNameID for value in table.AxisValueArray.AxisValue)
        if hasattr(table, "ElidedFallbackNameID"):
            ids.add(table.ElidedFallbackNameID)
    o.name_IDs = sorted(ids)
    s = subset.Subsetter(o)
    s.populate(text="".join(sorted(letters)))
    s.subset(font)
    subset.save_font(font, out, o)
    return os.path.getsize(out)


def used(name):
    """Every sign that is written anywhere in a world, besides the ordinary letters."""
    signs = set(LATIN)
    for f in repo.files(f"{repo.SRC}/{name}"):
        if f.endswith((".html", ".js", ".css", ".yml")):
            signs |= set(repo.read(f"{repo.SRC}/{name}/{f}"))
    return signs

# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Add a hand-painted acute to both sizes of E in Foxtrot Showcard. Uses fonttools with Brotli."""
from pathlib import Path

from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont


def accented(font, base, scale, y):
    """Keep the existing letter's width. Leave a hair of room below the top of the type."""
    glyph = base + 'acute'
    width, left = font['hmtx'][base]
    shapes = font.getGlyphSet()
    pen = T2CharStringPen(width, shapes)
    shapes[base].draw(TransformPen(pen, (1, 0, 0, scale, 0, 0)))

    # A broad stroke running up to the right, softer on the two cut ends.
    mid = width // 2
    pen.moveTo((mid - 91, y + 15))
    pen.curveTo((mid - 90, y + 2), (mid - 59, y - 8), (mid - 26, y + 4))
    pen.lineTo((mid + 115, y + 69))
    pen.curveTo((mid + 148, y + 85), (mid + 135, y + 127), (mid + 96, y + 137))
    pen.curveTo((mid + 54, y + 149), (mid + 37, y + 142), (mid + 11, y + 117))
    pen.lineTo((mid - 79, y + 39))
    pen.curveTo((mid - 90, y + 31), (mid - 92, y + 24), (mid - 91, y + 15))
    pen.closePath()

    cff = font['CFF '].cff
    face = cff.topDictIndex[0]
    strings = face.CharStrings
    outline = pen.getCharString(face.Private, cff.GlobalSubrs)
    if glyph in strings:
        strings[glyph] = outline
    else:
        strings.charStrings[glyph] = len(strings.charStringsIndex)
        strings.charStringsIndex.append(outline)
        face.charset.append(glyph)
    font['hmtx'][glyph] = (width, left)
    for table in font['cmap'].tables:
        if table.isUnicode():
            table.cmap[ord('é' if base == 'e' else 'É')] = glyph


if __name__ == '__main__':
    path = Path(__file__).resolve().parents[1] / 'assets/site/type/showcard.woff2'
    with TTFont(path, recalcTimestamp=False) as font:
        accented(font, 'e', 1, 665)
        accented(font, 'E', 0.91, 711)
        font['maxp'].numGlyphs = len(font.getGlyphOrder())
        font['head'].yMax = 854
        font.save(path)

# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
# python3 build.py : the three cuts as letters.json files; makefont.py turns each into a font file
# "Plate Proof": letters with thick uprights and hair-thin serifs, as a banknote engraver cuts them. In the cut for titles
# every thick stroke is opened up: an outline, a white line, and inside it the ruled lines that stand for grey.
from pen import *
from roman import Roman, CAP
from spacing import make
def opened(g, rim=24, gap=9, pitch=34, line=27):
    inside = g.buffer(-(rim + gap), 4); lines = []
    if inside.is_empty: return g
    x0, y0, x1, y1 = inside.bounds; y = math.floor(y0 / pitch) * pitch
    while y < y1:
        lines.append(box(x0 - 5, y, x1 + 5, y + line * (1.2 - .3 * (y / CAP)))); y += pitch # darker towards the foot
    core = inside.intersection(unary_union(lines)); core = unary_union([q for q in getattr(core, 'geoms', [core]) if q.area > 260])
    hollow = g.buffer(-rim, 4)
    hollow = unary_union([q for q in getattr(hollow, 'geoms', [hollow]) if q.area > 900 and not q.buffer(-gap).is_empty])
    return g.difference(hollow).union(core)
def wider(G, k): return {c: affinity.scale(g, k, 1, origin=(0, 0)) for c, g in G.items()}
if __name__ == '__main__':
    make({c: soft(g, 1.6) for c, g in Roman(T=106, t=27, tl=88).glyphs().items()}, 'Plate Proof', 'Regular', 'plate-proof-400.json', base=62)
    make({c: soft(g, 1.6) for c, g in Roman(T=142, t=27, tl=122).glyphs().items()}, 'Plate Proof', 'Bold', 'plate-proof-700.json', base=58)
    make({c: opened(soft(g, 1)) for c, g in wider(Roman(T=172, t=27, tl=146).glyphs(), 1.05).items()}, 'Plate Proof Open', 'Regular', 'plate-proof-open.json', base=60)

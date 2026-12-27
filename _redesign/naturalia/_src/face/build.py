# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
# letters.json for one style. Side bearings are measured from the drawn shape; kerning from the gap between the shapes.
import sys, json, math
import numpy as np
from pen import *
def bearings(c, g, base=52): # how much air on each side: straight sides most, round ones less, slanting ones hardly any
    x0, y0, x1, y1 = g.bounds; out = []
    for s in (0, 1):
        # the mean distance of the side from its furthest point, between the baseline and the top of the letter
        lo, hi = max(0, y0), min(y1, 690); d = []
        for k in range(24):
            y = lo + (hi - lo) * (k + .5) / 24; h = g.intersection(LineString([(x0 - 9, y), (x1 + 9, y)]))
            if h.is_empty: d.append(110); continue
            b = h.bounds; d.append(min(110, (b[0] - x0) if s == 0 else (x1 - b[2])))
        out.append(base - .52 * (sum(d) / len(d)))
    return out
def sides(g, step=20):
    P = {}
    for y in range(-220, 740, step):
        h = g.intersection(LineString([(-500, y), (1700, y)]))
        if not h.is_empty: P[y] = (h.bounds[0], h.bounds[2])
    return P
def make(G, family, style, out, base=60, slant=0, space=246, wear=None, kernable='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,’‘“”-0123456789'):
    glyphs = {}; W = {}; sh = {}
    for c, g in G.items():
        up = affinity.skew(g, -slant, 0, origin=(0, 215)) if slant else g # measured standing
        up = up if not slant else up
        l, r = bearings(c, up, base + 10 if c.isupper() else base if c.isalnum() else base * .85); x0, _, x1, _ = up.bounds; tail = 0
        if c == 'Q': x1 = 640
        if c == '1': l, r = 47, 58
        if c in 'J': x0 = 20
        if c == 'j': x0 = 60
        dx = l - x0; w = x1 - x0 + l + r; m = affinity.translate(g, dx, 0); glyphs[c] = {'width': round(w), 'd': outline(wear(m) if wear else m)}; W[c] = w; sh[c] = sides(affinity.translate(up, dx, 0))
    kern = {}
    def gap(a, b): # a soft minimum of the distances at each height
        A, B = sh[a], sh[b]; ds = []
        for y in A:
            for yy in (y - 20, y, y + 20):
                if yy in B: ds.append(W[a] - A[y][1] + B[yy][0])
        if len(ds) < 6: return None
        ds = sorted(ds); near = ds[0]; ds = [min(d, near + 120) for d in ds]; return .5 * near + .5 * sum(ds) / len(ds)
    ref = {k: gap(*k) for k in ('nn', 'HH')}; goal = ref['nn']; print('gap', ref)
    for a in kernable:
        for b in kernable:
            if a not in sh or b not in sh or (a.isdigit() and b.isdigit()): continue
            d = gap(a, b)
            if d is None: continue
            o = goal - d if not (a.isupper() and b.isupper()) else (ref['HH']) - d; o = max(-105, min(22, o * .8))
            if a in 'QR' : o = max(o, -6)
            if abs(o) > 11: kern[a + b] = round(o)
    json.dump({'family': family, 'style': style, 'unitsPerEm': 1000, 'weight': 700 if style == 'Bold' else 400, 'ascent': 790, 'descent': -250, 'glyphs': {**glyphs, ' ': {'width': space, 'd': ''}}, 'kern': kern}, open(out, 'w', encoding='utf-8')); print(style, len(glyphs), 'letters', len(kern), 'pairs')
if __name__ == '__main__':
    which = sys.argv[1]
    if which == 'title': # the cut for titles: a fine line follows every letter on the side away from the light
        from roman import Roman; G = {c: soft(g) for c, g in Roman(T=92, t=30).glyphs().items() if c not in '@#$%<>[]|_=+'}
        def shaded(g): line = affinity.translate(g, 27, -21).difference(g.buffer(13, 12)); return unary_union([g, line.buffer(-3.2).buffer(3.2, 6)])
        make(G, 'Taille Douce', 'Bold', 'title.json', base=66, wear=shaded)
    elif which == 'roman':
        from roman import Roman; make({c: soft(g) for c, g in Roman().glyphs().items()}, 'Taille Douce', 'Regular', 'roman.json')
    else:
        from italic import Italic; make({c: soft(g, 2.4) for c, g in Italic().glyphs().items()}, 'Taille Douce', 'Italic', 'italic.json', base=46, slant=14.5, space=236)

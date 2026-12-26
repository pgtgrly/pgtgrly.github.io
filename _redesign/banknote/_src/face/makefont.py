#!/usr/bin/env python3
# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""makefont.py <letters.json> <out.woff2> : a real font file from outlines you drew.
letters.json: { "family": "Croupier", "unitsPerEm": 1000, "ascent": 800, "descent": -200,
                "glyphs": { "A": { "width": 620, "d": "M0 0L300 700L600 0Z …" }, … }, "kern": { "AV": -60 } }
Outlines are SVG path data with y going UP from the baseline; outer shapes and holes must run opposite ways round."""
import sys, json
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.svgLib.path import parse_path
from fontTools.agl import UV2AGL
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
J = json.load(open(sys.argv[1], encoding='utf-8')); up = J.get('unitsPerEm', 1000); G = J['glyphs']; nm = lambda c: UV2AGL.get(ord(c), f'uni{ord(c):04X}'); names = {c: nm(c) for c in G}
G.setdefault(' ', {'width': up * 0.28, 'd': ''}); names[' '] = 'space'; names.setdefault('\u00a0', 'space'); order = ['.notdef'] + sorted({n for n in names.values()})
fb = FontBuilder(up, isTTF=False); fb.setupGlyphOrder(order); fb.setupCharacterMap({ord(c): n for c, n in names.items()}); cs, m = {}, {}
def pen(w, d):
    p = T2CharStringPen(w, None)
    if d: parse_path(d, p)
    return p.getCharString()
cs['.notdef'] = pen(up * 0.5, f'M50 0L50 {up * .7}L{up * .45} {up * .7}L{up * .45} 0Z'); m['.notdef'] = (round(up * 0.5), 0)
for c, g in G.items(): cs[names[c]] = pen(round(g['width']), g['d']); m[names[c]] = (round(g['width']), 0)
fam = J['family']; fb.setupCFF(fam.replace(' ', ''), {'FullName': fam}, cs, {}); fb.setupHorizontalMetrics(m); a, d = J.get('ascent', up * 0.8), J.get('descent', -up * 0.2); fb.setupHorizontalHeader(ascent=round(a), descent=round(d))
fb.setupNameTable({'familyName': fam, 'styleName': J.get('style', 'Regular'), 'copyright': J.get('copyright', 'Drawn for pranavgarg.in')}); fb.setupOS2(sTypoAscender=round(a), sTypoDescender=round(d), usWinAscent=round(a), usWinDescent=round(-d), usWeightClass=J.get('weight', 400)); fb.setupPost()
if J.get('kern'): addOpenTypeFeaturesFromString(fb.font, 'feature kern {\n' + ''.join(f'  pos {names[k[0]]} {names[k[1]]} {round(v)};\n' for k, v in J['kern'].items() if k[0] in names and k[1] in names) + '} kern;')
fb.font.flavor = 'woff2'; fb.save(sys.argv[2]); print(f'{fam}: {len(G)} letters ->', sys.argv[2])

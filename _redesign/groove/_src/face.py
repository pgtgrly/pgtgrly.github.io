# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Makes type/runout-600.woff2, the face of the headings, out of letters.js: the same strokes, drawn with one broad pen.
python3 _src/face.py <makefont.py>    (makefont.py packs outlines into a font file)"""
import json, subprocess, sys, tempfile
import numpy as np

UP, PEN, CELL = 700, 0.074, 0.011  # units to a capital, half the width of the pen, how finely the outline is felt for
letters = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import * as L from './assets/site/letters.js'; console.log(JSON.stringify(Object.fromEntries(L.all.map((c) => [c, L.strokes(c, 14)]))))"], capture_output=True, text=True, check=True).stdout)


def far(list_, X, Y):
    """how far every spot is from the nearest stroke"""
    d = np.full(X.shape, 9.0)
    for ax, ay, bx, by in list_:
        vx, vy = bx - ax, by - ay
        h = np.clip(((X - ax) * vx + (Y - ay) * vy) / (vx * vx + vy * vy or 1), 0, 1)
        d = np.minimum(d, np.hypot(X - ax - vx * h, Y - ay - vy * h))
    return d


def outline(f, xs, ys):
    """walks round everything where f < 0, with the inside always on the same hand"""
    edge, nxt = {}, {}
    def cross(a, b):
        k = (a, b) if a < b else (b, a)
        if k not in edge:
            (i, j), (m, n) = k
            t = f[j, i] / (f[j, i] - f[n, m])
            edge[k] = (xs[i] + (xs[m] - xs[i]) * t, ys[j] + (ys[n] - ys[j]) * t)
        return k
    for j in range(len(ys) - 1):
        for i in range(len(xs) - 1):
            c = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
            s = [f[q[1], q[0]] < 0 for q in c]
            if all(s) or not any(s):
                continue
            ins = [cross(c[k], c[(k + 1) % 4]) for k in range(4) if not s[k] and s[(k + 1) % 4]]
            outs = [cross(c[k], c[(k + 1) % 4]) for k in range(4) if s[k] and not s[(k + 1) % 4]]
            if len(ins) == 1:
                nxt[outs[0]] = ins[0]
            else:  # two corners that only touch: keep them apart
                for o in outs:
                    k = [n for n in range(4) if cross(c[n], c[(n + 1) % 4]) == o][0]
                    nxt[o] = [n for n in ins if n == cross(c[k - 1], c[k])][0]
    loops = []
    while nxt:
        a = next(iter(nxt)); loop = []
        while a in nxt:
            loop.append(edge[a]); a = nxt.pop(a)
        loops.append(loop)
    return loops


def thin(p, slack=0.0012):
    """leaves out the points that a straight line does without"""
    p = np.array(p); keep = {0, len(p) // 2}
    def go(a, b):
        if b - a < 2: return
        q = p[a + 1:b]; v = p[b % len(p)] - p[a]; n = np.hypot(*v) or 1
        d = np.abs(v[0] * (q[:, 1] - p[a][1]) - v[1] * (q[:, 0] - p[a][0])) / n; k = int(d.argmax())
        if d[k] > slack: keep.add(a + 1 + k); go(a, a + 1 + k); go(a + 1 + k, b)
    go(0, len(p) // 2); go(len(p) // 2, len(p))
    return p[sorted(keep)]


glyphs = {}
for c, g in letters.items():
    side = 0.115 if c.isupper() or c.isdigit() else 0.1
    xs = np.arange(-0.2, g['wide'] + 0.2, CELL); ys = np.arange(-0.42, 1.16, CELL); X, Y = np.meshgrid(xs, ys)
    d = ''
    for loop in outline(far(g['list'], X, Y) - PEN, xs, ys):
        q = [(round((x + side) * UP), round(y * UP)) for x, y in thin(loop)]
        d += 'M' + 'L'.join(f'{x} {y}' for x, y in q) + 'Z'
    glyphs[c] = {'width': (g['wide'] + side * 2) * UP, 'd': d}
glyphs[' '] = {'width': UP * 0.32, 'd': ''}
glyphs["'"] = glyphs['’']
kern = {'AV': -60, 'VA': -60, 'AT': -60, 'TA': -60, 'To': -55, 'Ta': -55, 'Te': -55, 'We': -30, 'Wo': -30, 'Wr': -20, 'Yo': -45, 'LT': -60, 'AW': -40, 'WA': -40, 'P.': -60, 'r.': -40, 'y.': -40, 'ry': 8}
with tempfile.NamedTemporaryFile('w', suffix='.json') as t:
    json.dump({'family': 'Runout', 'weight': 600, 'ascent': 860, 'descent': -260, 'glyphs': glyphs, 'kern': kern}, t); t.flush()
    subprocess.run([sys.executable, sys.argv[1], t.name, 'assets/site/type/runout-600.woff2'], check=True)

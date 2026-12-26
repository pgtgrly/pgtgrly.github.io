#!/usr/bin/env python3
# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""grow.py <out.json> : lets slime grow along the lines of letters.py, for makefont.py to turn into a font file.
It pools at every loose end, thins out in between, and where two lines meet the corner fills up."""
import json, math, sys
import numpy as np
from letters import letters, r

STEP = 6       # the net it is worked out on
POOL = 1.42    # how much thicker it is at a loose end
THIN = 0.84    # and in between
WEB = 58       # how far into a corner it creeps
SIDE = r + 32  # room beside each letter
MORE = 12      # and more beside a capital
FINE = 1.3     # how far a curve may be off


def length(q):
    return [0] + list(np.cumsum([math.dist(a, b) for a, b in zip(q, q[1:])]))


def loose(p, q, lines):
    """is this end of a line on no other line?"""
    return all(o is q or min(gap(p, a, b) for a, b in zip(o, o[1:])) > r * 0.8 for o in lines)


def gap(p, a, b):
    d = (b[0] - a[0], b[1] - a[1])
    k = max(0, min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2 or 1)))
    return math.dist(p, (a[0] + d[0] * k, a[1] + d[1] * k))


def thick(q, lines):
    """half the thickness at every point of a line, on a finer copy of it"""
    s = length(q)
    n = max(2, int(s[-1] / 12) + 1)
    at = np.linspace(0, s[-1], n)
    x, y = np.interp(at, s, [p[0] for p in q]), np.interp(at, s, [p[1] for p in q])
    if math.dist(q[0], q[-1]) < 1 and s[-1] > 50:  # a ring
        return x, y, r * (THIN + 0.05 + 0.05 * np.sin(at / s[-1] * 4 * math.pi + 0.6))
    if s[-1] < 2:  # a dot
        return x, y, np.full(n, r * 1.3)
    k = np.full(n, THIN)
    for end, p in ((at, q[0]), (s[-1] - at, q[-1])):
        k += (POOL - THIN if loose(p, q, lines) else 0.10) * np.exp(-((end / 74) ** 2))
    return x, y, r * k


def field(lines, x0, y0, nx, ny):
    X, Y = np.meshgrid(x0 + np.arange(nx) * STEP, y0 + np.arange(ny) * STEP)
    f = None
    for q in lines:
        x, y, t = thick(q, lines)
        d = np.full(X.shape, 1e9)
        for i in range(len(x) - 1):
            dx, dy = x[i + 1] - x[i], y[i + 1] - y[i]
            k = np.clip(((X - x[i]) * dx + (Y - y[i]) * dy) / (dx * dx + dy * dy or 1), 0, 1)
            d = np.minimum(d, np.hypot(X - x[i] - dx * k, Y - y[i] - dy * k) - (t[i] + (t[i + 1] - t[i]) * k))
        if f is None:
            f = d
        else:
            h = np.maximum(WEB - np.abs(f - d), 0) / WEB
            f = np.minimum(f, d) - h * h * WEB / 4
    # corners inside one line fill up too: soften the whole of it a little
    for _ in range(3):
        f[1:-1, 1:-1] = (f[1:-1, 1:-1] * 4 + f[:-2, 1:-1] + f[2:, 1:-1] + f[1:-1, :-2] + f[1:-1, 2:]) / 8
    return f


def edges(f, x0, y0):
    """the lines where the field is nought, with the slime on their left"""
    ny, nx = f.shape
    on = f < 0
    way = {}

    def cross(a, b):
        fa, fb = f[a[1], a[0]], f[b[1], b[0]]
        k = fa / (fa - fb)
        return (round(x0 + (a[0] + (b[0] - a[0]) * k) * STEP, 3), round(y0 + (a[1] + (b[1] - a[1]) * k) * STEP, 3))

    mixed = np.argwhere((on[:-1, :-1].astype(int) + on[1:, :-1] + on[:-1, 1:] + on[1:, 1:]) % 4 != 0)
    for j, i in mixed:
        c = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
        s = [on[y, x] for x, y in c]
        go = [k for k in range(4) if s[k] and not s[(k + 1) % 4]]
        come = [k for k in range(4) if not s[k] and s[(k + 1) % 4]]
        for k in go:
            m = min(come, key=lambda o: (o - k) % 4 if len(go) == 1 else (k - o) % 4)
            a, b = cross(c[k], c[(k + 1) % 4]), cross(c[m], c[(m + 1) % 4])
            way[a] = b
    out = []
    while way:
        a, b = way.popitem()
        loop = [a]
        while b != a:
            loop.append(b)
            b = way.pop(b)
        out.append(loop)
    return [q for q in out if len(q) > 6]


def curves(q):
    """as few smooth pieces as will do"""
    p = np.array(q)
    n = len(p)
    t = np.roll(p, -2, 0) - np.roll(p, 2, 0)
    t /= np.linalg.norm(t, axis=1)[:, None]
    s = np.array(length(q + [q[0]]))

    def piece(i, j):
        a, b = p[i % n], p[j % n]
        far = (s[j % n] - s[i % n]) % s[-1] or s[-1]
        return a, a + t[i % n] * far / 3, b - t[j % n] * far / 3, b

    def off(i, j):
        a, b, c, d = piece(i, j)
        u = np.linspace(0, 1, 14)[1:-1, None]
        line = (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * b + 3 * (1 - u) * u * u * c + u ** 3 * d
        near = p[[k % n for k in range(i, j + 1)]]
        return max(np.min(np.hypot(*(near - o).T)) for o in line)

    i, d = 0, 'M%d %d' % tuple(np.round(p[0]))
    while i < n:
        j = min(n, i + 3)
        while j < n and j - i < 46 and off(i, j + 1) < FINE + STEP * 0.25:
            j += 1
        d += 'C' + ' '.join('%d %d' % tuple(np.round(o)) for o in piece(i, j)[1:])
        i = j
    return d + 'Z'


glyphs = {}
for c, (w, lines) in letters.items():
    xs, ys = [x for q in lines for x, _ in q], [y for q in lines for _, y in q]
    x0, y0 = min(xs) - 90, min(ys) - 90
    f = field(lines, x0, y0, int((max(xs) + 90 - x0) / STEP) + 1, int((max(ys) + 90 - y0) / STEP) + 1)
    side = SIDE + (MORE if c.isupper() else 0)
    glyphs[c] = {'width': w + side * 2, 'd': ''.join(curves([(x + side, y) for x, y in q]) for q in edges(f, x0, y0))}
kern = {'AV': -50, 'VA': -50, 'AT': -56, 'TA': -56, 'AY': -60, 'YA': -60, 'To': -70, 'Ta': -70, 'Te': -70, 'Tr': -40, 'Wr': -24, 'Wo': -34, 'Wa': -34, 'We': -34, 'Yo': -60, 'LT': -60, 'LY': -60, 'Fi': -10, 'Po': -20, 'Pa': -26, 'ry': 10, 'r.': -50, 'y.': -40, 'v.': -40, 'w.': -30, 'T.': -70, 'ft': -10}
json.dump({'family': 'Physarum', 'unitsPerEm': 1000, 'ascent': 860, 'descent': -240, 'copyright': 'Grown along lines for pranavgarg.in', 'glyphs': glyphs, 'kern': kern}, open(sys.argv[1], 'w'))
print(len(glyphs), 'letters')

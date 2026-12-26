# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
# A broad pen on paper, in numbers: a path, and how wide the pen is in every direction. Everything ends up as one outline with its holes.
import math, re
from shapely.geometry import Polygon, Point, MultiPolygon, LineString, box
from shapely.ops import unary_union
from shapely import affinity
def flat(d, step=7):
    t = re.findall(r'[MLCQ]|-?\d+\.?\d*', d); out = []; i = 0; cmd = None; cur = None
    def num(n):
        nonlocal i; v = [float(x) for x in t[i:i + n]]; i += n; return v
    while i < len(t):
        if t[i] in 'MLCQ': cmd = t[i]; i += 1
        if cmd == 'M': cur = tuple(num(2)); out.append(cur); cmd = 'L'
        elif cmd == 'L':
            p = tuple(num(2)); n = max(1, int(math.dist(cur, p) / step)); out += [(cur[0] + (p[0] - cur[0]) * k / n, cur[1] + (p[1] - cur[1]) * k / n) for k in range(1, n + 1)]; cur = p
        else:
            v = num(6 if cmd == 'C' else 4); a = cur
            if cmd == 'Q': q, p = v[:2], v[2:]; b = (a[0] + 2 / 3 * (q[0] - a[0]), a[1] + 2 / 3 * (q[1] - a[1])); c = (p[0] + 2 / 3 * (q[0] - p[0]), p[1] + 2 / 3 * (q[1] - p[1]))
            else: b, c, p = v[:2], v[2:4], v[4:]
            n = max(4, int((math.dist(a, b) + math.dist(b, c) + math.dist(c, p)) / step))
            for k in range(1, n + 1): s = k / n; r = 1 - s; out.append(tuple(r ** 3 * a[j] + 3 * r * r * s * b[j] + 3 * r * s * s * c[j] + s ** 3 * p[j] for j in (0, 1)))
            cur = tuple(p)
    return out
class Pen:
    def __init__(s, thick, thin, hold=17, power=1.35): s.T, s.t, s.hold, s.power = thick, thin, math.radians(hold), power
    def wide(s, dx, dy): return s.t + (s.T - s.t) * abs(math.sin(math.atan2(dy, dx) - s.hold)) ** s.power
    # ends: how wide it is where it starts and where it stops, as a part of what it would be; over: on how much of the way that wears off
    def go(s, d, ends=(1, 1), over=(.25, .25), k=1, w=None, wob=0):
        p = flat(d) if isinstance(d, str) else d; n = len(p); long = [0]
        for i in range(1, n): long.append(long[-1] + math.dist(p[i], p[i - 1]))
        L = long[-1] or 1; ws = []; dirs = []
        for i in range(n):
            a, b = p[max(0, i - 1)], p[min(n - 1, i + 1)]; dirs.append((b[0] - a[0], b[1] - a[1]))
        for i in range(n):
            u = long[i] / L; q = (w if w else s.wide(*dirs[i])) * k
            for e, o, v in ((ends[0], over[0], u), (ends[1], over[1], 1 - u)):
                if v < o: x = v / o; q *= e + (1 - e) * (x * x * (3 - 2 * x))
            ws.append(q * (1 + wob * math.sin(long[i] * .021 + p[0][0])))
        # the width must not jump where the path turns
        for _ in range(3): ws = [(ws[max(0, i - 1)] + 2 * ws[i] + ws[min(n - 1, i + 1)]) / 4 for i in range(n)]
        parts = []; side = []
        for i in range(n):
            dx, dy = dirs[i]; m = math.hypot(dx, dy) or 1; h = ws[i] / 2; side.append(((p[i][0] - dy / m * h, p[i][1] + dx / m * h), (p[i][0] + dy / m * h, p[i][1] - dx / m * h)))
        for i in range(n - 1):
            q = Polygon([side[i][0], side[i + 1][0], side[i + 1][1], side[i][1]]); parts.append(q if q.is_valid else q.buffer(0))
        for i in range(1, n - 1): parts.append(Point(p[i]).buffer(ws[i] / 2 * .985, 12)) if abs(math.atan2(dirs[i][0] * dirs[i - 1][1] - dirs[i][1] * dirs[i - 1][0], dirs[i][0] * dirs[i - 1][0] + dirs[i][1] * dirs[i - 1][1])) > .05 else None
        return unary_union(parts).buffer(.4)
    def ring(s, cx, cy, rx, ry, k=1):
        p = [(cx + rx * math.cos(a), cy + ry * math.sin(a)) for a in [i / 90 * 2 * math.pi for i in range(92)]]; return s.go(p, k=k)
def drop(x, y, r, a=0, long=1.25): return affinity.rotate(affinity.scale(Point(x, y).buffer(r, 24), 1, long), a, origin=(x, y)) # a drop of ink where a stroke ends
def poly(*p): return Polygon(p).buffer(0)
def soft(g, r=3.2): return g.buffer(r, 8).buffer(-2 * r, 8).buffer(r, 8) # what the burin cannot follow is round
def outline(g, tol=.75, turn=26): # corners stay corners, everything else runs through its points as a curve
    out = []; g = g.simplify(tol)
    for q in (g.geoms if isinstance(g, MultiPolygon) else [g]):
        if q.is_empty or q.area < 40: continue
        for r, ccw in [(q.exterior, True)] + [(h, False) for h in q.interiors]:
            c = list(r.coords)[:-1]
            if r.is_ccw != ccw: c.reverse()
            n = len(c); E = []; T = []
            for i in range(n): a, b = c[i], c[(i + 1) % n]; m = math.dist(a, b) or 1; E.append(((b[0] - a[0]) / m, (b[1] - a[1]) / m, m))
            for i in range(n):
                u, v = E[i - 1], E[i]; ang = abs(math.degrees(math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])))
                if ang > turn: T.append(None); continue
                x, y = u[0] * u[2] + v[0] * v[2], u[1] * u[2] + v[1] * v[2]; m = math.hypot(x, y) or 1; T.append((x / m, y / m))
            d = f'M{c[0][0]:.0f} {c[0][1]:.0f}'
            for i in range(n):
                j = (i + 1) % n; a, b, e = c[i], c[j], E[i]; s, t = T[i], T[j]
                if not s and not t: d += f'L{b[0]:.0f} {b[1]:.0f}'; continue
                s, t = s or e, t or e; h = e[2] / 3; d += f'C{a[0] + s[0] * h:.0f} {a[1] + s[1] * h:.0f} {b[0] - t[0] * h:.0f} {b[1] - t[1] * h:.0f} {b[0]:.0f} {b[1]:.0f}'
            out.append(d + 'Z')
    return ''.join(out)
def curve(a, q, b, n=12): return [tuple((1 - v) ** 2 * a[j] + 2 * v * (1 - v) * q[j] + v * v * b[j] for j in (0, 1)) for v in [k / n for k in range(n + 1)]]
# a thick stroke and a thin one that meet in a point. Top at y1, point at yb, x: thick, thin, point; w: how wide they are
def vee(x0, x1, xb, y1, yb, w0, w1, f=9, over=0):
    def h(x, w): m = math.hypot(x - xb, y1 - yb); return w * m / abs(y1 - yb)
    a, b = h(x0, w0), h(x1, w1); s = 1 if x0 < x1 else -1
    L, R = ((x0 - s * a / 2, y1), (xb - s * f, yb)), ((x1 + s * b / 2, y1), (xb + s * f, yb)); l = [(p[0] + s * a, p[1]) for p in L]; r = [(p[0] - s * b, p[1]) for p in R]
    # where the two inner sides meet
    u = lambda e: ((e[1][0] - e[0][0]) / (e[1][1] - e[0][1]), e[0][0], e[0][1]); k0, X0, Y0 = u(l); k1, X1, Y1 = u(r); y = (X1 - X0 + k0 * Y0 - k1 * Y1) / (k0 - k1); x = X0 + k0 * (y - Y0)
    return Polygon([L[0], L[1], R[1], R[0], r[0], (x, y), l[0]]).buffer(0)

# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
# "Long Bone": every stroke is a bone, thicker where it ends than in the middle. In the text cuts that is only a waist in each stem;
# in the cut for titles the ends have their two knuckles, and one bone lies over the next with a little daylight between them.
import math
from shapely.geometry import LineString, MultiPoint, Point
from shapely.ops import unary_union
from shapely import affinity
import strokes
square = strokes.S
strokes.S = lambda cx, cy, rx, ry, a, b, n=36, p=2.75: square(cx, cy, rx, ry, a, b, n, 2 + (p - 2) * .22)  # rounder than a road sign
strokes.far = lambda p0, p1, by=0: [p0, p1]

def turn(a, b, c):
    u, v = (b[0] - a[0], b[1] - a[1]), (c[0] - b[0], c[1] - b[1]); l = math.hypot(*u) * math.hypot(*v) or 1
    return math.degrees(math.acos(max(-1, min(1, (u[0] * v[0] + u[1] * v[1]) / l))))
def split(p): # at every sharp corner a new bone begins
    p = [q for i, q in enumerate(p) if i == 0 or math.dist(q, p[i - 1]) > .5]; out, cur = [], [p[0]]
    for i in range(1, len(p)):
        cur.append(p[i])
        if i < len(p) - 1 and turn(p[i - 1], p[i], p[i + 1]) > 40: out.append(cur); cur = [p[i]]
    return out + [cur]
def disc(p, r): return Point(p).buffer(r, 12)

class Bone(strokes.Road):
    # waist: how much thinner in the middle. knuckles: two lobes at each end. gap: the daylight where one bone lies over another
    def __init__(s, t=78, h=66, k=1.0, waist=.14, knuckles=0, gap=0): super().__init__(t, h, k); s.waist, s.knuckles, s.gap = waist, knuckles, gap
    def level(s, p): # an end that stands on a line of the alphabet touches it with its round end
        b = s.h / 2 * (1.06 if s.knuckles else 1.0); XH, CH, AS, D = 522, 700, 744, -186
        def fit(p):
            (x0, y0), (x1, y1) = p[0], p[1]; to = None
            for low in (0, D):
                if low - 45 <= y0 < low + b and y1 > y0: to = low + b
            for top in (AS, CH, XH):
                if top - b < y0 <= top + 30 and y1 < y0 and (top == CH) == (abs(y0 - CH) < 32): to = top - b
            if to is None or abs(y1 - y0) < 1e-6 or (to - y0) / (y1 - y0) > .6: return p
            k = (to - y0) / (y1 - y0); return [(x0 + (x1 - x0) * k, to)] + p[1:]
        return fit(fit(p)[::-1])[::-1]
    def one(s, l, ends):
        R = s.h / 2; n = max(8, int(l.length / 14)); D = []
        for i in range(n + 1):
            k = i / n; e = abs(2 * k - 1) ** 2.4; r = R * (1 - s.waist * (1 - e)); D.append(disc(l.interpolate(k, True), r))
        g = unary_union([MultiPoint([*a.exterior.coords, *b.exterior.coords]).convex_hull for a, b in zip(D, D[1:])])
        if s.knuckles:
            for at, to in ((0, 14), (l.length, l.length - 14)):
                p, q = l.interpolate(at), l.interpolate(to); d = math.dist(p.coords[0], q.coords[0]); u = ((p.x - q.x) / d, (p.y - q.y) / d); m = (-u[1], u[0])
                for e, big in ((1, 1), (-1, .92)):
                    c = (p.x + m[0] * e * R * .56 - u[0] * R * .12 * (e < 0), p.y + m[1] * e * R * .56 - u[1] * R * .12 * (e < 0)); g = g.union(disc(c, R * s.knuckles * big))
            g = g.buffer(R * .16).buffer(-R * .16)
        return g
    def draw(s, paths, cut=None):
        c = s.t / s.h; bones = []; b = s.h / 2
        for p in paths:
            if isinstance(p, tuple): bones.append(disc((p[0] / c, p[1] + b * 1.16), b * (1.24 if s.knuckles else 1.16))); continue
            closed = math.dist(p[0], p[-1]) < 1; parts = split(p)
            if closed and s.knuckles and len(parts) == 1: n = len(p) // 2; parts = [p[:n + 1], p[n:]]
            for q in parts:
                q = [(x / c, y) for x, y in (q if closed or len(q) < 2 else s.level(q))]
                if math.dist(q[0], q[-1]) < 1 and not s.knuckles:
                    ring = LineString(q); bones.append(ring.buffer(b * (1 - s.waist * .5))); continue
                bones.append(s.one(LineString(q), True))
        if s.gap:
            for i in range(len(bones)):
                for over in bones[i + 1:]: bones[i] = bones[i].difference(over.buffer(s.gap))
            bones = [max(getattr(g, 'geoms', [g]), key=lambda q: q.area) if g.geom_type != 'Polygon' and len(getattr(g, 'geoms', [])) else g for g in bones if not g.is_empty] if False else [g for g in bones if not g.is_empty]
            bones = [unary_union([q for q in getattr(g, 'geoms', [g]) if q.area > 900]) for g in bones]
        return affinity.scale(unary_union(bones), c, 1, origin=(0, 0)).buffer(0).simplify(.4)

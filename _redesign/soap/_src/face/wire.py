# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
# "Eyelet": letters bent from one round wire. In the cut for titles every free end is turned back into an eyelet, the way wire is finished by hand.
import math, sys, json
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
from shapely import affinity
A = lambda cx, cy, rx, ry, a, b, n=26: [(cx + rx * math.cos(math.radians(a + (b - a) * i / n)), cy + ry * math.sin(math.radians(a + (b - a) * i / n))) for i in range(n + 1)]
def S(cx, cy, rx, ry, a, b, n=30, p=2.25): # a rounder box: what a wire does when it is bent round a peg
    o = []
    for i in range(n + 1):
        t = math.radians(a + (b - a) * i / n); c, s = math.cos(t), math.sin(t); o.append((cx + rx * math.copysign(abs(c) ** (2 / p), c), cy + ry * math.copysign(abs(s) ** (2 / p), s)))
    return o
def curve(*pts, n=18): # through points, smoothly
    P = [pts[0]] + list(pts) + [pts[-1]]; o = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1:i + 3]
        for k in range(n):
            t = k / n; o.append(tuple(.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t ** 3) for j in (0, 1)))
    return o + [pts[-1]]
class Wire:
    # t: how thick the wire is. eye: radius of the eyelets, or 0
    def __init__(s, t=72, eye=0, wide=1.0): s.t, s.b, s.eye, s.k = t, t / 2, eye, wide
    def end(s, p, side): # side: 1 turns left, -1 right, at the end of the path
        if not s.eye or not side: return p
        (x0, y0), (x1, y1) = p[-min(4, len(p))], p[-1]; l = math.dist((x0, y0), (x1, y1)) or 1; dx, dy = (x1 - x0) / l, (y1 - y0) / l; r = s.eye; cx, cy = x1 - dy * r * side, y1 + dx * r * side; a = math.degrees(math.atan2(y1 - cy, x1 - cx)); return p + A(cx, cy, r, r, a, a + 330 * side, 30)[1:]
    def draw(s, paths):
        g = []
        for p in paths:
            if isinstance(p, tuple): # a dot: (x, y)
                x, y = p; g.append(Point(x, y).buffer(s.t * .74, 24) if not s.eye else Point(x, y).buffer(s.eye + s.b, 24).difference(Point(x, y).buffer(max(4, s.eye - s.b), 24))); continue
            a = b = 0
            if isinstance(p, dict): a, b, p = p.get('a', 0), p.get('b', 0), p['p']
            p = s.end(p, b); p = s.end(p[::-1], a)[::-1] if a else p; g.append(LineString(p).buffer(s.b, 20, cap_style=1, join_style=1))
        return unary_union(g).simplify(.35)
    def glyphs(s):
        b, k = s.b, s.k; H, X, U, D = 700 - b, 500 - b, 745 - b, -205 + b; e = lambda p, a=0, z=0: {'p': p, 'a': a, 'b': z}; W = lambda w: w * k; G = {}
        L = lambda *p: list(p)
        # small letters
        w = W(398); m = (b + X) / 2; ry = (X - b) / 2; o = lambda x0=0, w=w: S(x0 + w / 2, m, w / 2, ry, 0, 360, 48)
        G['o'] = [o(0, W(430))]
        G['a'] = [o(), e(curve((w, X), (w, 150), (w + 14, b + 28), (w + 72, b + 2)), 0, 1)]
        G['b'] = [o(), e(L((0, U), (0, b)), 1, 0)]
        G['d'] = [o(), e(L((w, U), (w, b)), -1, 0)]
        G['q'] = [o(), e(L((w, X), (w, D)), 0, 1)]
        G['p'] = [o(), e(L((0, X), (0, D)), 0, -1)]
        G['g'] = [o(), e(L((w, X), (w, 0)) + S(w / 2 + 8, D + 120, w / 2 - 8, 120, 0, -148, 30), 0, -1)]
        c = W(392); G['c'] = [e(S(c / 2, m, c / 2, ry, 46, 314, 40), -1, 1)]
        ew = W(416); G['e'] = [e(L((4, m - 6), (ew, m - 6)) + S(ew / 2, m, ew / 2, ry, 2, 318, 44), 0, 1)]
        fx = 96; G['f'] = [e(A(fx + 118, U - 118, 118, 118, 62, 180, 20) + [(fx, b)], -1, 0), e(L((0, X), (fx + 150, X)))]
        G['t'] = [e(L((fx, 660 - b), (fx, b + 112)) + A(fx + 112, b + 112, 112, 112, 180, 292, 18), 1, 1), e(L((0, X), (fx + 160, X)))]
        n = W(372); arch = lambda x, w: L((x, b)) + L((x, X - w * .52)) + S(x + w / 2, X - w * .52, w / 2, w * .52, 180, 0, 28) + L((x + w, b))
        G['n'] = [L((0, X), (0, b)), e(S(n / 2, X - n * .5, n / 2, n * .5, 180, 0, 28) + L((n, b)), 0, 0)]
        G['h'] = [e(L((0, U), (0, b)), 1), S(n / 2, X - n * .5, n / 2, n * .5, 180, 0, 28) + L((n, b))]
        mm = W(318); G['m'] = [L((0, X), (0, b))] + [S(x + mm / 2, X - mm * .52, mm / 2, mm * .52, 180, 0, 28) + L((x + mm, b)) for x in (0, mm)]
        G['u'] = [L((0, X), (0, b + n * .5)) + S(n / 2, b + n * .5, n / 2, n * .5, 180, 360, 28), L((n, X), (n, b))]
        G['i'] = [e(L((0, X), (0, b)), 0, 0), (0, X + 172)]
        G['l'] = [e(L((0, U), (0, b + 96)) + A(96, b + 96, 96, 96, 180, 285, 16), 1, 1)]
        G['j'] = [e(L((0, X), (0, D + 112)) + A(-112, D + 112, 112, 112, 0, -105, 16), 0, -1), (0, X + 172)]
        kw = W(330); G['k'] = [e(L((0, U), (0, b)), 1), e(L((kw - 12, X), (0, 205))), e(L((112, 283), (kw + 10, b)))]
        G['r'] = [L((0, X), (0, b)), e(S(168, X - 176, 168, 176, 180, 58, 24), 0, -1)]
        sw = W(330); G['s'] = [e(curve((sw - 8, X - 78), (sw * .72, X - 14), (sw * .46, X), (sw * .13, X - 40), (8, X - 118), (sw * .16, m + 32), (sw * .5, m), (sw * .86, m - 40), (sw, b + 116), (sw * .84, b + 34), (sw * .5, b), (sw * .22, b + 18), (0, b + 88)), -1, -1)]
        v = W(404); G['v'] = [e(L((0, X), (v / 2, b), (v, X)))]
        ww = W(610); G['w'] = [e(L((0, X), (ww * .255, b), (ww / 2, X - 40), (ww * .745, b), (ww, X)))]
        x = W(372); G['x'] = [e(L((0, X), (x, b))), e(L((x, X), (0, b)))]
        G['y'] = [L((0, X), (v / 2 + 4, b + 6)), e(L((v, X), (v * .37, D + 60)) + curve((v * .37, D + 60), (v * .29, D + 10), (v * .10, D))[1:], 0, -1)]
        z = W(346); G['z'] = [e(L((8, X), (z, X), (0, b), (z + 8, b)))]
        # capitals
        aw = W(560); G['A'] = [e(L((0, b), (aw / 2, H), (aw, b))), L((aw * .175, 235), (aw * .825, 235))]
        def bowl(w, y0, y1): r = (y1 - y0) / 2; return L((0, y1), (w - r, y1)) + S(w - r, (y0 + y1) / 2, r, r, 90, -90, 30, 2.1) + L((0, y0))
        BM = 372; G['B'] = [L((0, b), (0, H)), bowl(W(376), BM, H), bowl(W(420), b, BM)]
        cw = W(560); G['C'] = [e(S(cw / 2, 350, cw / 2, H - 350, 44, 316, 44, 2.15), -1, 1)]
        dw = W(500); G['D'] = [L((0, b), (0, H)), L((0, H), (dw - 262, H)) + S(dw - 262, 350, 262, H - 350, 90, -90, 36, 2.1) + L((0, b))]
        E = W(376); G['E'] = [L((E, H), (0, H), (0, b), (E + 8, b)), L((0, 366), (E - 46, 366))]
        G['F'] = [L((E, H), (0, H), (0, b)), L((0, 350), (E - 50, 350))]
        gw = W(580); G['G'] = [e(S(gw / 2, 350, gw / 2, H - 350, 46, 352, 48, 2.15) + L((gw, 330), (gw * .56, 330)), -1, 0)]
        hw = W(468); G['H'] = [L((0, b), (0, H)), L((hw, b), (hw, H)), L((0, 360), (hw, 360))]
        G['I'] = [L((0, b), (0, H))]
        G['J'] = [e(L((230, H), (230, b + 150)) + S(80, b + 150, 150, 150, 0, -150, 24), 0, -1)]
        K = W(430); G['K'] = [L((0, b), (0, H)), L((K, H), (0, 258)), L((132, 372), (K + 14, b))]
        G['L'] = [L((0, H), (0, b), (W(372), b))]
        M = W(610); G['M'] = [L((0, b), (0, H), (M / 2, 190), (M, H), (M, b))]
        N = W(486); G['N'] = [L((0, b), (0, H), (N, b), (N, H))]
        O = W(620); G['O'] = [S(O / 2, 350, O / 2, H - 350, 0, 360, 60, 2.12)]
        G['Q'] = [S(O / 2, 350, O / 2, H - 350, 0, 360, 60, 2.12), e(L((O * .58, 176), (O * .93, -16)), 0, 0)]
        P = W(414); G['P'] = [L((0, b), (0, H)), bowl(P, 306, H)]
        G['R'] = [L((0, b), (0, H)), bowl(P, 316, H), L((P * .46, 316), (P + 24, b))]
        q = W(430); G['S'] = [e(curve((q - 14, H - 112), (q * .74, H - 20), (q * .48, H), (q * .14, H - 52), (8, H - 160), (q * .15, 408), (q * .5, 352), (q * .86, 292), (q + 2, 178), (q * .86, b + 46), (q * .5, b), (q * .2, b + 24), (0, b + 122)), -1, -1)]
        tw = W(490); G['T'] = [L((0, H), (tw, H)), L((tw / 2, H), (tw / 2, b))]
        uw = W(468); G['U'] = [L((0, H), (0, b + uw * .5)) + S(uw / 2, b + uw * .5, uw / 2, uw * .5, 180, 360, 34) + L((uw, H))]
        G['V'] = [L((0, H), (aw * .48, b), (aw * .96, H))]
        wW = W(830); G['W'] = [L((0, H), (wW * .26, b), (wW / 2, H - 60), (wW * .74, b), (wW, H))]
        xw = W(494); G['X'] = [L((0, H), (xw, b)), L((xw, H), (0, b))]
        G['Y'] = [L((0, H), (xw / 2, 330), (xw, H)), L((xw / 2, 330), (xw / 2, b))]
        zw = W(464); G['Z'] = [L((10, H), (zw, H), (0, b), (zw + 10, b))]
        # figures, all one width
        f = W(420); G['0'] = [S(f / 2, 350, f / 2, H - 350, 0, 360, 50, 2.2)]
        G['1'] = [e(L((60, H - 128), (238, H), (238, b)))]
        G['2'] = [e(S(f / 2, H - 196, f / 2 - 6, 196, 168, -28, 30) + L((8, b), (f, b)), 1, 0)]
        r3 = (H - 300 - b) / 2; G['3'] = [e(S(f / 2 - 14, H - 150, f / 2 - 30, 150, 158, -90, 30, 2.05) + [(f * .36, H - 300)], 1), e(S(f / 2 - 10, b + r3, f / 2 - 4, r3, 90, -156, 34, 2.05), 0, -1)]
        G['4'] = [L((f * .74, b), (f * .74, H), (0, 190), (f + 14, 190))]
        G['5'] = [e(L((f - 40, H), (62, H), (34, 392)) + curve((34, 392), (f * .46, 438), (f * .88, 376), (f, 226), (f * .87, 82), (f * .47, b), (f * .14, b + 34), (0, b + 104))[1:], 0, -1)]
        G['6'] = [S(f / 2, b + 206, f / 2, 206, 0, 360, 44), e(curve((f - 60, H - 8), (f * .46, H - 88), (f * .13, 420), (0, b + 206)), -1)]
        G['7'] = [L((0, H), (f, H), (f * .3, b))]
        G['8'] = [S(f / 2, H - 152, f / 2 - 26, 152, 0, 360, 40), S(f / 2, b + 180, f / 2, 180, 0, 360, 44)]
        G['9'] = [S(f / 2, H - 206, f / 2, 206, 0, 360, 44), e(curve((60, b + 8), (f * .54, b + 88), (f * .87, 280), (f, H - 206)), -1)]
        # points and signs
        d = s.t * .74; G['.'] = [(0, d - 4)]; G[':'] = [(0, d - 4), (0, 400)]; G['…'] = [(x, d - 4) for x in (0, 190, 380)]; G['·'] = [(0, 350)]
        com = lambda x, y: L((x + 14, y + 26), (x + 8, y - 20), (x - 34, y - 104)); G[','] = [com(20, b + 18)]; G[';'] = [com(20, b + 18), (30, 400)]
        qt = lambda x, up: L((x + 24, H), (x + 18, H - 52), (x - 16, H - 132)) if up else L((x + 20, H), (x - 14, H - 80), (x - 20, H - 132)); G['’'] = [qt(20, 1)]; G['‘'] = [qt(20, 0)]; G['”'] = [qt(20, 1), qt(176, 1)]; G['“'] = [qt(20, 0), qt(176, 0)]; G["'"] = [L((0, H), (0, H - 130))]; G['"'] = [L((x, H), (x, H - 130)) for x in (0, 156)]
        G['!'] = [L((0, H), (0, 226)), (0, d - 4)]; G['?'] = [e(S(W(180), H - 172, W(176), 172, 164, -52, 28) + curve((W(180) + W(176) * .64, H - 172 - 138), (W(196), 306), (W(180), 226))[1:], 1), (W(180), d - 4)]
        G['-'] = [L((0, 268), (210, 268))]; G['–'] = [L((0, 268), (400, 268))]; G['—'] = [L((0, 268), (720, 268))]; G['_'] = [L((0, -90), (420, -90))]
        G['('] = [curve((130, U + 20), (30, 520), (0, 290), (30, 60), (130, -140))]; G[')'] = [curve((0, U + 20), (100, 520), (130, 290), (100, 60), (0, -140))]
        G['['] = [L((130, U + 10), (0, U + 10), (0, -130), (130, -130))]; G[']'] = [L((0, U + 10), (130, U + 10), (130, -130), (0, -130))]
        G['/'] = [L((0, -70), (280, U + 10))]; G['|'] = [L((0, -120), (0, U + 20))]
        G['+'] = [L((0, 320), (380, 320)), L((190, 130), (190, 510))]; G['='] = [L((0, 236), (380, 236)), L((0, 410), (380, 410))]; G['×'] = [L((0, 170), (300, 470)), L((300, 170), (0, 470))]
        G['<'] = [L((330, 520), (0, 320), (330, 120))]; G['>'] = [L((0, 520), (330, 320), (0, 120))]; G['→'] = [L((0, 290), (560, 290)), L((370, 480), (560, 290), (370, 100))]; G['←'] = [L((560, 290), (0, 290)), L((190, 480), (0, 290), (190, 100))]
        G['*'] = [L((150 + 130 * math.cos(math.radians(a)), 560 + 130 * math.sin(math.radians(a))), (150 - 130 * math.cos(math.radians(a)), 560 - 130 * math.sin(math.radians(a)))) for a in (90, 30, 150)]
        G['#'] = [L((130, b), (200, H)), L((330, b), (400, H)), L((20, 240), (490, 240)), L((40, 460), (510, 460))]
        G['&'] = [e(L((560, b), (150, 474)) + curve((150, 474), (110, 560), (160, H - 26), (258, H), (350, H - 40), (366, 560), (290, 446), (110, 330), (6, 190), (70, b + 46), (220, b), (390, b + 70), (520, 330))[1:], 0, 0)]
        G['%'] = [S(116, H - 130, 116, 130, 0, 360, 32), S(500, b + 130, 116, 130, 0, 360, 32), L((500, H), (116, b))]
        G['@'] = [S(360, 290, 130, 146, 0, 360, 36), curve((490, 436), (490, 200), (560, 150), (650, 220), (690, 340), (640, 560), (470, 690), (330, 700), (120, 600), (0, 350), (70, 60), (260, -90), (450, -100), (590, -40))]
        G['$'] = G['S'] + [L((q / 2, H + 76), (q / 2, -76))]; G['€'] = [e(S(300, 350, 250, H - 350, 50, 310, 40), 0, 0), L((0, 420), (380, 420)), L((0, 290), (360, 290))]; G['°'] = [S(110, H - 100, 96, 96, 0, 360, 28)]
        # letters with something on top
        cx = {'a': w / 2 + 10, 'e': ew / 2, 'i': 0, 'o': W(215), 'u': n / 2, 'n': n / 2, 'c': c / 2, 'E': E / 2, 'A': aw / 2, 'O': O / 2, 'U': uw / 2, 'N': N / 2, 'C': cw / 2, 'I': 0, 'y': v / 2, 'S': q / 2, 's': sw / 2, 'z': z / 2, 'Z': zw / 2}
        mark = {'´': lambda x, y: [L((x - 34, y), (x + 44, y + 118))], '`': lambda x, y: [L((x + 34, y), (x - 44, y + 118))], 'ˆ': lambda x, y: [L((x - 92, y), (x, y + 104), (x + 92, y))], 'ˇ': lambda x, y: [L((x - 92, y + 104), (x, y), (x + 92, y + 104))], '¨': lambda x, y: [(x - 88, y + 50), (x + 88, y + 50)], '˜': lambda x, y: [curve((x - 110, y + 20), (x - 56, y + 76), (x + 50, y + 26), (x + 110, y + 80))], '˚': lambda x, y: [S(x, y + 62, 58, 58, 0, 360, 26)]}
        for m_, pairs in {'´': 'aáeéiíoóuúyýAÁEÉIÍOÓUÚsśzź', '`': 'aàeèiìoòuùAÀEÈ', 'ˆ': 'aâeêiîoôuûAÂEÊ', '¨': 'aäeëiïoöuüAÄOÖUÜ', '˜': 'aãnñoõAÃNÑ', '˚': 'aåAÅ', 'ˇ': 'cčsšzžCČSŠZŽ'}.items():
            for i in range(0, len(pairs), 2):
                q0, to = pairs[i], pairs[i + 1]; low = q0.islower(); base = [p for p in G[q0] if not (q0 == 'i' and isinstance(p, tuple))]; G[to] = base + mark[m_](cx[q0], (500 if low else 700) + 84)
        for q0, to in ('cç', 'CÇ'): G[to] = G[q0] + [curve((cx[q0], b), (cx[q0] - 8, -52), (cx[q0] + 60, -96), (cx[q0] + 10, -168), (cx[q0] - 70, -164))]
        G['ß'] = [e(L((0, b), (0, U - 150)) + S(150, U - 150, 150, 150, 180, -60, 30) + curve((225, U - 280), (180, 400), (250, 330), (380, 240), (390, 110), (300, b), (190, b + 20))[1:])]
        G['©'] = [S(330, 350, 330, 330, 0, 360, 54), S(330, 350, 150, 160, 48, 312, 30)]
        return {c: s.draw(p) for c, p in G.items()}
def outline(g):
    o = []
    for p in getattr(g, 'geoms', [g]):
        for i, r in enumerate([p.exterior, *p.interiors]):
            c = list(r.coords)[:-1]; ccw = r.is_ccw
            if ccw != (i == 0): c = c[::-1]
            o.append(smooth(c))
    return ' '.join(o)
def smooth(c): # corners stay corners; everything else goes through the points as cubics
    n = len(c); d = f'M{c[0][0]:.1f} {c[0][1]:.1f}'
    def tan(i):
        a, q, b = c[i - 1], c[i], c[(i + 1) % n]; la, lb = math.dist(a, q) or 1, math.dist(q, b) or 1; u, v = ((q[0] - a[0]) / la, (q[1] - a[1]) / la), ((b[0] - q[0]) / lb, (b[1] - q[1]) / lb)
        if u[0] * v[0] + u[1] * v[1] < .82 or max(la, lb) / min(la, lb) > 5: return None
        x, y = u[0] * lb + v[0] * la, u[1] * lb + v[1] * la; l = math.hypot(x, y) or 1; return x / l, y / l
    T = [tan(i) for i in range(n)]
    for i in range(n):
        a, b = c[i], c[(i + 1) % n]; l = math.dist(a, b); u = ((b[0] - a[0]) / (l or 1), (b[1] - a[1]) / (l or 1)); p, q = T[i], T[(i + 1) % n]
        if p is None and q is None: d += f'L{b[0]:.1f} {b[1]:.1f}'; continue
        p, q = p or u, q or u; d += f'C{a[0] + p[0] * l / 3:.1f} {a[1] + p[1] * l / 3:.1f} {b[0] - q[0] * l / 3:.1f} {b[1] - q[1] * l / 3:.1f} {b[0]:.1f} {b[1]:.1f}'
    return d + 'Z'

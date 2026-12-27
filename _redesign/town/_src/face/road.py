# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
# "Ring Road": the narrow, square-shouldered letters of road signs and bus fronts, every end cut flat.
# In the cut for titles each stroke is a street seen from above, with its broken white line down the middle, and the line stops before a junction.
import math
from shapely.geometry import LinearRing, LineString, box
from shapely.ops import unary_union, substring
from shapely import affinity
def S(cx, cy, rx, ry, a, b, n=36, p=2.75): # a round letter with square shoulders
    o = []
    for i in range(n + 1):
        t = math.radians(a + (b - a) * i / n); c, s = math.cos(t), math.sin(t); o.append((cx + rx * math.copysign(abs(c) ** (2 / p), c), cy + ry * math.copysign(abs(s) ** (2 / p), s)))
    return o
def curve(*pts, n=16): # through points, smoothly
    P = [pts[0]] + list(pts) + [pts[-1]]; o = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1:i + 3]
        for k in range(n):
            t = k / n; o.append(tuple(.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t ** 3) for j in (0, 1)))
    return o + [pts[-1]]
def far(p0, p1, by=90): # a slanting stroke, longer than it needs to be: the letter is cut level afterwards
    l = math.dist(p0, p1); u = ((p1[0] - p0[0]) / l * by, (p1[1] - p0[1]) / l * by); return [(p0[0] - u[0], p0[1] - u[1]), (p1[0] + u[0], p1[1] + u[1])]
class Road:
    # t, h: how wide the streets are, upright and across. k: how wide the letters are. line: the white line, or 0
    def __init__(s, t=74, h=64, k=1.0, line=0): s.t, s.h, s.k, s.line = t, h, k, line
    def draw(s, paths, cut=None):
        c = s.t / s.h; g = []; marks = []
        for p in paths:
            if isinstance(p, tuple): x, y = p; g.append(affinity.scale(box(x - s.t * .53, y, x + s.t * .53, y + s.h * 1.14), 1 / c, 1, origin=(0, 0))); continue
            l = LineString([(x / c, y) for x, y in p]); g.append((LinearRing(l.coords) if math.dist(l.coords[0], l.coords[-1]) < 1 else l).buffer(s.h / 2, cap_style=2, join_style=2, mitre_limit=6)); marks.append(l)
        g = unary_union(g)
        if s.line:
            for j, l in enumerate(marks):
                ring = math.dist(l.coords[0], l.coords[-1]) < 1; edge = 0 if ring else s.h * .72; d, gap = 84, 60; n = max(1, round((l.length - 2 * edge + (0 if ring else gap)) / (d + gap))); one = (l.length - 2 * edge + (0 if ring else gap)) / n
                if l.length < 2 * edge + 40: continue
                for i in range(n):
                    a = edge + i * one + (gap / 2 if ring else 0); dash = substring(l, a, a + one - gap)
                    if any(dash.distance(o) < s.h * .66 for o in marks[:j]): continue # a side street
                    g = g.difference(dash.buffer(s.line / 2, cap_style=2, join_style=2, mitre_limit=3))
        g = affinity.scale(g, c, 1, origin=(0, 0))
        if cut: x0, _, x1, _ = g.bounds; g = g.intersection(box(x0 - 9, cut[0], x1 + 9, cut[1]))
        return g.buffer(0).simplify(.35)
    def glyphs(s):
        b, a, k = s.h / 2, s.t / 2, s.k; XH, CH, AS, D = 522, 700, 744, -186; X, H = XH - b, CH - b; L = lambda *p: list(p); W = lambda w: w * k; G, cuts = {}, {}; os = 7
        lo, hi = (0, XH), (0, CH); m = XH / 2; ry = m - b + os
        # small letters
        w = W(276); o = S(w / 2, m, w / 2, ry, 90, 450, 52)
        G['o'] = [S(W(288) / 2, m, W(288) / 2, ry, 90, 450, 52)]; sh = min(150, w * .62)
        G['a'] = [L((w, 0), (w, X - sh)) + S(w / 2, X - sh, w / 2, sh + os, 0, 158, 30)[1:], L((w, 300), (w * .5, 300)) + S(w * .5, (300 + b) / 2 - os / 2, w * .5, (300 - b) / 2 + os / 2, 90, 270, 30)[1:] + S(w * .5, 150, w * .5, 150 - b + os, 270, 352, 14)[1:]]
        G['b'] = [L((0, 0), (0, AS)), o]; G['d'] = [L((w, 0), (w, AS)), o]; G['p'] = [L((0, D), (0, XH)), o]; G['q'] = [L((w, D), (w, XH)), o]
        G['g'] = [L((w, XH), (w, 0)) + S(w / 2, 0, w / 2, -D - b, 0, -160, 26)[1:], o]
        cw = W(268); G['c'] = [S(cw / 2, m, cw / 2, ry, 32, 328, 44)]
        ew = W(284); G['e'] = [L((0, m - 4), (ew, m - 4)) + S(ew / 2, m, ew / 2, ry, 6, 326, 46)]
        G['f'] = [L((0, 0), (0, AS - b - 118)) + S(W(130), AS - b - 118, W(130), 118, 180, 84, 18)[1:], L((-a - 42, X), (W(150), X))]
        G['t'] = [L((0, 672), (0, b + 110)) + S(W(126), b + 110, W(126), 110 + os, 180, 276, 18)[1:], L((-a - 42, X), (W(146), X))]
        n = W(272); r = min(150, n * .6); arch = lambda x, w, r: L((x, 0), (x, X - r)) + S(x - w / 2, X - r, w / 2, r + os, 0, 180, 30)[1:]
        G['n'] = [L((0, 0), (0, XH)), arch(n, n, r)]; G['h'] = [L((0, 0), (0, AS)), arch(n, n, r)]; mm = W(248); G['m'] = [L((0, 0), (0, XH)), arch(mm, mm, r), arch(2 * mm, mm, r)]
        G['u'] = [L((n, 0), (n, XH)), L((0, XH), (0, b + r)) + S(n / 2, b + r, n / 2, r + os, 180, 360, 30)[1:]]
        dot = XH + 92; G['i'] = [L((0, 0), (0, XH)), (0, dot)]; G['l'] = [L((0, 0), (0, AS))]
        G['j'] = [L((0, XH), (0, D + b + 90)) + S(-W(110), D + b + 90, W(110), 90, 0, -94, 16)[1:], (0, dot)]
        kw = W(268); G['k'] = [L((0, 0), (0, AS)), far((kw - 6, XH), (0, 196))[0:1] + L((0, 196)), L((kw * .36, 196 + (XH - 196) * .37)) + far((kw * .36, 196 + (XH - 196) * .37), (kw + 12, 0))[1:]]; cuts['k'] = (0, AS)
        G['r'] = [L((0, 0), (0, XH)), S(W(196), X - 150, W(196), 150 + os, 180, 92, 20)]
        def snake(w, y0, y1, y2, a1=22, a2=-158): return S(w / 2, (y1 + y2) / 2, w / 2, (y2 - y1) / 2, a1, 270, 30, 2.5) + S(w / 2, (y0 + y1) / 2, w / 2, (y1 - y0) / 2, 90, a2, 30, 2.5)[1:]
        sw = W(258); G['s'] = [snake(sw, b - os, m + 4, X + os)]
        v = W(330); G['v'] = [far((0, XH), (v / 2, 0))[0:1] + L((v / 2, -10)) + far((v / 2, 0), (v, XH))[1:]]; cuts['v'] = lo
        ww = W(520); G['w'] = [far((0, XH), (ww * .25, 0))[0:1] + L((ww * .25, -10), (ww / 2, XH + 10), (ww * .75, -10)) + far((ww * .75, 0), (ww, XH))[1:]]; cuts['w'] = lo
        x = W(300); G['x'] = [far((0, XH), (x, 0)), far((x, XH), (0, 0))]; cuts['x'] = lo
        G['y'] = [far((v, XH), (v * .27, D)), far((0, XH), (v / 2 + 6, 6))[0:1] + L((v * .5, 0))]; cuts['y'] = (D, XH)
        z = W(256); G['z'] = [L((0, X), (z, X), (0, b), (z + 4, b))]; cuts['z'] = lo
        # capitals
        aw = W(420); G['A'] = [far((aw / 2, CH), (0, 0))[::-1][0:1] + L((aw / 2, CH + 26)) + far((aw / 2, CH), (aw, 0))[1:], L((aw * .16, 196), (aw * .84, 196))]; cuts['A'] = hi
        def bowl(w, y0, y1, r=None): r = min((y1 - y0) / 2, w * .62); return L((0, y1), (w - r, y1)) + S(w - r, (y0 + y1) / 2, r, (y1 - y0) / 2, 90, -90, 34, 2.6)[1:] + L((0, y0))
        BM = 372; G['B'] = [L((0, 0), (0, CH)), bowl(W(300), BM, H), bowl(W(318), b, BM)]
        C = W(344); Ry = CH / 2 - b + os; G['C'] = [S(C / 2, 350, C / 2, Ry, 28, 332, 48, 3)]
        d = W(338); G['D'] = [L((0, 0), (0, CH)), L((0, H), (d * .45, H)) + S(d * .45, 350, d * .55, H - 350, 90, -90, 40, 2.9)[1:] + L((0, b))]
        E = W(262); G['E'] = [L((E, H), (0, H), (0, b), (E + 6, b)), L((0, 362), (E - 26, 362))]; G['F'] = [L((E, H), (0, H), (0, 0)), L((0, 348), (E - 26, 348))]
        gw = W(356); G['G'] = [S(gw / 2, 350, gw / 2, Ry, 28, 344, 52, 3) + L((gw, 350), (gw * .52, 350))]
        hw = W(342); G['H'] = [L((0, 0), (0, CH)), L((hw, 0), (hw, CH)), L((0, 360), (hw, 360))]; G['I'] = [L((0, 0), (0, CH))]
        jw = W(230); G['J'] = [L((jw, CH), (jw, b + 130)) + S(jw / 2, b + 130, jw / 2, 130 + os, 0, -168, 26)[1:]]
        K = W(340); G['K'] = [L((0, 0), (0, CH)), far((K - 4, CH), (0, 236))[0:1] + L((0, 236)), L((K * .34, 394)) + far((K * .34, 394), (K + 14, 0))[1:]]; cuts['K'] = hi
        G['L'] = [L((0, CH), (0, b), (W(258), b))]
        M = W(446); G['M'] = [L((0, 0), (0, CH)), L((M, 0), (M, CH)), L((0, CH - 4), (M / 2, 226), (M, CH - 4))]; cuts['M'] = hi
        N = W(352); G['N'] = [L((0, 0), (0, CH)), L((N, 0), (N, CH)), far((0, CH), (N, 0), 40)]; cuts['N'] = hi
        O = W(360); G['O'] = [S(O / 2, 350, O / 2, Ry, 90, 450, 60, 3)]; G['Q'] = [S(O / 2, 350, O / 2, Ry, 90, 450, 60, 3), L((O * .56, 190), (O * 1.02, -40))]
        P = W(318); G['P'] = [L((0, 0), (0, CH)), bowl(P, 296, H)]; G['R'] = [L((0, 0), (0, CH)), bowl(P, 318, H), L((P * .44, 318)) + far((P * .44, 318), (P + 12, 0))[1:]]; cuts['R'] = hi
        q = W(330); G['S'] = [snake(q, b - os, 360, H + os, 24, -156)]
        tw = W(364); G['T'] = [L((0, H), (tw, H)), L((tw / 2, H), (tw / 2, 0))]
        uw = W(344); G['U'] = [L((0, CH), (0, b + 160)) + S(uw / 2, b + 160, uw / 2, 160 + os, 180, 360, 36, 2.6)[1:] + L((uw, CH))]
        G['V'] = [far((0, CH), (aw * .49, 0))[0:1] + L((aw * .49, -20)) + far((aw * .49, 0), (aw * .98, CH))[1:]]; cuts['V'] = hi
        wW = W(620); G['W'] = [far((0, CH), (wW * .25, 0))[0:1] + L((wW * .25, -14), (wW / 2, CH + 14), (wW * .75, -14)) + far((wW * .75, 0), (wW, CH))[1:]]; cuts['W'] = hi
        xw = W(384); G['X'] = [far((0, CH), (xw, 0)), far((xw, CH), (0, 0))]; cuts['X'] = hi
        G['Y'] = [far((0, CH), (xw / 2, 300))[0:1] + L((xw / 2, 300)) + far((xw / 2, 300), (xw, CH))[1:], L((xw / 2, 320), (xw / 2, 0))]; cuts['Y'] = hi
        zw = W(330); G['Z'] = [L((4, H), (zw, H), (0, b), (zw + 6, b))]; cuts['Z'] = hi
        # figures, all one width
        f = W(300); G['0'] = [S(f / 2, 350, f / 2, Ry, 90, 450, 56, 2.9)]; G['1'] = [L((f * .16, 560), (f * .58, H + 12)), L((f * .58, 0), (f * .58, CH))]; cuts['1'] = hi
        G['2'] = [S(f / 2, H - 176, f / 2, 176 + os, 166, -14, 32, 2.5) + L((4, b), (f + 4, b))]; cuts['2'] = (0, CH + os)
        y3 = 376; G['3'] = [S(f / 2 - 6, (H + y3) / 2, f / 2 - 8, (H - y3) / 2 + os, 160, -90, 32, 2.5) + L((f * .34, y3)), L((f * .4, y3)) + S(f / 2, (y3 + b) / 2, f / 2, (y3 - b) / 2 + os, 90, -162, 34, 2.5)]
        G['4'] = [L((f * .74, 0), (f * .74, CH)), L((f * .74, CH - 6), (0, 176), (f + 24, 176))]; cuts['4'] = hi
        G['5'] = [L((f - 14, H), (28, H), (14, 380)), S(f / 2, b + 206, f / 2, 206 + os, 142, -158, 40, 2.5)]
        G['6'] = [S(f / 2, b + 196, f / 2, 196 + os, 90, 450, 46, 2.6), S(f / 2, 350, f / 2, Ry, 30, 188, 34, 2.9)]
        G['7'] = [L((0, H), (f, H)) + far((f, H), (f * .28, 0))[1:]]; cuts['7'] = hi
        G['8'] = [S(f / 2, (H + 372) / 2, f / 2 - 14, (H - 372) / 2 + os, 90, 450, 42, 2.5), S(f / 2, (372 + b) / 2, f / 2, (372 - b) / 2 + os, 90, 450, 46, 2.5)]
        G['9'] = [S(f / 2, H - 196, f / 2, 196 + os, 90, 450, 46, 2.6), S(f / 2, 350, f / 2, Ry, 8, -150, 34, 2.9)]
        # points and signs
        G['.'] = [(0, 0)]; G[':'] = [(0, 0), (0, 380)]; G['…'] = [(i * W(176) + i * 20, 0) for i in range(3)]; G['·'] = [(0, 320)]
        com = lambda x, y: L((x + 6, y + s.h * 1.14), (x + 6, y + 10), (x - 40, y - 96)); G[','] = [com(0, 0)]; G[';'] = [com(0, 0), (4, 380)]
        up = lambda x: L((x, CH), (x, CH - 74), (x - 38, CH - 172)); dn = lambda x: L((x + 38, CH), (x, CH - 98), (x, CH - 172)); two = s.t + 62
        G['’'] = [up(0)]; G['‘'] = [dn(0)]; G['”'] = [up(0), up(two)]; G['“'] = [dn(0), dn(two)]; G["'"] = [L((0, CH), (0, CH - 160))]; G['"'] = [L((x_, CH), (x_, CH - 160)) for x_ in (0, two)]
        G['!'] = [L((0, CH), (0, 232)), (0, 0)]; Qx = W(276); G['?'] = [S(Qx / 2, H - 146, Qx / 2, 146 + os, 164, -54, 30, 2.5) + curve(S(Qx / 2, H - 146, Qx / 2, 146 + os, -54, -54, 1, 2.5)[0], (Qx * .52, 290), (Qx * .5, 196))[1:], (Qx / 2, 0)]
        G['-'] = [L((0, 270), (W(190), 270))]; G['–'] = [L((0, 270), (W(330), 270))]; G['—'] = [L((0, 270), (W(560), 270))]; G['_'] = [L((0, -90), (W(340), -90))]
        G['('] = [S(W(150), 300, W(150), 440, 118, 242, 26, 2.2)]; G[')'] = [S(0, 300, W(150), 440, 62, -62, 26, 2.2)]
        G['['] = [L((W(110), AS), (0, AS), (0, -130), (W(110), -130))]; G[']'] = [L((0, AS), (W(110), AS), (W(110), -130), (0, -130))]
        G['/'] = [L((0, -70), (W(250), AS))]; G['|'] = [L((0, -120), (0, AS))]
        arm = W(256)
        G['+'] = [L((-arm, 320), (arm, 320)), L((0, 320 - arm), (0, 320 + arm))]
        pl = W(300); G['='] = [L((0, 230), (pl, 230)), L((0, 410), (pl, 410))]; G['×'] = [L((0, 180), (pl * .86, 180 + pl * .86)), L((pl * .86, 180), (0, 180 + pl * .86))]
        G['<'] = [L((pl, 510), (0, 320), (pl, 130))]; G['>'] = [L((0, 510), (pl, 320), (0, 130))]; ar = W(460); G['→'] = [L((0, 290), (ar - 20, 290)), L((ar - 170, 460), (ar, 290), (ar - 170, 120))]; G['←'] = [L((20, 290), (ar, 290)), L((170, 460), (0, 290), (170, 120))]
        G['*'] = [L((120 + 126 * math.cos(math.radians(A)), 560 + 126 * math.sin(math.radians(A))), (120 - 126 * math.cos(math.radians(A)), 560 - 126 * math.sin(math.radians(A)))) for A in (90, 30, 150)]
        G['#'] = [L((W(90), 0), (W(150), CH)), L((W(260), 0), (W(320), CH)), L((0, 230), (W(390), 230)), L((W(20), 460), (W(410), 460))]
        G['&'] = [L((W(420), 0), (W(92), 480)) + curve((W(92), 480), (W(66), 570), (W(110), H - 14), (W(182), H), (W(254), H - 20), (W(276), 560), (W(214), 440), (W(80), 320), (0, 180), (W(50), b + 40), (W(170), b), (W(290), b + 56), (W(400), 330))[1:]]; cuts['&'] = (-os, CH + os)
        G['%'] = [S(W(92), H - 140, W(92), 140, 90, 450, 36), S(W(420), b + 140, W(92), 140, 90, 450, 36), L((W(410), CH), (W(102), 0))]
        G['@'] = [S(W(290), 270, W(96), 140, 90, 450, 36), curve((W(386), 410), (W(386), 190), (W(440), 140), (W(512), 200), (W(540), 330), (W(500), 540), (W(380), 660), (W(270), 676), (W(100), 580), (0, 330), (W(56), 60), (W(210), -80), (W(350), -92), (W(460), -40))]
        G['$'] = G['S'] + [L((q / 2, CH + 70), (q / 2, -70))]; G['€'] = [S(W(236), 350, W(186), Ry, 34, 326, 44, 3), L((0, 420), (W(290), 420)), L((0, 290), (W(270), 290))]; G['°'] = [S(W(80), H - 90, W(80), 90, 90, 450, 30, 2.3)]; G['₹'] = [L((0, H), (W(330), H)), L((0, 520), (W(330), 520)), L((0, H), (W(110), H)) + S(W(110), (H + 356) / 2, W(130), (H - 356) / 2, 90, -90, 30, 2.4)[1:] + L((0, 356)), L((W(40), 356), (W(280), 0))]
        # letters with something on top
        cx = {'a': w * .48, 'e': ew / 2, 'i': 0, 'o': W(144), 'u': n / 2, 'n': n / 2, 'c': cw / 2, 'E': E / 2, 'A': aw / 2, 'O': O / 2, 'U': uw / 2, 'N': N / 2, 'C': C / 2, 'I': 0, 'y': v / 2, 'S': q / 2, 's': sw / 2, 'z': z / 2, 'Z': zw / 2}
        u = s.t; mark = {'´': lambda x, y: [L((x - 24, y), (x + 40, y + 120))], '`': lambda x, y: [L((x + 24, y), (x - 40, y + 120))], 'ˆ': lambda x, y: [L((x - 86, y), (x, y + 96), (x + 86, y))], 'ˇ': lambda x, y: [L((x - 86, y + 100), (x, y + 4), (x + 86, y + 100))], '¨': lambda x, y: [(x - u * .95, y + 10), (x + u * .95, y + 10)], '˜': lambda x, y: [curve((x - 100, y + 26), (x - 48, y + 78), (x + 44, y + 28), (x + 100, y + 80))], '˚': lambda x, y: [S(x, y + 62, 54, 56, 90, 450, 26, 2.2)]}
        out = {c: s.draw(p, cuts.get(c)) for c, p in G.items()}; plain = Road(s.t, s.h, s.k)
        stem = s.draw([L((0, 0), (0, XH))])
        for m_, pairs in {'´': 'aáeéiíoóuúyýAÁEÉIÍOÓUÚsśzź', '`': 'aàeèiìoòuùAÀEÈ', 'ˆ': 'aâeêiîoôuûAÂEÊ', '¨': 'aäeëiïoöuüAÄOÖUÜ', '˜': 'aãnñoõAÃNÑ', '˚': 'aåAÅ', 'ˇ': 'cčsšzžCČSŠZŽ'}.items():
            for i in range(0, len(pairs), 2): q0, to = pairs[i], pairs[i + 1]; out[to] = unary_union([stem if q0 == 'i' else out[q0], plain.draw(mark[m_](cx[q0], (XH if q0.islower() else CH) + 56))])
        for q0, to in ('cç', 'CÇ'): out[to] = unary_union([out[q0], plain.draw([curve((cx[q0], b), (cx[q0] - 4, -52), (cx[q0] + 50, -96), (cx[q0] + 8, -160), (cx[q0] - 64, -156))])])
        out['ß'] = s.draw([L((0, 0), (0, AS - b - 130)) + S(W(130), AS - b - 130, W(130), 130, 180, -70, 30)[1:] + curve((W(176), 460), (W(150), 390), (W(220), 320), (W(290), 220), (W(290), 90), (W(210), b), (W(130), b + 10))[1:]])
        out['©'] = s.draw([S(W(280), 350, W(280), 320, 90, 450, 54, 2.3), S(W(280), 350, W(112), 150, 38, 322, 30, 2.4)]); return out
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

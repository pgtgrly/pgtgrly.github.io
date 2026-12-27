# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
from pen import *
CAP, X, ASC, DESC = 680, 440, 730, -225
class Roman:
    def __init__(s, T=90, t=31, tl=76):
        s.C, s.l = Pen(T, t), Pen(tl, t); s.T, s.t, s.tl = T, t, tl
    # an upright stroke with a waist, and its feet. b, a: how far the serifs reach to the left and right, below and above
    def up(s, x, y0, y1, w, b=None, a=None):
        n = 14; L = []; R = []
        for i in range(n + 1):
            v = i / n; y = y0 + (y1 - y0) * v; h = w / 2 * (1 - .045 * math.sin(math.pi * v)) + .9 * math.sin(v * 9 + x * .1); L.append((x - h, y)); R.append((x + h, y))
        g = [Polygon(L + R[::-1])]
        for f, y, d in ((b, y0, 1), (a, y1, -1)):
            if f: g.append(s.foot(x, y, d, w, *f))
        return unary_union(g)
    def foot(s, x, y, d, w, l, r, th=None, br=46, k=0): # a small serif that swells into its stroke
        th = (th or s.t * .7); out = []
        for side, far in ((-1, l), (1, r)):
            if not far: continue
            e = x + side * w / 2; p = [(x, y), (e + side * far * .96, y + d * 1.5), (e + side * far, y + d * th * .45), (e + side * far * .94, y + d * th * .92)]
            p += [(e + side * far * .94 * (1 - v) ** 1.9 - side * 1.5 * v + k * d * (th * .92 + br * v ** 1.7), y + d * (th * .92 + br * v ** 1.7)) for v in [i / 10 for i in range(1, 11)]] + [(x + k * d * (th + br), y + d * (th + br))]
            out.append(Polygon(p).buffer(0))
        return unary_union(out)
    def bar(s, x0, x1, y, w=None): w = w or s.t; return poly((x0, y - w / 2), (x1, y - w / 2 * 1.05), (x1, y + w / 2 * 1.05), (x0, y + w / 2))
    def beak(s, x, y, d, side, h=120, reach=20): # the end of a cross stroke: it swells, and hangs down (d -1) or stands up (d 1)
        t = s.t; p = [(x - side * 92, y - d * t / 2), (x - side * 2, y - d * t / 2), (x + side * reach, y + d * h), (x + side * (reach - 11), y + d * h)] + [(x + side * (reach - 11) - side * (100 + reach) * v ** 1.0 * (1 - .28 * math.sin(math.pi * v)), y + d * (h - (h - t / 2) * (1 - (1 - v) ** 2.3))) for v in [k / 10 for k in range(1, 11)]]
        return Polygon(p).buffer(0)
    def glyphs(s):
        T, t, C, l, up, bar, beak = s.T, s.t, s.C, s.l, s.up, s.bar, s.beak; F = (54, 54); G = {}; q, ql = C.wide(1, 0), l.wide(1, 0); top, bot = CAP - q / 2, q / 2
        # the end of C, G and S: a straight edge, from which the stroke grows. d 1: it hangs from the top, -1: it stands at the bottom; s 1: at the right
        def barb(x, y0, y1, reach, s=1, d=1): e = (x - s * reach, y1 - d * (reach * .16)); return Polygon([(x, y1), (x, y0), (x - s * 9, y0)] + curve((x - s * 9, y0), (x - s * reach * .34, y0 + (y1 - y0) * .66), (e[0], e[1] - d * t * .9))[1:] + [e, (x - s * 9, y1 - d * 14)]).buffer(0)
        def nib(x, y, h=68, w=64): return Polygon([(x, y - h), (x, y + h), (x - 10, y + h)] + curve((x - 10, y + h), (x - 18, y + t * .7), (x - w, y + t / 2))[1:] + curve((x - w, y - t / 2), (x - 18, y - t * .7), (x - 10, y - h))).buffer(0)
        u = lambda *a: unary_union([g for g in a if g is not None])
        dg = lambda x0, y0, x1, y1, w: s.C.go(f'M{x0} {y0}L{x1} {y1}', w=w)
        def cut(g, y0, y1): return g.intersection(box(-400, y0, 1600, y1))
        thin, th = t * 1.18, T * 1.02
        G['A'] = u(vee(585, 60, 322, 0, 706, th, thin, 13), bar(150, 460, 222), s.foot(60, 0, 1, thin * 1.07, 46, 56, k=.37), s.foot(585, 0, 1, th * 1.07, 56, 50, k=-.37))
        G['B'] = u(up(130, 0, CAP, T, (52, 0), (52, 0)), C.go(f'M110 {top}L300 {top}C400 {top} 440 610 440 530C440 430 370 365 270 362L130 362'), C.go(f'M130 362L300 362C430 362 500 290 500 190C500 70 415 {bot} 300 {bot}L110 {bot}'))
        G['C'] = u(C.go('M492 664C450 686 400 694 345 694C170 694 62 545 62 335C62 130 175 -12 345 -12C450 -12 535 40 584 156', (.7, .5), (.14, .25)), barb(578, 470, 700, 108))
        G['D'] = u(up(130, 0, CAP, T, (52, 0), (52, 0)), C.go(f'M110 {top}L270 {top}C480 {top} 594 530 594 345C594 150 480 {bot} 270 {bot}L110 {bot}'))
        G['E'] = u(up(130, 0, CAP, T, (52, 0), (52, 0)), bar(120, 470, CAP - t / 2), beak(470, CAP - t / 2, -1, 1), bar(130, 350, 355), nib(368, 355), bar(120, 500, t / 2), beak(500, t / 2, 1, 1, 140, 28))
        G['F'] = u(up(130, 0, CAP, T, F, (52, 0)), bar(120, 460, CAP - t / 2), beak(460, CAP - t / 2, -1, 1), bar(130, 345, 340), nib(362, 340))
        G['G'] = u(C.go('M492 664C450 686 400 694 345 694C170 694 62 545 62 335C62 130 180 -12 355 -12C450 -12 530 14 590 52', (.7, .9), (.14, .1)), barb(578, 470, 700, 108), up(560, 34, 300, T, None, (62, 54)))
        G['H'] = u(up(130, 0, CAP, T, F, F), up(550, 0, CAP, T, F, F), bar(130, 550, 352))
        G['I'] = up(130, 0, CAP, T, F, F)
        G['J'] = u(C.go(f'M210 {CAP}L210 160C210 20 160 -100 40 -120', (1, .5), (.1, .3)), s.foot(210, CAP, -1, T, 54, 54), drop(48, -104, 31, 70))
        G['K'] = u(up(130, 0, CAP, T, F, F), cut(dg(160, 290, 505, 700, thin), 0, CAP), s.foot(488, CAP, -1, thin * 1.3, 62, 50, k=.84), C.go('M262 408C360 300 420 180 510 70C560 10 620 -14 690 0', (1, .35), (.1, .35)))
        G['L'] = u(up(130, 0, CAP, T, (44, 0), F), bar(120, 490, t / 2), beak(490, t / 2, 1, 1, 160, 30))
        G['M'] = u(vee(140, 662, 404, CAP, -6, th * .98, thin, 12), cut(dg(112, 690, 98, -10, thin), 0, CAP), up(690, 0, CAP, T, F, (0, 54)), s.foot(98, 0, 1, thin, 50, 50), s.foot(118, CAP, -1, thin * 1.6, 52, 0))
        G['N'] = u(up(118, 0, CAP, thin, F, (46, 0)), up(570, 0, CAP, thin, None, F), cut(dg(100, 735, 588, -45, th), -14, CAP).intersection(box(0, -20, 588, 800)))
        G['O'] = C.ring(352, 341, 290 - T * .06, 352 - t / 2 + 4)
        G['P'] = u(up(130, 0, CAP, T, F, (52, 0)), C.go(f'M110 {top}L300 {top}C420 {top} 484 600 484 500C484 380 400 316 290 316L130 316'))
        G['Q'] = u(G['O'], C.go('M300 14C380 6 440 -62 520 -90C640 -130 770 -170 900 -112', (.4, .2), (.25, .5), k=.95))
        G['R'] = u(up(130, 0, CAP, T, F, (52, 0)), C.go(f'M110 {top}L290 {top}C410 {top} 465 610 465 515C465 400 390 345 280 345L130 345'), C.go('M245 345C356 318 372 218 425 114C470 25 508 -14 592 6', (.45, .2), (.16, .5)))
        G['S'] = u(C.go('M384 664C350 686 304 694 260 694C155 694 88 625 88 530C88 330 482 400 482 175C482 60 390 -12 275 -12C210 -12 166 0 132 20', (.7, .7), (.12, .12)), barb(462, 500, 698, 98), barb(48, 190, -14, 98, -1, -1))
        G['T'] = u(up(300, 0, CAP, T, F), bar(50, 550, CAP - t / 2), beak(550, CAP - t / 2, -1, 1, 145, 18), beak(50, CAP - t / 2, -1, -1, 145, 18))
        G['U'] = u(C.go(f'M130 {CAP}L130 230C130 60 220 -12 340 -12C474 -12 545 70 545 230L545 {CAP}', (1, thin / T), (.05, .5)), s.foot(545, CAP, -1, thin, 54, 54), s.foot(130, CAP, -1, T, 54, 54))
        G['V'] = u(vee(94, 578, 340, CAP, -12, th, thin, 12), s.foot(94, CAP, -1, th * 1.06, 50, 56, k=-.355), s.foot(578, CAP, -1, thin * 1.05, 60, 48, k=.344))
        G['W'] = u(vee(92, 478, 312, CAP, -12, th, thin, 12).intersection(box(-99, -99, 999, CAP - 24)), vee(92, 478, 312, CAP, -12, th, thin, 12).intersection(box(-99, 0, 330, CAP)), vee(456, 880, 674, CAP, -12, th, thin, 12), s.foot(92, CAP, -1, th * 1.05, 50, 52, k=-.318), s.foot(456, CAP, -1, th * 1.05, 40, 44, k=-.315), s.foot(880, CAP, -1, thin * 1.05, 60, 48, k=.298))
        G['X'] = u(cut(u(dg(92, 712, 545, -32, th), dg(70, -32, 520, 712, thin)), 0, CAP), s.foot(112, CAP, -1, th * 1.17, 50, 54, k=-.609), s.foot(526, 0, 1, th * 1.17, 54, 50, k=-.609), s.foot(89, 0, 1, thin * 1.17, 52, 60, k=.605), s.foot(501, CAP, -1, thin * 1.17, 60, 50, k=.605))
        G['Y'] = u(vee(94, 540, 312, CAP, 262, th, thin, 30), up(312, 0, 320, T, F), s.foot(94, CAP, -1, th * 1.12, 50, 54, k=-.52), s.foot(540, CAP, -1, thin * 1.12, 60, 48, k=.545))
        G['Z'] = u(cut(dg(60, -30, 500, 710, th), 0, CAP).intersection(poly((40, 0), (520, 0), (520, 680), (40, 680))), bar(75, 520, CAP - t / 2), beak(75, CAP - t / 2, -1, -1, 130, 12), bar(50, 520, t / 2), beak(520, t / 2, 1, 1, 145, 22))
        # small letters
        S, f = s.tl, (42, 42)
        def flag(x, y, w=S): return poly((x - w / 2 - 48, y - 34), (x - w / 2 - 44, y - 46), (x - w / 2 - 14, y - 40), (x - w / 2 + 2, y - 62), (x + w / 2, y - 80), (x + w / 2, y + 8), (x + w / 2 - 14, y + 8)) # an upright begins with a small slanting flag
        stem = lambda x, y1, y0=0, b=f: u(up(x, y0, y1 - 20, S, b), flag(x, y1))
        arch = lambda x, r=300, top=452: u(l.go(f'M{x} 300C{x + 40} 400 {x + 110} {top - t / 2} {x + r * .6:.0f} {top - t / 2}C{x + r - 6} {top - t / 2} {x + r} 385 {x + r} 300L{x + r} 0', (.45, 1), (.22, .1)), s.foot(x + r, 0, 1, S, *f))
        G['a'] = u(l.go('M98 338C112 420 170 436 220 436C300 436 330 390 330 310L330 92C330 30 352 6 384 6C408 6 424 20 438 40', (.6, .35), (.15, .16)), drop(104, 338, 33, 20, 1.1), l.go('M330 262C250 244 82 220 82 112C82 38 128 4 184 4C250 4 305 46 330 96', (.55, .5), (.2, .25)))
        G['b'] = u(up(110, 20, ASC - 20, S), flag(110, ASC), l.go('M110 300C150 392 205 436 262 436C372 436 440 345 440 222C440 90 360 4 248 4C190 4 140 20 110 50', (.5, .6), (.2, .2)))
        G['c'] = u(l.go('M352 340C340 405 296 436 240 436C128 436 52 345 52 216C52 86 130 4 240 4C312 4 360 40 388 98', (.6, .3), (.14, .25)), drop(350, 344, 33, -14, 1.15))
        G['d'] = u(l.go('M372 96C330 36 285 4 232 4C122 4 52 95 52 212C52 345 136 436 246 436C304 436 345 415 372 380', (.5, .6), (.2, .2)), up(372, 0, ASC - 20, S, (0, 46)), flag(372, ASC))
        G['e'] = u(bar(80, 370, 246), l.go('M386 230C384 356 328 436 236 436C128 436 52 345 52 216C52 86 134 4 246 4C318 4 366 42 398 108', (.8, .3), (.1, .25)).intersection(box(0, -40, 420, 500)))
        G['f'] = u(up(140, 0, 560, S, (34, 44)), l.go('M140 520C140 650 190 716 262 716C300 716 326 704 340 684', (1, .7), (.05, .3)), drop(332, 676, 31, 30, 1.1), bar(44, 280, X - t / 2))
        G['g'] = u(l.ring(212, 296, 126, 140), l.go('M140 176C92 152 66 126 76 92C92 52 160 58 250 52C356 45 428 8 428 -70C428 -160 330 -212 210 -212C100 -212 34 -170 34 -104C34 -52 80 -6 132 38', (.5, .5), (.1, .15), k=.86), l.go('M316 388C340 420 372 440 408 436', (.8, .9), k=.9), drop(414, 428, 28, 80, 1.1))
        G['h'] = u(up(110, 0, ASC - 20, S, f), flag(110, ASC), arch(110))
        G['i'] = u(stem(110, X + 6), drop(104, 610, 43, 0, 1.02))
        G['j'] = u(l.go('M124 420L124 -60C124 -160 84 -210 16 -212', (1, .5), (.05, .25)), flag(124, X + 6), drop(20, -196, 29, 70, 1.1), drop(118, 610, 43, 0, 1.02))
        G['k'] = u(up(110, 0, ASC - 20, S, f), flag(110, ASC), l.go('M140 190C210 260 260 320 330 424', w=t * 1.1), s.foot(340, X, -1, t * 1.25, 56, 44, k=.68), l.go('M196 258C270 190 300 110 356 48C384 18 420 4 462 14', (.9, .3), (.1, .35)))
        G['l'] = u(up(110, 0, ASC - 20, S, f), flag(110, ASC))
        G['m'] = u(stem(110, X + 6), arch(110, 278), arch(388, 278))
        G['n'] = u(stem(110, X + 6), arch(110))
        G['o'] = l.ring(236, 220, 186 - S * .05, 232 - t / 2)
        G['p'] = u(stem(110, X + 6, DESC), l.go('M110 306C150 392 205 436 262 436C372 436 440 345 440 222C440 90 360 4 248 4C190 4 140 26 110 66', (.5, .6), (.2, .2)))
        G['q'] = u(l.go('M372 96C330 36 285 4 232 4C122 4 52 95 52 212C52 345 136 436 246 436C304 436 345 415 372 380', (.5, .6), (.2, .2)), up(372, DESC, 440, S, f), poly((372, 380), (410, 380), (410, 462), (396, 462)))
        G['r'] = u(stem(110, X + 6), l.go('M110 290C140 380 190 436 258 436C284 436 306 426 318 408', (.45, .8), (.3, .2)), drop(316, 396, 34, 20, 1.1))
        G['s'] = u(l.go('M256 417C236 431 214 436 188 436C120 436 78 398 78 342C78 210 332 262 332 118C332 44 268 4 188 4C148 4 122 10 100 22', (.7, .7), (.12, .12), k=.96), barb(312, 322, 446, 70), barb(38, 126, -6, 70, -1, -1))
        G['t'] = u(l.go('M140 470L140 104C140 32 172 4 214 4C250 4 278 22 298 58', (1, .35), (.05, .22)), poly((44, X - t), (178, X - t), (178, 566), (164, 566), (128, 492), (44, X - 6)), bar(140, 288, X - t / 2))
        G['u'] = u(l.go(f'M110 440L110 160C110 50 156 4 218 4C290 4 350 60 384 150', (1, .5), (.05, .25)), flag(110, X + 6), up(386, 0, X - 14, S, (0, 46)), flag(386, X + 6))
        lw = S * 1.0; lh = t * 1.12
        G['v'] = u(vee(76, 386, 232, X, -9, lw, lh, 9), s.foot(76, X, -1, lw * 1.05, 40, 44, br=32, k=-.347), s.foot(386, X, -1, lh * 1.05, 50, 40, br=32, k=.343))
        G['w'] = u(vee(76, 338, 218, X, -9, lw, lh, 9).intersection(box(-99, -99, 999, X - 18)), vee(316, 604, 458, X, -9, lw, lh, 9), s.foot(76, X, -1, lw * 1.05, 40, 40, br=32, k=-.316), s.foot(316, X, -1, lw * 1.05, 34, 34, br=32, k=-.316), s.foot(604, X, -1, lh * 1.05, 50, 40, br=32, k=.325))
        G['x'] = u(cut(u(dg(74, 464, 390, -24, lw), dg(62, -24, 366, 464, lh)), 0, X), s.foot(89.5, X, -1, lw * 1.19, 38, 42, br=30, k=-.6475), s.foot(374.5, 0, 1, lw * 1.19, 42, 38, br=30, k=-.6475), s.foot(77, 0, 1, lh * 1.18, 40, 48, br=30, k=.623), s.foot(351, X, -1, lh * 1.18, 48, 40, br=30, k=.623))
        G['y'] = u(vee(76, 390, 236, X, -9, lw, lh, 9), l.go('M240 6C206 -100 160 -196 98 -204', w=lh), drop(84, -188, 31, 60, 1.1), s.foot(76, X, -1, lw * 1.05, 40, 44, br=32, k=-.347), s.foot(390, X, -1, lh * 1.05, 50, 40, br=32, k=.343))
        G['z'] = u(cut(dg(46, -24, 336, 464, lw), 0, X), bar(56, 352, X - t / 2), beak(56, X - t / 2, -1, -1, 88, 9), bar(38, 356, t / 2), beak(356, t / 2, 1, 1, 98, 14))
        # Lining figures for dates, chapter numbers and captions. Give one a distinct diagonal and a wide foot.
        G['0'] = l.ring(242, 340, 190, 345, k=.94)
        G['1'] = u(up(212, 0, 679, T, (102, 102)), poly((244, 680), (201, 686), (38, 554), (58, 528), (212, 608)))
        G['2'] = u(l.go('M67 531C86 635 149 678 224 678C321 678 381 609 381 521C381 359 175 216 46 37', (.7, .7), (.14, .2)), drop(76, 525, 38, 10, 1.1), poly((35, 0), (407, 0), (432, 156), (411, 156), (378, 83), (116, 75), (40, 43)))
        G['3'] = u(l.go('M60 356C84 410 130 436 186 436C258 436 300 398 300 340C300 262 230 224 136 214C260 214 336 158 336 44C336 -92 236 -200 40 -206', (.6, .35), (.12, .25)))
        G['4'] = u(up(286, -200, 440, S, (40, 40)), cut(dg(30, 10, 300, 470, lh), 10, 440), bar(30, 400, 14, t * 1.5))
        G['5'] = u(l.go('M96 228C130 252 170 262 206 262C296 262 344 196 344 98C344 -70 232 -196 50 -206', (.7, .35), (.14, .25)), poly((82, 214), (97, 214), (124, 380), (300, 380), (330, 450), (318, 456), (300, 440), (104, 440)))
        G['6'] = u(l.go('M344 690C190 640 64 480 64 250', (.4, 1), (.4, .1)), l.go('M64 250C64 90 130 4 234 4C338 4 404 88 404 204C404 318 344 394 250 394C170 394 110 350 74 280', (1, .5), (.1, .25)))
        G['7'] = u(poly((40, 300), (54, 300), (78, 366), (320, 366), (352, 398), (352, 440), (66, 440)), l.go('M334 410C260 250 180 60 164 -206', (.5, 1.1), (.4, .3)))
        G['8'] = u(l.go('M232 372C150 410 98 456 98 534C98 624 160 680 236 680C312 680 366 630 366 552C366 470 310 420 232 372C130 322 62 262 62 162C62 60 132 4 232 4C336 4 404 66 404 158C404 262 334 318 232 372', k=.92))
        G['9'] = u(l.go('M96 -210C262 -166 396 -10 396 212', (.4, 1), (.4, .1)), l.go('M396 212C396 360 330 436 228 436C124 436 58 352 58 238C58 128 120 54 212 54C290 54 350 96 386 164', (1, .5), (.1, .25)))
        # Lift the descending figures onto the baseline and keep a slight overshoot on curves.
        for c in '34579':
            g = G[c]
            _, bottom, _, top = g.bounds
            raised = affinity.translate(g, yoff=-bottom)
            G[c] = affinity.scale(raised, 1.04, CAP / (top - bottom), origin=(0, 0))
        # points and signs
        dot = lambda x, y, r=43: drop(x, y, r, 0, 1.02)
        com = lambda x, y: u(dot(x, y), l.go(f'M{x + 14} {y + 6}C{x + 48} {y - 34} {x + 24} {y - 104} {x - 34} {y - 132}', (1.3, .4), (.3, .5), w=34))
        turned = lambda g, x, y: affinity.rotate(g, 180, origin=(x, y))
        G['.'] = dot(70, 36); G[','] = com(74, 36); G[':'] = u(dot(86, 59, 51), dot(86, 379, 51)); G[';'] = u(com(78, 36), dot(78, 396)); G['·'] = dot(74, 230)
        # An apostrophe looks like a raised comma, with a clear round head and a hooked tail.
        high = u(dot(84, 648, 52), l.go('M103 657C143 595 112 540 36 504', (1.35, .6), (.36, .44), w=46))
        G['’'] = G["'"] = high
        G['‘'] = turned(high, 84, 600)
        G['”'] = G['"'] = u(high, affinity.translate(high, 150))
        G['“'] = u(G['‘'], affinity.translate(G['‘'], 150))
        G['!'] = u(dot(76, 36), l.go('M76 662L76 170', (1, .28), (.1, .95), w=84), Point(76, 662).buffer(42)); G['?'] = u(dot(190, 36), l.go('M62 560C80 650 140 696 214 696C306 696 362 640 362 558C362 440 200 400 190 190', (.7, .5), (.14, .3)), drop(70, 560, 33, 10, 1.1))
        G['-'] = bar(40, 250, 210, t * 1.5); G['–'] = bar(30, 470, 210, t * 1.3); G['—'] = bar(0, 900, 210, t * 1.3); G['/'] = l.go('M20 -120L330 740', w=t * 1.25); G['('] = l.go('M260 760C40 560 40 60 260 -160', (.4, .4), (.4, .4), k=.8); G[')'] = affinity.scale(G['('], -1, 1); G['+'] = u(bar(40, 420, 230, t * 1.3), l.go('M230 40L230 420', w=t * 1.3)); G['='] = u(bar(40, 420, 170, t * 1.2), bar(40, 420, 300, t * 1.2)); G['…'] = u(dot(70, 36), dot(230, 36), dot(390, 36)); G['_'] = bar(0, 440, -80, t); G['|'] = l.go('M60 -200L60 760', w=t * 1.2)
        G['&'] = u(C.go('M610 398C560 200 420 -14 235 -14C130 -14 58 56 58 156C58 330 380 380 380 556C380 640 340 696 276 696C206 696 162 640 162 560C162 400 380 180 520 60C580 10 640 -20 710 14', (.5, .3), (.15, .15), k=.92), bar(520, 710, 398)); G['@'] = u(C.ring(420, 270, 370, 360, .5), affinity.translate(affinity.scale(G['a'], .8, .8, origin=(0, 0)), 220, 90)); G['#'] = u(l.go('M150 40L230 640', w=t * 1.2), l.go('M320 40L400 640', w=t * 1.2), bar(60, 480, 430), bar(40, 460, 240)); G['*'] = u(*[l.go([(170 + 14 * math.cos(a), 560 + 14 * math.sin(a)), (170 + 140 * math.cos(a), 560 + 140 * math.sin(a))], (.4, 1.2), (.7, .1), w=52) for a in [math.pi / 2 + k * math.pi / 3 for k in range(6)]]); G['%'] = u(l.ring(150, 480, 110, 160, .7), l.ring(520, 170, 110, 160, .7), l.go('M150 -20L530 690', w=t))
        G['['] = u(l.go('M80 -150L80 740', w=t * 1.4), bar(66, 220, 725), bar(66, 220, -135)); G[']'] = affinity.scale(G['['], -1, 1); G['<'] = l.go('M400 440L70 230L400 20', w=t * 1.3); G['>'] = affinity.scale(G['<'], -1, 1); G['$'] = u(G['S'], l.go('M270 -100L270 780', w=t))
        acute = lambda x, y: l.go(f'M{x - 40} {y}L{x + 70} {y + 150}', (.4, 1.5), (.5, .5), w=52)
        G['é'] = u(G['e'], acute(220, 520)); G['É'] = u(G['E'], acute(280, 740)); G['è'] = u(G['e'], affinity.scale(acute(220, 520), -1, 1)); G['ü'] = u(G['u'], dot(190, 580, 38), dot(330, 580, 38)); G['ö'] = u(G['o'], dot(166, 580, 38), dot(306, 580, 38)); G['ä'] = u(G['a'], dot(150, 580, 38), dot(290, 580, 38)); G['ñ'] = u(G['n'], l.go('M160 540C200 620 260 520 330 590', (.5, .5))); G['ç'] = u(G['c'], l.go('M240 0C300 -60 270 -130 180 -130', w=t))
        return G

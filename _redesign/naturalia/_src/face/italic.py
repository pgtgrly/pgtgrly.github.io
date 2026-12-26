# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
# The leaning hand. Small letters are written, not built: a stroke comes in, goes down and runs out again. Drawn upright, then laid over.
from pen import *
from roman import Roman, CAP, X, ASC, DESC
class Italic:
    lean = 14.5
    def glyphs(s):
        R = Roman(T=80, t=28, tl=66).glyphs(); G = {}; l = Pen(68, 25, 20); hair = 27
        for c, g in R.items():
            if not (c.isalpha() and c.islower()): G[c] = affinity.scale(g, .93 if c.isalnum() else 1, 1, origin=(0, 0))
        u = lambda *a: unary_union([g for g in a if g is not None])
        go = l.go; bar = lambda x0, x1, y: go(f'M{x0} {y - 4}C{(x0 + x1) / 2} {y + 4} {(x0 + x1) / 2} {y - 4} {x1} {y + 6}', w=hair)
        ent = lambda x, y=X: go(f'M{x - 74} {y - 96}C{x - 54} {y - 44} {x - 30} {y - 14} {x + 4} {y - 12}', (.7, 1.5), (.4, .5), w=hair) # comes in
        top = lambda x, y: poly((x - 34, y - 34), (x - 34, y - 14), (x + 6, y - 4), (x + 34, y + 6), (x + 34, y - 44))
        out = lambda x, y: go(f'M{x} {y}L{x} 84C{x} 28 {x + 14} 5 {x + 38} 5C{x + 64} 5 {x + 86} 40 {x + 104} 92', (1, .4), (.03, .3)) # goes down and runs out
        stem = lambda x, y1, y0=0: go(f'M{x} {y1}L{x} {y0}', (1, .92), (.05, .3))
        arch = lambda x, r: u(go(f'M{x + 6} 110C{x + 46} 300 {x + 96} 434 {x + r - 58} 434C{x + r - 8} 434 {x + r} 392 {x + r} 336L{x + r} 250', (.3, 1), (.4, .2)))
        bowl = go('M316 392C292 424 264 435 232 435C128 435 50 316 50 178C50 66 90 5 146 5C218 5 288 130 316 268', (.6, .3), (.2, .3))
        dot = lambda x, y: drop(x, y, 37, 0, 1.02); tail = lambda x: u(go(f'M{x} {X - 20}L{x} -50C{x} -156 {x - 70} -212 {x - 160} -212C{x - 224} -212 {x - 268} -186 {x - 272} -148', (1, .6), (.03, .25)), drop(x - 262, -146, 27))
        asc = lambda x: u(ent(x, ASC), top(x, ASC - 6))
        G['a'] = u(bowl, out(318, X - 8), top(318, X - 2)); G['d'] = u(bowl, out(318, ASC - 24), asc(318)); G['q'] = u(bowl, stem(318, X - 8, DESC), top(318, X - 2), go(f'M262 {DESC + 8}L382 {DESC + 16}', w=hair)); G['g'] = u(bowl, tail(318), top(318, X - 2))
        G['b'] = u(asc(108), go(f'M108 {ASC - 24}L108 120C108 40 146 5 196 5C288 5 352 118 352 256C352 376 308 435 252 435C198 435 138 352 112 236', (1, .35), (.03, .2)))
        G['p'] = u(ent(108), top(108, X - 4), stem(108, X - 20, DESC), go(f'M40 {DESC + 4}L172 {DESC + 14}', w=hair), go('M112 230C142 352 204 435 258 435C322 435 354 368 354 262C354 116 282 5 204 5C164 5 132 24 114 60', (.35, .5), (.25, .2)))
        G['c'] = u(go('M298 362C294 408 268 435 226 435C120 435 50 316 50 182C50 72 104 5 184 5C240 5 284 38 320 98', (.5, .35), (.12, .3)), drop(292, 358, 30, -10, 1.15))
        G['e'] = u(go('M66 184C190 196 312 246 312 348C312 402 284 435 232 435C122 435 50 308 50 178C50 70 104 5 186 5C244 5 288 38 322 98', (.7, .35), (.1, .25)))
        G['o'] = u(l.ring(204, 220, 152, 214)); G['i'] = u(ent(108), top(108, X - 4), out(108, X - 20), dot(112, 606)); G['l'] = u(asc(108), out(108, ASC - 24)); G['j'] = u(ent(108), top(108, X - 4), go(f'M108 {X - 20}L108 -50C108 -156 74 -212 14 -212C-20 -212 -44 -196 -50 -168', (1, .6), (.03, .25)), drop(-42, -164, 26), dot(112, 606))
        G['n'] = u(ent(108), top(108, X - 4), stem(108, X - 20), arch(108, 214), out(322, 262)); G['m'] = u(ent(108), top(108, X - 4), stem(108, X - 20), arch(108, 206), stem(314, 262), arch(314, 206), out(520, 262)); G['h'] = u(asc(108), stem(108, ASC - 24), arch(108, 214), out(322, 262))
        G['r'] = u(ent(108), top(108, X - 4), stem(108, X - 20), go('M112 150C150 320 200 435 262 435C292 435 312 420 320 396', (.3, .7), (.4, .2)), drop(310, 390, 30, 10, 1.1))
        G['u'] = u(ent(108), top(108, X - 4), go(f'M108 {X - 20}L108 116C108 42 128 5 168 5C230 5 292 112 316 252', (1, .3), (.03, .35)), out(320, X - 8), top(320, X - 2)); G['y'] = u(ent(108), top(108, X - 4), go(f'M108 {X - 20}L108 116C108 42 128 5 168 5C230 5 292 112 316 252', (1, .3), (.03, .35)), tail(320), top(320, X - 2))
        G['f'] = u(go('M322 668C314 704 290 722 260 722C190 722 168 640 168 530L168 -50C168 -156 140 -212 84 -212C52 -212 30 -196 24 -168', (.6, .6), (.1, .1)), drop(314, 664, 28), drop(32, -166, 27), bar(72, 268, X - 14))
        G['t'] = u(go('M150 566L150 104C150 36 166 5 196 5C224 5 246 40 264 94', (.3, .35), (.2, .25)), bar(66, 254, X - 14)); G['k'] = u(asc(108), stem(108, ASC - 24), go('M112 176C176 300 240 435 308 435C348 435 358 398 340 362C316 312 236 262 168 246', (.4, .5), (.2, .2)), go('M176 246C256 240 262 150 280 74C292 26 312 5 338 5C366 5 386 42 402 92', (.4, .35), (.2, .3)))
        G['s'] = u(go('M272 368C264 414 234 435 194 435C136 435 100 400 100 350C100 252 284 224 284 122C284 48 230 5 160 5C102 5 62 32 54 82', (.5, .5), (.12, .12)), drop(266, 366, 27), drop(62, 82, 28))
        left = lambda x: go(f'M{x - 56} 350C{x - 40} 408 {x - 16} 435 {x + 10} 435C{x + 48} 435 {x + 50} 360 {x + 58} 240C{x + 64} 140 {x + 70} 60 {x + 76} 6', (.35, .8), (.25, .2)); right = lambda x: u(go(f'M{x + 74} 8C{x + 150} 90 {x + 238} 236 {x + 238} 356C{x + 238} 396 {x + 226} 424 {x + 206} 436', (1, 1.2), w=hair * 1.05))
        G['v'] = u(left(104), right(104), drop(316, 416, 28, 20, 1.1)); G['w'] = u(left(104), right(104).intersection(box(0, 0, 349, 420)), affinity.translate(u(left(104).intersection(box(98, -20, 500, 500)), right(104), drop(316, 416, 28, 20, 1.1)), 232))
        G['x'] = u(go('M48 356C64 408 88 435 120 435C180 435 188 356 204 220C218 90 236 5 290 5C318 5 342 34 360 86', (.35, .35), (.2, .2)), go('M352 398C340 424 326 435 306 435C252 435 222 330 202 220C178 96 132 5 84 5C62 5 48 16 40 36', w=hair), drop(346, 398, 28), drop(48, 42, 28))
        G['z'] = u(go('M76 344C86 396 106 418 140 416C200 412 260 392 330 432', (.4, .4), (.2, .2), k=1.0), go('M326 430C240 290 140 140 56 14', w=hair * 1.1), go('M52 12C116 74 180 56 232 26C284 -4 326 10 344 78', (.4, .4), (.2, .25)))
        acute = lambda x, y: go(f'M{x - 40} {y}L{x + 70} {y + 150}', (.4, 1.5), (.5, .5), w=46)
        for c, b, m in (('é', 'e', acute(230, 520)), ('è', 'e', affinity.scale(acute(230, 520), -1, 1)), ('ü', 'u', u(dot(150, 590), dot(280, 590))), ('ö', 'o', u(dot(140, 590), dot(270, 590))), ('ä', 'a', u(dot(150, 590), dot(280, 590))), ('ñ', 'n', go('M150 550C190 630 250 530 320 600', (.5, .5))), ('ç', 'c', go('M190 6C240 -50 220 -130 130 -130', w=hair))): G[c] = u(G[b], m)
        return {c: affinity.skew(g, s.lean, 0, origin=(0, 215)) for c, g in G.items()}

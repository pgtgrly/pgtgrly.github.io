#!/usr/bin/env python3
# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Stud: a typeface laid out of bricks. Draw or change a letter in letters.txt, then:
   python3 face.py stud.json && python3 makefont.py stud.json ../../assets/site/type/stud.woff2
Bricks lie in courses like a wall: the joint between two courses stays open by a hair, and wherever nothing sits on
a brick you see its studs."""
import json, os, sys, unicodedata

W, H = 88, 100            # one stud across, one course high
GAP, ROUND = 6, 9         # the joint between two courses, and how round a corner is
OVER = 20                 # how far a brick reaches over its neighbour, which is what holds a diagonal together
STUD_W, STUD_H = 62, 20
SIDE = 45                 # half the space between two letters

def read(path):
    rows, name = {}, None
    for line in open(path, encoding='utf-8').read().split('\n'):
        if line.startswith('= '): name = line[2:]; rows[name] = []
        elif line and name: rows[name].append(line)
    return rows

def slab(x0, y0, x1, y1, top=ROUND, foot=ROUND):
    k = 0.45
    return (f'M{x0 + foot} {y0}L{x1 - foot} {y0}C{x1 - foot * k} {y0} {x1} {y0 + foot * k} {x1} {y0 + foot}'
            f'L{x1} {y1 - top}C{x1} {y1 - top * k} {x1 - top * k} {y1} {x1 - top} {y1}'
            f'L{x0 + top} {y1}C{x0 + top * k} {y1} {x0} {y1 - top * k} {x0} {y1 - top}'
            f'L{x0} {y0 + foot}C{x0} {y0 + foot * k} {x0 + foot * k} {y0} {x0 + foot} {y0}Z')

def draw(rows, lift=0):
    d = ''
    brick = lambda x, y: 0 <= y < len(rows) and 0 <= x < len(rows[y]) and rows[y][x] == '#'
    for y, row in enumerate(rows):
        base, x = (6 - y) * H + lift, 0
        while x < len(row):
            if row[x] != '#': x += 1; continue
            end = x
            while end < len(row) and row[end] == '#': end += 1
            top = base + H - GAP
            d += slab(SIDE + x * W - OVER, base, SIDE + end * W + OVER, top)
            for s in range(x, end):
                if brick(s, y - 1): continue
                mid = SIDE + s * W + W / 2
                d += slab(mid - STUD_W / 2, top - 2, mid + STUD_W / 2, top + STUD_H, 6, 1)
            x = end
    return d

here = os.path.dirname(os.path.abspath(__file__))
rows = read(os.path.join(here, 'letters.txt'))
letter = lambda r, lift=0: {'width': len(r[0]) * W + 2 * SIDE, 'd': draw(r, lift)}
glyphs = {c: letter(r) for c, r in rows.items()}
glyphs[' '] = {'width': 3 * W + SIDE, 'd': ''}

# letters with marks, for the names of people and places
MARK = {'\u0301': ['..#', '.#.'], '\u0300': ['#..', '.#.'], '\u0302': ['.#.', '#.#'], '\u0303': ['.#.#', '#.#.'],
        '\u0308': ['...', '#.#'], '\u030a': ['.#.', '.#.'], '\u030c': ['#.#', '.#.']}
for c in 'àáâãäåçèéêëìíîïñòóôõöùúûüýÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜÝšžŠŽčČ':
    plain, mark = unicodedata.normalize('NFD', c)
    base = ['...'] * 2 + ['.#.'] * 5 if plain == 'i' else rows[plain]
    wide = len(base[0])
    if mark == '\u0327':
        glyphs[c] = letter(base[:7] + [('.' * (wide // 2) + '#').ljust(wide, '.')]); continue
    left = max(0, (wide - len(MARK[mark][0]) + 1) // 2)
    top = [('.' * left + r).ljust(wide, '.')[:wide] for r in MARK[mark]]
    glyphs[c] = letter(top + base[2:]) if plain.islower() else letter(top + base, 2 * H)

kern = {a + b: v * W for left, right, v in [('T', 'aceogqs.,', -1), ('L', 'TVY', -.6), ('P', '.,', -1), ('F', '.,ao', -.6),
        ('r', '.,', -.6), ('A', 'TVY', -.3), ('TVY', 'A', -.3), ('V', '.,', -.8), ('Y', '.,aeo', -.6), ('f', '.,', -.5)]
        for a in left for b in right}
json.dump({'family': 'Stud', 'weight': 700, 'unitsPerEm': 1000, 'ascent': 860, 'descent': -240,
           'copyright': 'Drawn for pranavgarg.in', 'glyphs': glyphs, 'kern': kern},
          open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False)
print(len(glyphs), 'letters')

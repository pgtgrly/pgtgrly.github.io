#!/usr/bin/env python3
# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""veins.py > ../_includes/veins.html : a still net of veins, for a browser that cannot grow one. It keeps clear of the words."""
import math, random
from shapely.geometry import MultiPoint, Point, box
from shapely.ops import voronoi_diagram

W, H, GAP = 1200, 750, 88
NAME = box(30, 190, 560, 500)
WORDS = [box(0, 0, W, 62), box(0, 190, 600, 610)]  # the menu; the name and the line under it
roll = random.Random(12)

spots = []
for _ in range(9000):
    p = (roll.uniform(-60, W + 60), roll.uniform(-60, H + 60))
    far = GAP * (0.7 + 0.9 * abs(math.sin(p[0] / 260 + p[1] / 190)))
    if all(math.dist(p, q) > far for q in spots):
        spots.append(p)

edges = set()
for cell in voronoi_diagram(MultiPoint(spots), box(-80, -80, W + 80, H + 80)).geoms:
    c = [(round(x), round(y)) for x, y in cell.exterior.coords]
    edges |= {tuple(sorted(e)) for e in zip(c, c[1:]) if math.dist(*e) > 6}

# thick where it comes out of the name, thin where it is still looking
WIDE = (15, 11, 7.5, 5, 3)
veins = []
for a, b in sorted(edges):
    middle = box(min(a[0], b[0]) - 12, min(a[1], b[1]) - 12, max(a[0], b[0]) + 12, max(a[1], b[1]) + 12)
    if any(middle.intersects(w) for w in WORDS) or not middle.intersects(box(0, 0, W, H)):
        continue
    k = roll.uniform(-0.2, 0.2)
    m = ((a[0] + b[0]) / 2 + (b[1] - a[1]) * k, (a[1] + b[1]) / 2 - (b[0] - a[0]) * k)
    far = NAME.distance(Point(m)) / 300 + roll.uniform(-0.25, 0.3)
    if far > 1.6 and roll.random() < 0.45:
        continue
    veins.append((a, m, b, WIDE[max(0, min(4, int(far * 2.6)))]))


def body(start):
    """every vein that can be reached from this one"""
    ends, found = {start[0], start[2]}, []
    while more := [v for v in veins if v not in found and (v[0] in ends or v[2] in ends)]:
        found += more
        ends |= {e for v in more for e in (v[0], v[2])}
    return found


# one body: loose ends that hang on to nothing are left out
groups = {w: [] for w in WIDE}
for a, m, b, w in max((body(v) for v in veins), key=len):
    groups[w].append(f'M{a[0]} {a[1]}Q{m[0]:.0f} {m[1]:.0f} {b[0]} {b[1]}')
paths = ''
for w, d in groups.items():
    paths += f'<path d="{"".join(d)}" style="--w:{w}"/>'
print(f'<svg class="veins" viewBox="0 0 {W} {H}" preserveAspectRatio="xMinYMid slice" aria-hidden="true">{paths}</svg>')

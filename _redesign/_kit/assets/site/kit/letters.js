/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Letters as lines and as solids. No font file: every letter is a few strokes, and each world builds them out of its own stuff.
import * as T from './three.min.js';
import { geo } from './geo.js';

import { GLYPH, write, nameLines, beads, distance } from './strokes.js';
export { GLYPH, write, nameLines, beads, distance };

// solid letters: a flat front, a rounded edge, straight sides. "square" gives them cut corners and ends instead of round ones.
export function solid(
  lines,
  {
    height = 1,
    weight = 0.11,
    depth = 0.25,
    bevel = 0.03,
    square = false,
    gap = 0.3,
    lead = 1.5,
    each = false,
    steps = 3,
  } = {},
) {
  const t = write(lines, { height, gap, lead }),
    R = weight * height,
    made = t.letters.map((l, n) => {
      const st = t.strokes.filter((_, i) => t.of[i] === n),
        shapes = outline(square ? stretch(st, R) : st, R, height / 46, square);
      const g = new T.ExtrudeGeometry(shapes, {
        depth: depth * height - 2 * bevel * height,
        bevelEnabled: bevel > 0,
        bevelThickness: bevel * height,
        bevelSize: bevel * height,
        bevelOffset: -bevel * height,
        bevelSegments: steps,
        curveSegments: 1,
      });
      g.translate(0, 0, bevel * height - (depth * height) / 2);
      if (each) g.translate(-l.x, -l.y, 0);
      return { g: T.toCreasedNormals(g, 0.7), ...l };
    });
  return { letters: made, box: { w: t.box.w + 2 * R, h: t.box.h + 2 * R }, text: t };
}
const stretch = (st, r) =>
  st.map((s) => {
    if (Math.hypot(s[0][0] - s.at(-1)[0], s[0][1] - s.at(-1)[1]) < 1e-6) return s;
    const e = (a, b) => {
      const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
      return [a[0] + ((a[0] - b[0]) / l) * 0, a[1] + ((a[1] - b[1]) / l) * 0];
    };
    return [e(s[0], s[1] || s[0]), ...s.slice(1, -1), e(s.at(-1), s.at(-2) || s.at(-1))];
  });
function outline(strokes, R, cell, square) {
  // walk round the edge of the thickened strokes
  let a = 1e9,
    b = 1e9,
    c = -1e9,
    d = -1e9;
  for (const s of strokes)
    for (const [x, y] of s) {
      a = Math.min(a, x);
      b = Math.min(b, y);
      c = Math.max(c, x);
      d = Math.max(d, y);
    }
  const y0 = b,
    y1 = d;
  a -= R + cell * 2;
  b -= R + cell * 2;
  c += R + cell * 2;
  d += R + cell * 2;
  const nx = Math.ceil((c - a) / cell) + 1,
    ny = Math.ceil((d - b) / cell) + 1,
    g = new Float32Array(nx * ny),
    f0 = distance(strokes),
    f = square ? (x, y) => Math.max(boxy(strokes, x, y) - R) : (x, y) => f0(x, y) - R;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g[i + j * nx] = f(a + i * cell, b + j * cell);
  const next = new Map(),
    pt = {};
  const E = (i, j, h) => {
      const k = (i + j * nx) * 2 + h;
      if (!pt[k]) {
        const v = g[i + j * nx],
          w = h ? g[i + (j + 1) * nx] : g[i + 1 + j * nx],
          t = v / (v - w);
        pt[k] = [a + (i + (h ? 0 : t)) * cell, b + (j + (h ? t : 0)) * cell];
      }
      return k;
    },
    link = (p, q) => next.set(p, q);
  for (let j = 0; j < ny - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const m =
        (g[i + j * nx] < 0 ? 1 : 0) |
        (g[i + 1 + j * nx] < 0 ? 2 : 0) |
        (g[i + 1 + (j + 1) * nx] < 0 ? 4 : 0) |
        (g[i + (j + 1) * nx] < 0 ? 8 : 0);
      if (!m || m === 15) continue;
      const B = () => E(i, j, 0),
        r = () => E(i + 1, j, 1),
        t = () => E(i, j + 1, 0),
        l = () => E(i, j, 1);
      ({
        1: () => link(B(), l()),
        2: () => link(r(), B()),
        3: () => link(r(), l()),
        4: () => link(t(), r()),
        5: () => {
          link(B(), r());
          link(t(), l());
        },
        6: () => link(t(), B()),
        7: () => link(t(), l()),
        8: () => link(l(), t()),
        9: () => link(B(), t()),
        10: () => {
          link(l(), B());
          link(r(), t());
        },
        11: () => link(r(), t()),
        12: () => link(l(), r()),
        13: () => link(B(), r()),
        14: () => link(l(), B()),
      })[m]();
    }
  const loops = [];
  while (next.size) {
    const [s] = next.keys(),
      p = [];
    let k = s;
    while (next.has(k)) {
      p.push(pt[k]);
      const n = next.get(k);
      next.delete(k);
      k = n;
    }
    if (p.length > 5) loops.push(thin(p, cell * (square ? 0.06 : 0.035)));
  }
  const area = (p) => {
      let s = 0;
      for (let i = 0; i < p.length; i++) {
        const [x, y] = p[i],
          [X, Y] = p[(i + 1) % p.length];
        s += x * Y - X * y;
      }
      return s / 2;
    },
    v2 = (p) => p.map((q) => new T.Vector2(q[0], q[1])),
    outer = loops.filter((p) => area(p) > 0),
    holes = loops.filter((p) => area(p) < 0);
  return outer.map((o) => {
    const s = new T.Shape(v2(o));
    for (const h of holes) if (inside(o, h[0])) s.holes.push(new T.Path(v2(h)));
    return s;
  });
}
const boxy = (strokes, x, y) => {
  let m = 1e9;
  for (const s of strokes)
    for (let i = 1; i < s.length; i++) {
      const [ax, ay] = s[i - 1],
        [bx, by] = s[i],
        l = Math.hypot(bx - ax, by - ay);
      if (l < 1e-6) continue;
      const ux = (bx - ax) / l,
        uy = (by - ay) / l,
        px = x - ax,
        py = y - ay,
        t = px * ux + py * uy,
        n = Math.abs(px * uy - py * ux),
        first = i === 1,
        last = i === s.length - 1;
      const e = Math.max(-t, t - l),
        d = e <= 0 ? n : e > 0 && ((t < 0 && first) || (t > l && last)) ? Math.max(n, e) : Math.hypot(n, e);
      if (d < m) m = d;
    }
  return m;
};
const inside = (p, [x, y]) => {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if (
      p[i][1] > y !== p[j][1] > y &&
      x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]
    )
      c = !c;
  return c;
};
function thin(p, e) {
  const keep = new Uint8Array(p.length),
    n = p.length,
    go = (a, b) => {
      let m = 0,
        k = -1;
      const [ax, ay] = p[a],
        [bx, by] = p[b % n],
        l = Math.hypot(bx - ax, by - ay) || 1e-9;
      for (let i = a + 1; i < b; i++) {
        const d = Math.abs((p[i][0] - ax) * (by - ay) - (p[i][1] - ay) * (bx - ax)) / l;
        if (d > m) {
          m = d;
          k = i;
        }
      }
      if (m > e) {
        keep[k] = 1;
        go(a, k);
        go(k, b);
      }
    };
  keep[0] = 1;
  const h = n >> 1;
  keep[h] = 1;
  go(0, h);
  go(h, n);
  return p.filter((_, i) => keep[i]);
}

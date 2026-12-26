/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Roman capitals the way an engraver cuts them: heavy and hair strokes, serifs. Each stroke is points with widths.
// They become shapes filled with star dust, with real stars where the strokes meet.
import { mix } from './kit/shape.js';
const H = 0.15,
  h = 0.03,
  ln = (x0, y0, x1, y1, w, w2 = w) => [
    [x0, y0, w],
    [x1, y1, w2],
  ],
  foot = (a, b) => ln(a, 0.013, b, 0.013, h),
  top = (a, b) => ln(a, 0.987, b, 0.987, h);
const arc = (cx, cy, rx, ry, a, b, n = 28) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = ((a + ((b - a) * i) / n) * Math.PI) / 180;
    return [cx + rx * Math.cos(t), cy + ry * Math.sin(t), mix(h, H, Math.abs(Math.cos(t)) ** 1.4)];
  });
const bowl = (y0, y1, x) => [
  [0.16, y1, h],
  [x, y1, h],
  ...arc(x, (y0 + y1) / 2, 0.25, (y1 - y0) / 2, 90, -90, 20),
  [0.16, y0, h],
];
const stem = (x) => ln(x, 0, x, 1, H),
  smooth = (p) => {
    const o = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)],
        b = p[i],
        c = p[i + 1],
        d = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < 6; k++) {
        const t = k / 6;
        o.push(
          [0, 1, 2].map(
            (j) =>
              0.5 *
              (2 * b[j] +
                (c[j] - a[j]) * t +
                (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
                (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3),
          ),
        );
      }
    }
    return [...o, p.at(-1)];
  };
const ring = arc(0.47, 0.5, 0.42, 0.487, 90, 450, 60);
export const ROMAN = {
  P: [0.7, [ln(0.16, 0, 0.16, 1, H), foot(0, 0.34), top(0, 0.2), bowl(0.47, 0.987, 0.33)]],
  R: [
    0.84,
    [
      ln(0.16, 0, 0.16, 1, H),
      foot(0, 0.34),
      top(0, 0.2),
      bowl(0.5, 0.987, 0.33),
      ln(0.36, 0.5, 0.72, 0.02, H * 0.92),
      foot(0.6, 0.86),
    ],
  ],
  A: [
    0.9,
    [
      ln(0.11, 0, 0.43, 1, h * 1.3),
      ln(0.41, 1, 0.76, 0, H),
      ln(0.21, 0.32, 0.65, 0.32, h),
      foot(0, 0.24),
      foot(0.6, 0.92),
    ],
  ],
  N: [
    0.86,
    [
      ln(0.13, 0, 0.13, 1, h * 1.3),
      ln(0.13, 1, 0.73, 0, H),
      ln(0.73, 0, 0.73, 1, h * 1.3),
      foot(0, 0.27),
      top(0, 0.16),
      top(0.59, 0.87),
    ],
  ],
  V: [0.88, [ln(0.15, 1, 0.47, 0, H), ln(0.47, 0, 0.78, 1, h * 1.3), top(0, 0.32), top(0.64, 0.91)]],
  G: [
    0.96,
    [
      arc(0.47, 0.5, 0.4, 0.487, 47, 312, 44),
      ln(0.8, 0.1, 0.8, 0.42, H * 0.9),
      ln(0.65, 0.42, 0.94, 0.42, h),
      ln(0.79, 0.7, 0.79, 0.95, h),
    ],
  ],
  C: [0.84, [arc(0.47, 0.5, 0.4, 0.487, 47, 313, 44), ln(0.78, 0.7, 0.78, 0.95, h)]],
  T: [
    0.8,
    [
      ln(0.4, 0, 0.4, 1, H),
      top(0.02, 0.78),
      ln(0.03, 0.76, 0.03, 0.99, h),
      ln(0.77, 0.76, 0.77, 0.99, h),
      foot(0.23, 0.57),
    ],
  ],
  E: [
    0.7,
    [
      ln(0.16, 0, 0.16, 1, H),
      top(0, 0.61),
      ln(0.61, 0.77, 0.61, 0.99, h),
      ln(0.16, 0.52, 0.45, 0.52, h),
      ln(0.45, 0.41, 0.45, 0.63, h),
      foot(0, 0.65),
      ln(0.65, 0.01, 0.65, 0.25, h),
    ],
  ],
  ' ': [0.4, []],
  B: [0.72, [stem(0.16), foot(0, 0.2), top(0, 0.2), bowl(0.52, 0.987, 0.31), bowl(0.013, 0.52, 0.37)]],
  D: [
    0.88,
    [
      stem(0.16),
      foot(0, 0.2),
      top(0, 0.2),
      [[0.16, 0.987, h], [0.36, 0.987, h], ...arc(0.36, 0.5, 0.42, 0.487, 90, -90, 30), [0.16, 0.013, h]],
    ],
  ],
  F: [
    0.66,
    [
      stem(0.16),
      top(0, 0.6),
      ln(0.6, 0.77, 0.6, 0.99, h),
      ln(0.16, 0.5, 0.45, 0.5, h),
      ln(0.45, 0.39, 0.45, 0.61, h),
      foot(0, 0.36),
    ],
  ],
  H: [
    0.9,
    [
      stem(0.16),
      stem(0.73),
      ln(0.16, 0.52, 0.73, 0.52, h),
      foot(0, 0.32),
      top(0, 0.32),
      foot(0.57, 0.89),
      top(0.57, 0.89),
    ],
  ],
  I: [0.32, [stem(0.16), foot(0, 0.32), top(0, 0.32)]],
  J: [
    0.48,
    [
      smooth([
        [0.31, 1, H],
        [0.31, 0.6, H],
        [0.31, 0.26, H],
        [0.27, 0.09, H * 0.62],
        [0.17, 0.02, h * 1.5],
        [0.05, 0.08, h * 1.4],
      ]),
      top(0.15, 0.47),
    ],
  ],
  K: [
    0.86,
    [
      stem(0.16),
      foot(0, 0.32),
      top(0, 0.32),
      ln(0.2, 0.4, 0.68, 1, h * 1.3),
      ln(0.34, 0.57, 0.73, 0, H),
      foot(0.57, 0.87),
      top(0.53, 0.83),
    ],
  ],
  L: [0.66, [stem(0.16), top(0, 0.32), foot(0, 0.62), ln(0.62, 0.01, 0.62, 0.27, h)]],
  M: [
    1.04,
    [
      ln(0.13, 0, 0.16, 1, h * 1.3),
      ln(0.16, 1, 0.5, 0, H),
      ln(0.5, 0, 0.84, 1, h * 1.3),
      stem(0.86),
      foot(0, 0.26),
      foot(0.7, 1.02),
      top(0.02, 0.16),
      top(0.86, 1.02),
    ],
  ],
  O: [0.94, [ring]],
  Q: [0.94, [ring, ln(0.46, 0.16, 0.82, -0.14, H * 0.7)]],
  S: [
    0.72,
    [
      smooth([
        [0.6, 0.76, h],
        [0.55, 0.92, h * 1.3],
        [0.38, 0.985, h * 1.1],
        [0.2, 0.93, 0.07],
        [0.12, 0.77, 0.11],
        [0.2, 0.62, 0.14],
        [0.37, 0.505, 0.155],
        [0.55, 0.39, 0.14],
        [0.63, 0.23, 0.11],
        [0.54, 0.07, 0.065],
        [0.36, 0.015, h * 1.1],
        [0.17, 0.07, h * 1.3],
        [0.1, 0.23, h],
      ]),
      ln(0.6, 0.7, 0.6, 0.96, h),
      ln(0.1, 0.04, 0.1, 0.3, h),
    ],
  ],
  U: [
    0.86,
    [
      smooth([
        [0.16, 1, H],
        [0.16, 0.6, H],
        [0.16, 0.3, H],
        [0.23, 0.09, H * 0.75],
        [0.44, 0.013, h * 1.4],
        [0.64, 0.09, h * 1.3],
        [0.71, 0.3, h * 1.3],
        [0.71, 0.6, h * 1.3],
        [0.71, 1, h * 1.3],
      ]),
      top(0, 0.32),
      top(0.57, 0.85),
    ],
  ],
  W: [
    1.2,
    [
      ln(0.13, 1, 0.39, 0, H),
      ln(0.39, 0, 0.61, 1, h * 1.3),
      ln(0.56, 1, 0.83, 0, H),
      ln(0.83, 0, 1.07, 1, h * 1.3),
      top(0, 0.28),
      top(0.43, 0.7),
      top(0.94, 1.19),
    ],
  ],
  X: [
    0.86,
    [
      ln(0.13, 1, 0.71, 0, H),
      ln(0.7, 1, 0.13, 0, h * 1.3),
      foot(0, 0.26),
      foot(0.55, 0.86),
      top(0, 0.29),
      top(0.57, 0.83),
    ],
  ],
  Y: [
    0.86,
    [
      ln(0.12, 1, 0.44, 0.45, H),
      ln(0.74, 1, 0.44, 0.45, h * 1.3),
      ln(0.44, 0, 0.44, 0.5, H),
      foot(0.28, 0.6),
      top(0, 0.28),
      top(0.61, 0.86),
    ],
  ],
  Z: [
    0.76,
    [
      ln(0.64, 0.987, 0.11, 0.013, H),
      top(0.08, 0.7),
      foot(0.05, 0.71),
      ln(0.08, 0.76, 0.08, 0.99, h),
      ln(0.71, 0.01, 0.71, 0.25, h),
    ],
  ],
  '-': [0.4, [ln(0.02, 0.46, 0.38, 0.46, 0.06)]],
  '.': [0.2, [ln(0.02, 0.07, 0.16, 0.07, 0.14)]],
};
// lines of text -> strokes placed on a plane, centred, one unit per capital
export function lay(lines, { gap = 0.13, lead = 1.3, tall = 1 } = {}) {
  const out = [],
    W = [];
  lines.forEach((s, li) => {
    let x = 0;
    const row = [];
    for (const c of s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')) {
      const [w, st] = ROMAN[c] || ROMAN[' '];
      row.push([x, st, c]);
      x += w + gap;
    }
    x -= gap;
    W.push(x);
    const y0 = (((lines.length - 1) / 2 - li) * lead - 0.5) * tall;
    for (const [x0, st, c] of row) {
      const l = out.at(-1)?.l + 1 || 0;
      for (const s2 of st)
        out.push({ c, l, li, p: s2.map(([a, b, w]) => [a + x0 - x / 2, b * tall + y0, w]) });
    }
  });
  return { strokes: out, w: Math.max(...W), h: (1 + (lines.length - 1) * lead) * tall };
}
// sideways offset of a stroke's edge: straight slanted strokes are cut level, like the serifs they stand on
const side = (ax, ay, bx, by, two) => {
  const dx = bx - ax,
    dy = by - ay,
    d = Math.hypot(dx, dy) || 1;
  return two && dx && dy ? [(-d / Math.abs(dy)) * Math.sign(dy), 0] : [-dy / d, dx / d];
};
// n places spread evenly over the area of the strokes: [x, y, letter]
export function fill(strokes, n, R) {
  const seg = [];
  let sum = 0;
  for (const s of strokes)
    for (let i = 1; i < s.p.length; i++) {
      const [ax, ay, aw] = s.p[i - 1],
        [bx, by, bw] = s.p[i],
        len = Math.hypot(bx - ax, by - ay);
      if (!len) continue;
      sum += len * Math.max(0.05, (aw + bw) / 2);
      seg.push([sum, ax, ay, aw, bx, by, bw, side(ax, ay, bx, by, s.p.length === 2), s.l]);
    }
  const out = [];
  for (let i = 0; i < n; i++) {
    const k = ((i + R()) / n) * sum;
    let a = 0,
      b = seg.length - 1;
    while (a < b) {
      const m = (a + b) >> 1;
      seg[m][0] < k ? (a = m + 1) : (b = m);
    }
    const [, ax, ay, aw, bx, by, bw, d, l] = seg[a],
      t = R(),
      e = R() * 2 - 1,
      o = Math.sign(e) * Math.abs(e) ** 0.8 * 0.47 * mix(aw, bw, t);
    out.push([mix(ax, bx, t) + d[0] * o, mix(ay, by, t) + d[1] * o, l]);
  }
  return out;
}
// a stroke as a closed shape
export const ribbon = (p) => {
  const L = [],
    Q = [];
  p.forEach(([x, y, w], i) => {
    const a = p[Math.max(0, i - 1)],
      b = p[Math.min(p.length - 1, i + 1)],
      d = side(a[0], a[1], b[0], b[1], p.length === 2),
      k = w / 2;
    L.push([x + d[0] * k, y + d[1] * k]);
    Q.push([x - d[0] * k, y - d[1] * k]);
  });
  return [...L, ...Q.reverse()];
};
// where the strokes of a letter meet or end: the places for its bright stars
export function joints(strokes) {
  const out = [];
  for (const s of strokes) {
    const w = Math.max(...s.p.map((p) => p[2]));
    if (w < 0.035 && s.p.length === 2 && Math.hypot(s.p[1][0] - s.p[0][0], s.p[1][1] - s.p[0][1]) < 0.45)
      continue;
    const m = s.p.length - 1,
      at = m > 2 ? [0, m >> 1, m] : [0, m];
    for (const i of at) {
      const [x, y] = s.p[i];
      if (!out.some((q) => q[2] === s.l && Math.hypot(q[0] - x, q[1] - y) < 0.24)) out.push([x, y, s.l, w]);
    }
  }
  return out;
}

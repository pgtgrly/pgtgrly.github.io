/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What clouds can look like: outlines and letters as heaps of round puffs, [x, y, size] each.
import { GLYPH } from './kit/strokes.js';
import { dice } from './cloud/puffs.js';

const GRID = 60; // places tried along each side of an outline
const APART = 0.62; // of a puff's own size: nothing new is put closer to it than this
const TORN = 0.09; // how often a lump of a letter has something torn off it
const LEAST = 0.022; // of the outline's height: smaller puffs than this are no use

// The same segments serve every candidate. Build them once, compare
// squared distances and skip the rest of the nearest-edge search for holes.
function edgesOf(loops) {
  const edges = [];
  for (const loop of loops) {
    for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
      const [x, y] = loop[j],
        [xx, yy] = loop[i];
      const dx = xx - x,
        dy = yy - y;
      edges.push({
        x,
        y,
        dx,
        dy,
        low: Math.min(y, yy),
        high: Math.max(y, yy),
        near: 0,
        inv: 1 / (dx * dx + dy * dy || 1),
      });
    }
  }
  return edges;
}
// Intersect one row at a time, walking through the holes in order. A
// segment further above or below us than our best distance cannot win.
function crossings(edges, y, cuts) {
  cuts.length = 0;
  for (const e of edges) {
    const d = Math.max(0, y - e.high, e.low - y);
    e.near = d * d;
    if (y >= e.low && y < e.high) cuts.push(e.x + ((y - e.y) * e.dx) / e.dy);
  }
  cuts.sort((a, b) => a - b);
}
function nearest(edges, x, y) {
  let d = 9;
  for (const e of edges) {
    if (e.near >= d) continue;
    const dx = x - e.x,
      dy = y - e.y;
    const k = Math.max(0, Math.min(1, (dx * e.dx + dy * e.dy) * e.inv));
    const px = dx - k * e.dx,
      py = dy - k * e.dy;
    d = Math.min(d, px * px + py * py);
    if (d <= LEAST * LEAST) return 0;
  }
  return Math.sqrt(d);
}
function clear(out, x, y) {
  for (const p of out) {
    const dx = x - p[0],
      dy = y - p[1],
      min = p[2] * APART;
    if (dx * dx + dy * dy <= min * min) return false;
  }
  return true;
}

/** Puffs that fill an outline as lumps fill a cloud: big ones first, small ones where only small ones fit. */
export function fill(loops, most = 150) {
  const all = loops.flat();
  const [xs, ys] = [all.map((p) => p[0]), all.map((p) => p[1])];
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const step = Math.max(x1 - x0, y1 - y0) / GRID;
  if (!(step > 0)) return [];
  const spots = [],
    edges = edgesOf(loops),
    cuts = [];
  for (let y = y0 + step / 2; y < y1; y += step) {
    crossings(edges, y, cuts);
    let i = 0;
    for (let x = x0 + step / 2; x < x1; x += step) {
      while (i < cuts.length && cuts[i] <= x) i++;
      if (!(i % 2)) continue;
      const d = nearest(edges, x, y);
      if (d) spots.push([x, y, d]);
    }
  }
  spots.sort((a, b) => b[2] - a[2]);
  const r = dice(17);
  const out = [];
  for (const [x, y, d] of spots) {
    if (out.length >= most) break;
    const size = Math.min(d * 0.98, r(0.09, 0.2));
    if (clear(out, x, y)) out.push([x + r(-0.2, 0.2) * step, y + r(-0.2, 0.2) * step, size]);
  }
  return out;
}

/** One letter, its foot at 0, 0 and one unit high: puffs along its strokes, larger towards the top. And how wide it is. */
export function letter(what, thick = 0.105, seed = 3) {
  const r = dice(seed + (what.charCodeAt(0) || 0));
  const [wide, strokes] = GLYPH[what] ?? GLYPH[' '];
  const out = [];
  for (const s of strokes) {
    let left = 0;
    for (let i = 1; i < s.length; i++) {
      const [a, b] = [s[i - 1], s[i]];
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
      while (left <= long) {
        const k = left / (long || 1);
        const y = a[1] + (b[1] - a[1]) * k;
        const x = a[0] + (b[0] - a[0]) * k;
        // slow swellings: no stroke is as wide in one place as in the next
        const heave = 0.5 + 0.5 * Math.sin(x * 6.1 + seed) * Math.cos(y * 6.7 + x * 2.3);
        const q = thick * (0.6 + 0.62 * y * y + 0.36 * heave) * r(0.8, 1.16);
        out.push([x + r(-0.02, 0.02), y + r(-0.02, 0.02), q]);
        // heads grow out of the top, and the wind takes a little from the right
        if (y > 0.86) out.push([x + r(-0.05, 0.03), y + q * r(0.35, 0.75), q * r(0.6, 0.85)]);
        if (r() < TORN)
          for (let n = 1; n < 4; n++)
            out.push([x + q * (0.8 + 0.42 * n), y + q * r(-0.2, 0.25) * n, q * (0.44 - 0.09 * n)]);
        left += q * 0.62;
      }
      left -= long;
    }
  }
  return { puffs: out, wide };
}

/** A word, its middle at 0, 0: [{ puffs, x }] for each letter, and how wide it all is. */
export function word(letters, tall = 1, gap = 0.34) {
  let x = 0;
  const made = [...letters].map((l) => {
    const { puffs, wide } = letter(l);
    const at = x;
    x += wide + gap;
    return { at, puffs, wide };
  });
  const all = Math.max(0, x - gap);
  return {
    wide: all * tall,
    letters: made.map(({ at, puffs, wide }) => ({
      x: (at + wide / 2 - all / 2) * tall,
      puffs: puffs.map(([a, b, r]) => [(at + a - all / 2) * tall, (b - 0.5) * tall, r * tall]),
    })),
  };
}

/** Puffs one after the other along a line of points, from one size to another. */
const row = (points, from, to, step = 0.6) => {
  const out = [];
  let left = 0;
  const long = points
    .slice(1)
    .reduce((n, p, i) => n + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0);
  let done = 0;
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    while (left <= d) {
      const k = left / (d || 1);
      const r = from + (to - from) * Math.min(1, (done + left) / long);
      out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, r]);
      left += r * step;
    }
    left -= d;
    done += d;
  }
  return out;
};
const curve = (n, go) => Array.from({ length: n + 1 }, (_, i) => go(i / n));
const { PI, sin, cos } = Math;

/** What a cloud may turn out to be, if somebody lies still for long enough. About two units wide, the middle at 0, 0. */
export const LIKENESSES = [
  // a whale
  [
    ...row(
      curve(12, (k) => [-0.78 + 1.35 * k, -0.02 + 0.12 * sin(k * PI) + 0.22 * k * k]),
      0.36,
      0.09,
    ),
    ...row(
      [
        [-0.6, -0.16],
        [0.1, -0.14],
      ],
      0.24,
      0.16,
    ),
    ...row(
      [
        [0.62, 0.24],
        [0.82, 0.5],
      ],
      0.09,
      0.06,
    ),
    ...row(
      [
        [0.62, 0.24],
        [0.98, 0.3],
      ],
      0.09,
      0.05,
    ),
    ...row(
      [
        [-0.3, -0.34],
        [-0.08, -0.52],
      ],
      0.1,
      0.05,
    ),
    ...row(
      [
        [-0.72, 0.42],
        [-0.72, 0.62],
        [-0.9, 0.74],
      ],
      0.035,
      0.06,
    ),
    ...row(
      [
        [-0.72, 0.62],
        [-0.54, 0.76],
      ],
      0.04,
      0.06,
    ),
  ],
  // a hare
  [
    ...row(
      [
        [0.42, -0.22],
        [-0.08, -0.16],
      ],
      0.33,
      0.27,
    ),
    ...row(
      [
        [-0.34, 0.08],
        [-0.46, 0.2],
      ],
      0.2,
      0.21,
    ),
    ...row(
      [
        [-0.36, 0.38],
        [-0.12, 0.84],
      ],
      0.075,
      0.07,
    ),
    ...row(
      [
        [-0.46, 0.4],
        [-0.38, 0.9],
      ],
      0.075,
      0.07,
    ),
    ...row(
      [
        [-0.62, 0.14],
        [-0.7, 0.1],
      ],
      0.1,
      0.08,
    ),
    ...row(
      [
        [0.78, -0.12],
        [0.84, -0.06],
      ],
      0.12,
      0.12,
    ),
    ...row(
      [
        [-0.2, -0.4],
        [-0.5, -0.52],
      ],
      0.09,
      0.07,
    ),
    ...row(
      [
        [0.5, -0.48],
        [0.2, -0.54],
      ],
      0.1,
      0.08,
    ),
  ],
  // a ship under sail
  [
    ...row(
      curve(10, (k) => [-0.72 + 1.44 * k, -0.42 - 0.1 * sin(k * PI)]),
      0.13,
      0.13,
    ),
    ...row(
      [
        [-0.5, -0.58],
        [0.5, -0.58],
      ],
      0.1,
      0.1,
    ),
    ...row(
      [
        [0.02, -0.3],
        [0.02, 0.8],
      ],
      0.03,
      0.03,
    ),
    ...row(
      [
        [0.16, -0.12],
        [0.14, 0.26],
        [0.1, 0.62],
      ],
      0.19,
      0.06,
    ),
    ...row(
      [
        [0.36, -0.12],
        [0.26, 0.16],
      ],
      0.16,
      0.12,
    ),
    ...row(
      [
        [-0.16, -0.14],
        [-0.12, 0.2],
        [-0.08, 0.5],
      ],
      0.14,
      0.04,
    ),
    ...row(
      [
        [-0.4, -0.16],
        [-0.28, 0.02],
      ],
      0.11,
      0.08,
    ),
  ],
  // a snail
  [
    ...row(
      curve(26, (k) => [0.2 + (0.44 - 0.4 * k) * cos(k * 11), 0.12 + (0.44 - 0.4 * k) * sin(k * 11)]),
      0.14,
      0.07,
    ),
    ...row(
      [
        [0.86, -0.42],
        [-0.5, -0.4],
        [-0.74, -0.18],
        [-0.78, 0.08],
      ],
      0.06,
      0.13,
    ),
    ...row(
      [
        [-0.76, 0.16],
        [-0.9, 0.44],
      ],
      0.035,
      0.035,
    ),
    ...row(
      [
        [-0.7, 0.18],
        [-0.66, 0.46],
      ],
      0.035,
      0.035,
    ),
    [-0.9, 0.46, 0.055],
    [-0.66, 0.48, 0.055],
  ],
  // an elephant
  [
    ...row(
      [
        [0.46, 0.14],
        [0, 0.18],
      ],
      0.34,
      0.32,
    ),
    ...row(
      [
        [-0.42, 0.3],
        [-0.5, 0.26],
      ],
      0.24,
      0.2,
    ),
    ...row(
      [
        [-0.22, 0.22],
        [-0.2, 0.06],
      ],
      0.2,
      0.15,
    ),
    ...row(
      curve(10, (k) => [-0.66 - 0.18 * sin(k * 2.6), 0.18 - 0.62 * k + 0.16 * k * k * k]),
      0.1,
      0.05,
    ),
    ...row(
      [
        [-0.2, -0.1],
        [-0.22, -0.58],
      ],
      0.12,
      0.1,
    ),
    ...row(
      [
        [0.08, -0.12],
        [0.08, -0.58],
      ],
      0.11,
      0.1,
    ),
    ...row(
      [
        [0.42, -0.1],
        [0.4, -0.58],
      ],
      0.12,
      0.1,
    ),
    ...row(
      [
        [0.66, -0.06],
        [0.66, -0.56],
      ],
      0.12,
      0.1,
    ),
    ...row(
      [
        [0.8, 0.2],
        [0.9, -0.12],
      ],
      0.035,
      0.03,
    ),
  ],
  // a duck
  [
    ...row(
      curve(10, (k) => [-0.3 + 0.95 * k, -0.24 - 0.08 * sin(k * PI) + 0.12 * k * k]),
      0.3,
      0.16,
    ),
    ...row(
      [
        [0.7, -0.06],
        [0.88, 0.14],
      ],
      0.1,
      0.05,
    ),
    ...row(
      [
        [-0.4, 0],
        [-0.42, 0.26],
      ],
      0.16,
      0.2,
    ),
    ...row(
      [
        [-0.42, 0.34],
        [-0.44, 0.36],
      ],
      0.21,
      0.2,
    ),
    ...row(
      [
        [-0.66, 0.3],
        [-0.9, 0.26],
      ],
      0.08,
      0.05,
    ),
    ...row(
      [
        [0.05, -0.1],
        [0.42, 0.02],
      ],
      0.16,
      0.09,
    ),
  ],
];

/** No likeness yet: just a cloud, with a flat foot. */
export function heap(count, seed = 1) {
  const r = dice(seed);
  return Array.from({ length: count }, (_, i) => {
    const x = r(-1, 1) * r(0.4, 1);
    const top = 0.62 * (1 - x * x) * (0.7 + 0.3 * sin(x * 7 + seed));
    return [
      x * 1.05,
      -0.3 + top * r(0, 1),
      (0.13 + 0.17 * (1 - Math.abs(x))) * r(0.6, 1.1) * (i % 3 ? 1 : 1.2),
    ];
  });
}

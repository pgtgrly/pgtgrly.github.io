/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The signal: shapes and words turned into two voltages, x and y, plus how hard the gun fires.
import { TAU } from './kit/shape.js';
import { GLYPH } from './kit/strokes.js';

import { SMALL } from './small.js';

const known = (c) => SMALL[c] || GLYPH[c] || GLYPH[c.toUpperCase()],
  // a letter with an accent that has no drawing of its own loses the accent, not its place
  get = (c) => known(c) || known(c.normalize('NFD')[0]) || GLYPH[' '],
  GAP = 0.19,
  AIR = 0.12; // and a little more between words
const pad = (w) => (w < 0.1 ? 0.075 : 0);
export const wide = (s, h) => {
  let w = 0;
  for (const c of s) {
    const g = get(c)[0];
    w += g + 2 * pad(g) + (c === ' ' ? AIR : GAP);
  }
  return Math.max(0, w - GAP) * h;
};
// one line of writing with its left end at x and its feet at y
export function line(s, x, y, h, out = [], b = 1) {
  for (const c of s) {
    const [w0, st] = get(c),
      e = pad(w0),
      w = w0 + 2 * e;
    if (c !== ' ') for (const p of st) out.push({ p: p.map((q) => [x + (q[0] + e) * h, y + q[1] * h]), b });
    x += (w + (c === ' ' ? AIR : GAP)) * h;
  }
  return out;
}
export function wrap(s, h, W) {
  const L = [''];
  for (const w of s.trim().split(/\s+/)) {
    const t = L.at(-1) ? L.at(-1) + ' ' + w : w;
    if (wide(t, h) > W && L.at(-1)) L.push(w);
    else L[L.length - 1] = t;
  }
  return L;
}

// big letters: the beam winds round every stroke like wire round a pencil. Slow at the edges, so the edges burn
export function wound(lines, { heights, lead, turn = 0.12, fat = 0.13, skew = 0.3, sx = 1 }) {
  let total = 0,
    letter = 0;
  const H = heights.reduce((a, h) => a + h, 0) + lead * (lines.length - 1);
  let y = H / 2;
  const out = [];
  lines.forEach((s, li) => {
    const h = heights[li],
      g = 0.3;
    let w = -g;
    for (const c of s) w += GLYPH[c][0] * sx + g;
    let x = (-w * h) / 2;
    y -= h;
    for (const c of s) {
      const [cw, st] = GLYPH[c];
      for (const q of st) {
        const p = q.map((a) => [x + a[0] * h * sx, y + a[1] * h]),
          L = [0];
        for (let i = 1; i < p.length; i++)
          L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
        const len = L.at(-1);
        if (len < 0.01) continue;
        out.push({
          p,
          L,
          len,
          w: fat * h,
          turn: turn * h,
          li,
          letter,
          x: x + (cw * h * sx) / 2,
          y: y + h / 2,
        });
        total += len / (turn * h);
      }
      letter++;
      x += (cw * sx + g) * h;
    }
    y -= lead;
  });
  return { S: out, total, H, skew };
}

// Paths go in, samples come out. Bright means light per length of line, so the gun fires harder where the beam runs faster
export class Loop {
  constructor(n) {
    this.n = n;
    this.x = new Float32Array(n);
    this.y = new Float32Array(n);
    this.z = new Float32Array(n);
    this.k = 0;
    this.px = 0;
    this.py = 0;
  }
  reset() {
    this.k = 0;
    return this;
  }
  put(x, y, z) {
    const k = this.k;
    if (k >= this.n) return;
    this.x[k] = x;
    this.y[k] = y;
    this.z[k] = z;
    this.k = k + 1;
    this.px = x;
    this.py = y;
  }
  jump(x, y, ds, faint = 0.0008, hold = 0) {
    const d = Math.hypot(x - this.px, y - this.py),
      n = this.k ? Math.min(16, 2 + Math.round(Math.sqrt(d / ds) * 1.1)) : 1,
      a = this.px,
      b = this.py;
    for (let i = 1; i <= n; i++) {
      const t = i / n,
        e = t * t * (3 - 2 * t);
      this.put(a + (x - a) * e, b + (y - b) * e, faint);
    }
    for (let i = 0; i <= hold; i++) this.put(x, y, 0);
  }

  // Place the curve as it is sampled. A moving signal has thousands
  // of points and does not need a second, translated set each frame.
  trace(p, b, ds, faint, hold, place) {
    const x = place?.x ?? 0,
      y = place?.y ?? 0,
      zoom = place?.k ?? 1;
    let a = x + p[0][0] * zoom,
      c = y + p[0][1] * zoom,
      left = 0;
    this.jump(a, c, ds, faint, hold);
    for (let i = 1; i < p.length; i++) {
      const ax = a,
        ay = c;
      a = x + p[i][0] * zoom;
      c = y + p[i][1] * zoom;
      const dx = a - ax,
        dy = c - ay,
        l = Math.hypot(dx, dy);
      if (l < 1e-6) continue;
      let s = left;
      for (; s <= l; s += ds) {
        const t = s / l;
        this.put(ax + dx * t, ay + dy * t, b * ds);
      }
      left = s - l;
    }
    this.put(a, c, b * ds);
    this.put(a, c, b * ds * 0.5);
  }
  rest() {
    while (this.k < this.n) this.put(this.px, this.py, 0);
    return this;
  }
}
export const need = (S, ds) => {
  let n = 0;
  for (const s of S) {
    let l = 0;
    for (let i = 1; i < s.p.length; i++)
      l += Math.hypot(s.p[i][0] - s.p[i - 1][0], s.p[i][1] - s.p[i - 1][1]);
    n += l / ds + 8;
  }
  return n;
};

/* one stroke of a figure: its points, and how bright it is */
export const P = (p, b = 1) => ({ p, b });

/* solid things, seen by a beam that can only draw lines */
export const ring = (x, y, r, a = 0, b = TAU, n = 60, ry = r) =>
  Array.from({ length: n + 1 }, (_, i) => [
    x + r * Math.cos(a + ((b - a) * i) / n),
    y + ry * Math.sin(a + ((b - a) * i) / n),
  ]);
export const box = (x, y, w, h, r) => {
  const q = Math.PI / 2,
    c = (a, b, s) => ring(a, b, r, s, s + q, 5);
  return [
    ...c(x + w - r, y + h - r, 0),
    ...c(x + r, y + h - r, q),
    ...c(x + r, y + r, 2 * q),
    ...c(x + w - r, y + r, 3 * q),
    [x + w, y + h - r],
  ];
};
export const spin = ([x, y, z], a, b) => {
  const c = Math.cos(a),
    s = Math.sin(a),
    u = x * c + z * s,
    w = -x * s + z * c,
    d = Math.cos(b),
    e = Math.sin(b);
  return [u, y * d - w * e, y * e + w * d];
};

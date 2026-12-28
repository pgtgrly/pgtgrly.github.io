/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pen and the knife. Everything in the picture is drawn here, on flat planes that stand about in space:
// strokes with a swelling line, and flat shapes for the four colour plates. A shape and its line share nothing but a place.
import { clamp, mix, smooth, rng, TAU } from '../kit/shape.js';

import { Plate } from './plates.js';

const h1 = (n) => {
    const s = Math.sin(n * 127.1) * 43758.5453;
    return s - Math.floor(s);
  },
  n1 = (x) => {
    const i = Math.floor(x),
      f = x - i;
    return mix(h1(i), h1(i + 1), f * f * (3 - 2 * f)) * 2 - 1;
  };
const area = (p) => {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s / 2;
};
const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const cuts = (a, b, c, d) =>
  cross(a, b, c) * cross(a, b, d) < -1e-12 && cross(c, d, a) * cross(c, d, b) < -1e-12;

// a flat shape, with holes, as triangles
export function triangles(outer, holes = []) {
  let P = area(outer) < 0 ? [...outer].reverse() : [...outer];
  const inner = holes
    .map((h) => (area(h) > 0 ? [...h].reverse() : [...h]))
    .sort((a, b) => Math.max(...b.map((p) => p[0])) - Math.max(...a.map((p) => p[0])));
  for (const h of inner) {
    let i = 0;
    h.forEach((p, k) => {
      if (p[0] > h[i][0]) i = k;
    });
    const M = h[i],
      edges = [];
    for (let k = 0; k < P.length; k++) edges.push([P[k], P[(k + 1) % P.length]]);
    for (const g of inner) for (let k = 0; k < g.length; k++) edges.push([g[k], g[(k + 1) % g.length]]);
    let best = -1,
      bd = 1e9;
    P.forEach((p, k) => {
      const d = Math.hypot(p[0] - M[0], p[1] - M[1]);
      if (d < bd && !edges.some(([a, b]) => cuts(M, p, a, b))) {
        bd = d;
        best = k;
      }
    });
    if (best < 0) best = 0;
    P = [...P.slice(0, best + 1), ...h.slice(i), ...h.slice(0, i + 1), ...P.slice(best)];
  }
  const ix = P.map((_, i) => i),
    out = [];
  let guard = P.length * P.length;
  while (ix.length > 3 && guard-- > 0) {
    let cut = false;
    for (let i = 0; i < ix.length; i++) {
      const a = ix[(i + ix.length - 1) % ix.length],
        b = ix[i],
        c = ix[(i + 1) % ix.length],
        A = P[a],
        B = P[b],
        C = P[c],
        k = cross(A, B, C);
      if (k <= 1e-10) {
        if (k > -1e-10 && ix.length > 3) {
          ix.splice(i, 1);
          cut = true;
          break;
        }
        continue;
      }
      let ok = true;
      for (const j of ix) {
        if (j === a || j === b || j === c) continue;
        const q = P[j];
        if (
          q === A ||
          q === B ||
          q === C ||
          (q[0] === A[0] && q[1] === A[1]) ||
          (q[0] === C[0] && q[1] === C[1]) ||
          (q[0] === B[0] && q[1] === B[1])
        )
          continue;
        if (cross(A, B, q) >= 0 && cross(B, C, q) >= 0 && cross(C, A, q) >= 0) {
          ok = false;
          break;
        }
      }
      if (ok) {
        out.push(a, b, c);
        ix.splice(i, 1);
        cut = true;
        break;
      }
    }
    if (!cut) {
      out.push(ix[0], ix[1], ix[2]);
      ix.splice(1, 1);
    }
  }
  if (ix.length === 3) out.push(...ix);
  return { P, out };
}
export function curve(p, step = 0.12, shut = false) {
  // a smooth line through points
  const n = p.length,
    at = (i) => (shut ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]),
    out = [];
  for (let i = 0; i < (shut ? n : n - 1); i++) {
    const a = at(i - 1),
      b = at(i),
      c = at(i + 1),
      d = at(i + 2),
      k = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let j = 0; j < k; j++) {
      const t = j / k,
        t2 = t * t,
        t3 = t2 * t;
      out.push(
        b.map(
          (v, m) =>
            0.5 *
            (2 * v +
              (c[m] - a[m]) * t +
              (2 * a[m] - 5 * v + 4 * c[m] - d[m]) * t2 +
              (3 * v - a[m] - 3 * c[m] + d[m]) * t3),
        ),
      );
    }
  }
  if (!shut) out.push(p[n - 1]);
  return out;
}
export const ring = (x, y, rx, ry = rx, n = 28, a = 0, b = TAU) =>
  Array.from({ length: n + (b - a < TAU - 0.01 ? 1 : 0) }, (_, i) => {
    const t = a + ((b - a) * i) / n;
    return [x + rx * Math.cos(t), y + ry * Math.sin(t)];
  });
export const box = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];
export const spline = (d, n = 7) => {
  const o = [];
  for (const c of d)
    if (c[0] === 'q') {
      const [x, y] = o.at(-1),
        [, a, b, e, f] = c;
      for (let i = 1; i <= n; i++) {
        const t = i / n,
          s = 1 - t;
        o.push([s * s * x + 2 * s * t * a + t * t * e, s * s * y + 2 * s * t * b + t * t * f]);
      }
    } else o.push(c);
  return o;
};
export function blot(x, y, r, rand, spikes = 9, n = 44) {
  const a = Array.from({ length: spikes }, () => [rand() * TAU, 0.15 + rand() * 0.75, 5 + rand() * 16]);
  return Array.from({ length: n }, (_, i) => {
    const t = (i / n) * TAU;
    let k = 0.74;
    for (const [c, h, s] of a) {
      const d = Math.atan2(Math.sin(t - c), Math.cos(t - c));
      k += h * Math.exp(-d * d * s * 2.4);
    }
    return [x + Math.cos(t) * r * k, y + Math.sin(t) * r * k];
  });
}

// letters cut with a knife: heavy, a little crooked, no font file
export const CUT = {
  P: [
    84,
    [
      [4, 0],
      [2, 100],
      [46, 101],
      ['q', 84, 100, 84, 67],
      ['q', 84, 34, 45, 33],
      [37, 33],
      [38, 0],
    ],
    [
      [36, 78],
      [45, 78],
      ['q', 53, 77, 53, 67],
      ['q', 53, 57, 44, 56],
      [36, 56],
    ],
  ],
  R: [
    91,
    [
      [4, 0],
      [2, 100],
      [46, 101],
      ['q', 84, 100, 84, 70],
      ['q', 84, 51, 67, 43],
      [91, 0],
      [54, -1],
      [38, 35],
      [37, 0],
    ],
    [
      [35, 79],
      [45, 79],
      ['q', 52, 78, 52, 70],
      ['q', 52, 61, 44, 60],
      [35, 60],
    ],
  ],
  A: [
    92,
    [
      [0, 0],
      [28, 101],
      [65, 100],
      [92, 0],
      [58, 0],
      [54, 19],
      [37, 19],
      [33, 0],
    ],
    [
      [41, 40],
      [50, 40],
      [46, 70],
    ],
  ],
  N: [
    91,
    [
      [3, 0],
      [2, 100],
      [35, 100],
      [58, 46],
      [57, 101],
      [90, 100],
      [91, 0],
      [59, 0],
      [35, 55],
      [36, 0],
    ],
  ],
  V: [
    93,
    [
      [0, 100],
      [35, 101],
      [47, 40],
      [59, 100],
      [93, 100],
      [65, 0],
      [29, -1],
    ],
  ],
  G: [
    92,
    [
      [88, 78],
      ['q', 74, 102, 47, 102],
      ['q', 2, 101, 2, 50],
      ['q', 2, -2, 48, -2],
      ['q', 74, -2, 91, 14],
      [90, 57],
      [47, 57],
      [48, 34],
      [60, 34],
      [59, 27],
      ['q', 55, 24, 49, 24],
      ['q', 36, 25, 36, 50],
      ['q', 36, 76, 49, 76],
      ['q', 58, 76, 63, 65],
    ],
  ],
  C: [
    88,
    [
      [87, 77],
      ['q', 74, 102, 47, 102],
      ['q', 2, 101, 2, 50],
      ['q', 2, -2, 47, -2],
      ['q', 76, -2, 88, 25],
      [61, 37],
      ['q', 57, 24, 48, 24],
      ['q', 36, 25, 36, 50],
      ['q', 36, 76, 48, 76],
      ['q', 57, 76, 61, 64],
    ],
  ],
  T: [
    84,
    [
      [0, 100],
      [84, 101],
      [84, 72],
      [59, 72],
      [60, 0],
      [25, 0],
      [25, 72],
      [0, 71],
    ],
  ],
  E: [
    71,
    [
      [3, 0],
      [2, 100],
      [70, 101],
      [70, 74],
      [36, 74],
      [36, 63],
      [64, 63],
      [64, 39],
      [36, 39],
      [36, 27],
      [71, 27],
      [71, 0],
    ],
  ],
  B: [
    88,
    [
      [3, 0],
      [2, 100],
      [48, 101],
      ['q', 83, 100, 82, 75],
      ['q', 82, 60, 69, 53],
      ['q', 88, 46, 88, 28],
      ['q', 88, 0, 50, 0],
    ],
    [
      [35, 79],
      [45, 79],
      ['q', 51, 79, 51, 71],
      ['q', 51, 63, 45, 63],
      [35, 63],
    ],
    [
      [35, 42],
      [47, 42],
      ['q', 55, 42, 55, 32],
      ['q', 55, 22, 47, 22],
      [35, 22],
    ],
  ],
  D: [
    90,
    [
      [3, 0],
      [2, 100],
      [42, 101],
      ['q', 89, 100, 89, 50],
      ['q', 89, 0, 42, 0],
    ],
    [
      [36, 75],
      [43, 75],
      ['q', 55, 74, 55, 50],
      ['q', 55, 26, 43, 26],
      [36, 26],
    ],
  ],
  F: [
    70,
    [
      [3, 0],
      [2, 100],
      [70, 101],
      [70, 73],
      [36, 73],
      [36, 61],
      [63, 61],
      [63, 36],
      [37, 36],
      [37, 0],
    ],
  ],
  H: [
    92,
    [
      [3, 0],
      [2, 100],
      [35, 101],
      [35, 63],
      [57, 63],
      [57, 100],
      [91, 101],
      [90, 0],
      [57, 0],
      [57, 36],
      [36, 36],
      [36, 0],
    ],
  ],
  I: [
    40,
    [
      [3, 0],
      [2, 100],
      [37, 101],
      [37, 0],
    ],
  ],
  J: [
    66,
    [
      [30, 101],
      [65, 100],
      [65, 34],
      ['q', 64, -2, 30, -2],
      ['q', 12, -2, 0, 8],
      [7, 33],
      ['q', 30, 20, 30, 38],
    ],
  ],
  K: [
    93,
    [
      [3, 0],
      [2, 100],
      [35, 101],
      [35, 63],
      [55, 101],
      [92, 100],
      [65, 54],
      [93, 0],
      [55, 0],
      [36, 40],
      [36, 0],
    ],
  ],
  M: [
    112,
    [
      [3, 0],
      [4, 100],
      [38, 101],
      [56, 52],
      [74, 100],
      [108, 101],
      [110, 0],
      [78, 0],
      [78, 50],
      [63, 8],
      [48, 8],
      [35, 50],
      [35, 0],
    ],
  ],
  Q: [
    98,
    [
      [47, 102],
      ['q', 92, 101, 92, 50],
      ['q', 92, 26, 83, 14],
      [97, 2],
      [77, -14],
      [63, 0],
      ['q', 2, -14, 2, 50],
      ['q', 2, 101, 46, 102],
    ],
    [
      [47, 76],
      ['q', 59, 75, 59, 50],
      ['q', 59, 25, 47, 24],
      ['q', 35, 25, 35, 50],
      ['q', 35, 75, 46, 76],
    ],
  ],
  S: [
    84,
    [
      [78, 73],
      ['q', 68, 102, 42, 102],
      ['q', 4, 101, 4, 71],
      ['q', 4, 47, 36, 41],
      ['q', 49, 38, 49, 31],
      ['q', 48, 23, 40, 23],
      ['q', 30, 23, 28, 33],
      [0, 27],
      ['q', 6, -2, 41, -2],
      ['q', 82, -1, 82, 32],
      ['q', 82, 54, 50, 61],
      ['q', 37, 64, 37, 70],
      ['q', 38, 77, 44, 77],
      ['q', 50, 77, 53, 67],
    ],
  ],
  U: [
    90,
    [
      [2, 100],
      [36, 101],
      [36, 36],
      ['q', 36, 25, 45, 25],
      ['q', 54, 25, 54, 36],
      [54, 100],
      [88, 101],
      [88, 36],
      ['q', 88, -2, 45, -2],
      ['q', 2, -2, 2, 36],
    ],
  ],
  W: [
    128,
    [
      [0, 100],
      [33, 101],
      [42, 45],
      [52, 100],
      [76, 101],
      [87, 45],
      [95, 100],
      [128, 101],
      [108, 0],
      [75, 0],
      [64, 46],
      [53, 0],
      [20, -1],
    ],
  ],
  X: [
    94,
    [
      [0, 0],
      [28, 51],
      [2, 100],
      [38, 101],
      [47, 76],
      [57, 100],
      [92, 101],
      [66, 51],
      [94, 0],
      [57, 0],
      [47, 26],
      [36, 0],
    ],
  ],
  Y: [
    92,
    [
      [0, 100],
      [36, 101],
      [46, 68],
      [57, 100],
      [92, 101],
      [63, 38],
      [63, 0],
      [29, 0],
      [29, 38],
    ],
  ],
  Z: [
    80,
    [
      [3, 100],
      [78, 101],
      [78, 74],
      [42, 27],
      [79, 27],
      [78, 0],
      [1, 0],
      [1, 26],
      [37, 73],
      [3, 73],
    ],
  ],
  L: [
    72,
    [
      [3, 0],
      [2, 100],
      [36, 100],
      [36, 28],
      [72, 28],
      [71, 0],
    ],
  ],
  O: [
    94,
    [
      [47, 102],
      ['q', 92, 101, 92, 50],
      ['q', 92, -2, 47, -2],
      ['q', 2, -2, 2, 50],
      ['q', 2, 101, 46, 102],
    ],
    [
      [47, 76],
      ['q', 59, 75, 59, 50],
      ['q', 59, 25, 47, 24],
      ['q', 35, 25, 35, 50],
      ['q', 35, 75, 46, 76],
    ],
  ],
  4: [
    94,
    [
      [50, 0],
      [50, 20],
      [0, 20],
      [0, 45],
      [47, 101],
      [82, 101],
      [82, 44],
      [93, 44],
      [93, 20],
      [82, 20],
      [82, 0],
    ],
    [
      [50, 44],
      [32, 44],
      [50, 69],
    ],
  ],
  0: null,
};
CUT[0] = CUT.O;
export const letter = (c, h, sx = 1) => {
  const g = CUT[c] || CUT[c.normalize('NFD')[0]?.toUpperCase()] || CUT.I,
    k = h / 100;
  return { w: g[0] * k * sx, shape: g.slice(1).map((s) => spline(s).map(([x, y]) => [x * k * sx, y * k])) };
};
const finer = (p, step) => {
  const o = [];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length],
      n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let j = 0; j < n; j++) o.push([mix(a[0], b[0], j / n), mix(a[1], b[1], j / n)]);
  });
  return o;
};

export class Pen {
  constructor(seed = 1) {
    this.f = new Plate(6);
    this.fi = new Plate(1);
    this.s = new Plate(12);
    this.si = new Plate(1);
    this.t = new Plate(7);
    this.reset(seed);
  }
  release() {
    this.f = this.fi = this.s = this.si = this.t = null;
  }
  reset(seed) {
    this.r = rng(seed);
    this.f.length = this.fi.length = this.s.length = this.si.length = this.t.length = 0;
    this.nf = 0;
    this.ns = 0;
    this.o = 0;
    this.lead = 0;
    this.lit = 0;
    return this.on([0, 0, 0], [1, 0, 0], [0, 1, 0]);
  }
  on(o, a, b) {
    this.O = o;
    this.A = a;
    this.B = b;
    this.N = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    return this;
  }
  front(z = 0, x = 0, y = 0) {
    return this.on([x, y, z], [1, 0, 0], [0, 1, 0]);
  }
  right(x) {
    return this.on([x, 0, 0], [0, 0, -1], [0, 1, 0]);
  }
  left(x) {
    return this.on([x, 0, 0], [0, 0, 1], [0, 1, 0]);
  }
  top(y) {
    return this.on([0, y, 0], [1, 0, 0], [0, 0, -1]);
  }
  at(p, z = 0) {
    const { O, A, B, N } = this;
    return [
      O[0] + A[0] * p[0] + B[0] * p[1] + N[0] * z,
      O[1] + A[1] * p[0] + B[1] * p[1] + N[1] * z,
      O[2] + A[2] * p[0] + B[2] * p[1] + N[2] * z,
    ];
  }
  // ink: [yellow, pink, blue, shade]; a function gives each corner its own amount
  fill(
    p,
    ink,
    { holes, black = 0, only = 5, loose = 0, still = 0, z = 0, step = 0, o = this.o, strings = 0 } = {},
  ) {
    if (step) {
      p = finer(p, step);
      holes = holes?.map((h) => finer(h, step));
    }
    const { P, out } = triangles(p, holes),
      n = this.nf,
      flag = still ? 255 : this.lit ? 128 : 0;
    P.forEach((q, i) => {
      const w = this.at(q, z),
        c = typeof ink === 'function' ? ink(q) : ink,
        l = loose
          ? clamp(
              loose *
                (0.25 +
                  0.75 *
                    (0.5 + 0.5 * n1(q[0] * 0.9 + 7.7 * o)) *
                    (0.5 + 0.5 * n1(q[1] * 0.8 + 3.1 * o + 40)) *
                    2),
            )
          : 0;
      this.f.fill(w, c, black, l, flag, only, o);
      if (strings && i % strings === 0) this.t.string(w, c, l, o, h1(n + i));
    });
    for (const i of out) this.fi.point(n + i);
    this.nf += P.length;
    return this;
  }
  line(
    p,
    w = 0.05,
    {
      smooth: round = false,
      over = 0,
      bow = 1,
      a = 0.3,
      b = 0.2,
      z = 0.02,
      shut = false,
      step = 0.3,
      o = this.o,
      when = null,
      press = null,
    } = {},
  ) {
    if (round) p = curve(p, 0.08, shut);
    if (shut) p = [...p, p[0]];
    if (over && p.length > 1) {
      const e = (q, r) => {
        const d = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1;
        return [q[0] + ((q[0] - r[0]) / d) * over, q[1] + ((q[1] - r[1]) / d) * over];
      };
      p = [e(p[0], p[1]), ...p.slice(1, -1), e(p.at(-1), p.at(-2))];
    }
    const L = [0];
    for (let i = 1; i < p.length; i++)
      L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const len = L.at(-1);
    if (len < 1e-4) return this;
    const sd = this.r() * 97,
      n = Math.max(2, Math.ceil(len / (round ? Math.min(step, 0.12) : step))),
      amp = bow * Math.min(0.045, w * 0.22 + len * 0.0035),
      Q = [];
    let j = 1;
    for (let i = 0; i <= n; i++) {
      const d = (len * i) / n;
      while (j < p.length - 1 && L[j] < d) j++;
      const f = clamp((d - L[j - 1]) / (L[j] - L[j - 1] || 1)),
        A = p[j - 1],
        B = p[j],
        dx = B[0] - A[0],
        dy = B[1] - A[1],
        m = Math.hypot(dx, dy) || 1,
        k = amp * n1(sd + d * 0.9) + amp * 0.35 * n1(sd * 3 + d * 3.1);
      Q.push([A[0] + dx * f - (dy / m) * k, A[1] + dy * f + (dx / m) * k]);
    }
    const R = Q.map((q) => this.at(q, z)),
      t0 = when ?? this.lead + this.r() * 0.35;
    R.forEach((q, i) => {
      const a1 = R[Math.max(0, i - 1)],
        b1 = R[Math.min(n, i + 1)],
        t = i / n,
        ww =
          w *
          0.5 *
          (press ? press(t) : (a + (1 - a) * smooth(0, 0.16, t)) * (b + (1 - b) * smooth(0, 0.22, 1 - t))) *
          (0.9 + 0.22 * n1(sd * 7 + len * t * 1.7)),
        dx = b1[0] - a1[0],
        dy = b1[1] - a1[1],
        dz = b1[2] - a1[2],
        m = Math.hypot(dx, dy, dz) || 1;
      for (const s of [-1, 1]) this.s.stroke(q, dx / m, dy / m, dz / m, s * ww, len * t, len, sd, t0, o);
      if (i < n) {
        const k = this.ns + i * 2;
        this.si.quad(k);
      }
    });
    this.ns += R.length * 2;
    return this;
  }
  // each side of a shape is its own stroke, heavier underneath and on the shaded side
  edges(p, w = 0.05, opt = {}) {
    const n = p.length,
      s = Math.sign(area(p)) || 1;
    for (let i = 0; i < n; i++) {
      const a = p[i],
        b = p[(i + 1) % n],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        m = Math.hypot(dx, dy) || 1,
        shade = (-dx / m) * s * 0.28 + (dy / m) * s * 0.22;
      this.line([a, b], w * (1 + (shade < 0 ? shade * 0.6 : shade * 1.6) - Math.min(0, -dx * s) * 0), {
        over: Math.min(0.07, w * 0.7),
        ...opt,
      });
    }
    return this;
  }
  outline(p, w = 0.05, opt = {}) {
    const k = [];
    let run = [p[0]];
    const n = p.length;
    for (let i = 1; i <= n; i++) {
      const b = p[i % n],
        a = p[i - 1],
        c = p[(i + 1) % n],
        u = Math.atan2(b[1] - a[1], b[0] - a[0]),
        v = Math.atan2(c[1] - b[1], c[0] - b[0]),
        t = Math.abs(Math.atan2(Math.sin(v - u), Math.cos(v - u)));
      run.push(b);
      if (t > 0.45 || i === n) {
        k.push(run);
        run = [b];
      }
    }
    for (const r of k)
      this.line(r, w * (r[0][1] > r.at(-1)[1] ? 1.15 : 0.9), {
        a: 0.55,
        b: 0.45,
        over: r.length === 2 ? Math.min(0.06, w * 0.5) : 0,
        ...opt,
      });
    return this;
  }
  hatch(p, ang, gap, w = 0.025, opt = {}) {
    const c = Math.cos(ang),
      s = Math.sin(ang),
      q = p.map(([x, y]) => [x * c + y * s, -x * s + y * c]),
      y0 = Math.min(...q.map((a) => a[1])),
      y1 = Math.max(...q.map((a) => a[1]));
    for (let y = y0 + gap * (0.4 + 0.4 * this.r()); y < y1; y += gap * (0.75 + 0.5 * this.r())) {
      const X = [];
      q.forEach((a, i) => {
        const b = q[(i + 1) % q.length];
        if (a[1] > y !== b[1] > y) X.push(a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]));
      });
      X.sort((a, b) => a - b);
      for (let i = 0; i + 1 < X.length; i += 2) {
        const l = X[i + 1] - X[i];
        if (l < gap * 0.4) continue;
        const e = l * 0.06 * this.r(),
          f = l * (opt.ragged ?? 0.16) * this.r();
        this.line(
          [
            [(X[i] + e) * c - y * s, (X[i] + e) * s + y * c],
            [(X[i + 1] - f) * c - y * s, (X[i + 1] - f) * s + y * c],
          ],
          w * (0.7 + 0.6 * this.r()),
          { a: 0.8, b: 0.1, step: 0.8, ...opt },
        );
      }
    }
    return this;
  }
}

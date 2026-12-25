// The signal: shapes and words turned into two voltages, x and y, plus how hard the gun fires.
import { TAU } from './kit/shape.js';
import { GLYPH } from './kit/strokes.js';

const arc = (x, y, rx, ry, a, b, n = 12) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = ((a + ((b - a) * i) / n) * Math.PI) / 180;
      return [x + rx * Math.cos(t), y + ry * Math.sin(t)];
    }),
  O = (x = 0.26, n = 20) => arc(x, 0.32, 0.26, 0.32, 90, 450, n),
  dot = (x, y) => [
    [x, y],
    [x + 0.012, y + 0.012],
  ];
// small letters, one line wide, to go with the kit's capitals
const SMALL = {
  a: [
    0.52,
    [
      O(),
      [
        [0.52, 0.64],
        [0.52, 0],
      ],
    ],
  ],
  b: [
    0.52,
    [
      [
        [0, 1],
        [0, 0],
      ],
      O(),
    ],
  ],
  c: [0.47, [arc(0.27, 0.32, 0.27, 0.32, 48, 312, 16)]],
  d: [
    0.52,
    [
      O(),
      [
        [0.52, 1],
        [0.52, 0],
      ],
    ],
  ],
  e: [0.53, [[[0.01, 0.34], ...arc(0.27, 0.32, 0.26, 0.32, 4, 312, 18)]]],
  f: [
    0.33,
    [
      [[0.36, 0.97], ...arc(0.3, 0.8, 0.17, 0.18, 80, 180, 6), [0.13, 0]],
      [
        [0, 0.62],
        [0.31, 0.62],
      ],
    ],
  ],
  g: [0.52, [O(), [[0.52, 0.64], [0.52, -0.06], ...arc(0.27, -0.06, 0.25, 0.23, 0, -150, 9)]]],
  h: [
    0.48,
    [
      [
        [0, 1],
        [0, 0],
      ],
      [[0, 0.36], ...arc(0.24, 0.38, 0.24, 0.26, 175, 0, 10), [0.48, 0]],
    ],
  ],
  i: [
    0.02,
    [
      [
        [0, 0.64],
        [0, 0],
      ],
      dot(0, 0.88),
    ],
  ],
  j: [0.14, [[[0.12, 0.64], [0.12, -0.12], ...arc(-0.04, -0.12, 0.16, 0.16, 0, -80, 5)], dot(0.12, 0.88)]],
  k: [
    0.44,
    [
      [
        [0, 1],
        [0, 0],
      ],
      [
        [0.42, 0.64],
        [0, 0.23],
      ],
      [
        [0.15, 0.37],
        [0.45, 0],
      ],
    ],
  ],
  l: [
    0.02,
    [
      [
        [0, 1],
        [0, 0],
      ],
    ],
  ],
  m: [
    0.78,
    [
      [
        [0, 0.64],
        [0, 0],
      ],
      [[0, 0.38], ...arc(0.195, 0.41, 0.195, 0.23, 175, 0, 8), [0.39, 0]],
      [[0.39, 0.38], ...arc(0.585, 0.41, 0.195, 0.23, 175, 0, 8), [0.78, 0]],
    ],
  ],
  n: [
    0.47,
    [
      [
        [0, 0.64],
        [0, 0],
      ],
      [[0, 0.36], ...arc(0.235, 0.38, 0.235, 0.26, 175, 0, 10), [0.47, 0]],
    ],
  ],
  o: [0.54, [arc(0.27, 0.32, 0.27, 0.32, 90, 450, 20)]],
  p: [
    0.52,
    [
      [
        [0, 0.64],
        [0, -0.3],
      ],
      O(),
    ],
  ],
  q: [
    0.52,
    [
      O(),
      [
        [0.52, 0.64],
        [0.52, -0.3],
      ],
    ],
  ],
  r: [
    0.3,
    [
      [
        [0, 0.64],
        [0, 0],
      ],
      [[0, 0.34], ...arc(0.22, 0.38, 0.22, 0.26, 175, 62, 6)],
    ],
  ],
  s: [0.42, [[...arc(0.21, 0.48, 0.19, 0.16, 35, 270, 11), ...arc(0.21, 0.16, 0.21, 0.16, 90, -150, 11)]]],
  t: [
    0.33,
    [
      [[0.13, 0.9], [0.13, 0.17], ...arc(0.29, 0.17, 0.16, 0.17, 180, 290, 6)],
      [
        [0, 0.64],
        [0.32, 0.64],
      ],
    ],
  ],
  u: [
    0.48,
    [
      [[0, 0.64], [0, 0.25], ...arc(0.24, 0.25, 0.24, 0.25, 180, 360, 10)],
      [
        [0.48, 0.64],
        [0.48, 0],
      ],
    ],
  ],
  v: [
    0.48,
    [
      [
        [0, 0.64],
        [0.24, 0],
        [0.48, 0.64],
      ],
    ],
  ],
  w: [
    0.76,
    [
      [
        [0, 0.64],
        [0.19, 0],
        [0.38, 0.56],
        [0.57, 0],
        [0.76, 0.64],
      ],
    ],
  ],
  x: [
    0.46,
    [
      [
        [0, 0.64],
        [0.46, 0],
      ],
      [
        [0.46, 0.64],
        [0, 0],
      ],
    ],
  ],
  y: [
    0.48,
    [
      [
        [0, 0.64],
        [0.25, 0.02],
      ],
      [
        [0.48, 0.64],
        [0.12, -0.3],
      ],
    ],
  ],
  z: [
    0.44,
    [
      [
        [0, 0.64],
        [0.44, 0.64],
        [0, 0],
        [0.44, 0],
      ],
    ],
  ],
  ',': [
    0.06,
    [
      [
        [0.05, 0.05],
        [0, -0.13],
      ],
    ],
  ],
  '’': [
    0.06,
    [
      [
        [0.05, 1],
        [0, 0.82],
      ],
    ],
  ],
  '?': [0.42, [[...arc(0.21, 0.77, 0.21, 0.23, 165, -60, 12), [0.2, 0.42], [0.2, 0.3]], dot(0.2, 0.02)]],
  '!': [
    0.02,
    [
      [
        [0, 1],
        [0, 0.3],
      ],
      dot(0, 0.02),
    ],
  ],
  '.': [0.02, [dot(0, 0.01)]],
  ':': [0.02, [dot(0, 0.06), dot(0, 0.56)]],
  '(': [0.16, [arc(0.3, 0.4, 0.3, 0.64, 130, 230, 8)]],
  ')': [0.16, [arc(-0.14, 0.4, 0.3, 0.64, 50, -50, 8)]],
};
SMALL.I = [
  0.26,
  [
    [
      [0.13, 1],
      [0.13, 0],
    ],
    [
      [0, 1],
      [0.26, 1],
    ],
    [
      [0, 0],
      [0.26, 0],
    ],
  ],
];
SMALL['é'] = [
  0.53,
  [
    ...SMALL.e[1],
    [
      [0.2, 0.8],
      [0.36, 0.98],
    ],
  ],
];
const get = (c) => SMALL[c] || GLYPH[c] || GLYPH[c.toUpperCase()] || GLYPH[' '],
  GAP = 0.19;
const pad = (w) => (w < 0.1 ? 0.075 : 0);
export const wide = (s, h) => {
  let w = 0;
  for (const c of s) {
    const g = get(c)[0];
    w += g + 2 * pad(g) + (c === ' ' ? 0.02 : GAP);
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
    x += (w + (c === ' ' ? 0.02 : GAP)) * h;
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
  let total = 0;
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
        out.push({ p, L, len, w: fat * h, turn: turn * h, li, x: x + (cw * h * sx) / 2, y: y + h / 2 });
        total += len / (turn * h);
      }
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
  trace(p, b, ds, faint, hold) {
    this.jump(p[0][0], p[0][1], ds, faint, hold);
    let left = 0;
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1],
        [bx, by] = p[i],
        l = Math.hypot(bx - ax, by - ay);
      if (l < 1e-6) continue;
      let s = left;
      for (; s <= l; s += ds) {
        const t = s / l;
        this.put(ax + (bx - ax) * t, ay + (by - ay) * t, b * ds);
      }
      left = s - l;
    }
    const e = p.at(-1);
    this.put(e[0], e[1], b * ds);
    this.put(e[0], e[1], b * ds * 0.5);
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

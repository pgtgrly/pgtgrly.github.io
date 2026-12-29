/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* Surfaces, made the old way: a relief is built, lit from the upper left, dirtied, and cut down to the palette.
   Walls are kept a column at a time, floors a row at a time. */
import { R, LT } from './pal.js';
const h2 = (x, y, s = 0) => {
  let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 974711)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
export const seeded = (s, seek = false) => {
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  if (seek) {
    next.skip = (n) => {
      s = (s + Math.imul(n, 0x6d2b79f5)) | 0;
    };
    next.state = () => s;
  }
  return next;
};
// noise that joins up at the edges
export const vn = (x, y, p, q, s = 0) => {
  const a = Math.floor(x),
    b = Math.floor(y),
    f = x - a,
    g = y - b,
    u = f * f * (3 - 2 * f),
    v = g * g * (3 - 2 * g),
    w = (i, j) => h2(((i % p) + p) % p, ((j % q) + q) % q, s);
  return (w(a, b) * (1 - u) + w(a + 1, b) * u) * (1 - v) + (w(a, b + 1) * (1 - u) + w(a + 1, b + 1) * u) * v;
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export class Relief {
  constructor(w, h, ramp = 'steel', tone = 0.45) {
    this.w = w;
    this.h = h;
    const n = w * h;
    this.H = new Float32Array(n);
    this.T = new Float32Array(n).fill(tone);
    this.R = new Uint8Array(n).fill(R[ramp]);
    this.L = new Uint8Array(n);
    this.rnd = seeded((w * 31 + h * 7 + tone * 991) | 0);
  }
  i(x, y) {
    return (((y % this.h) + this.h) % this.h) * this.w + (((x % this.w) + this.w) % this.w);
  }
  each(x, y, w, h, f) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) f(this.i(x + i, y + j), i, j);
    return this;
  }
  // a plate with a rounded edge
  box(x, y, w, h, { z = 1, bev = 2, ramp, tone, r = 0, set = false, soft = 0.5 } = {}) {
    return this.each(x, y, w, h, (k, i, j) => {
      let e = Math.min(i, j, w - 1 - i, h - 1 - j);
      if (r) {
        const cx = Math.max(r - i, i - (w - 1 - r), 0),
          cy = Math.max(r - j, j - (h - 1 - r), 0),
          d = Math.hypot(cx, cy);
        if (d > r + 0.3) return;
        e = Math.min(e, r - d);
      }
      const q = z * Math.min(1, (e + soft) / bev);
      this.H[k] = set ? q : this.H[k] + q;
      if (ramp) this.R[k] = R[ramp];
      if (tone != null) this.T[k] = tone;
      this.L[k] = 0;
    });
  }
  hole(x, y, w, h, o = {}) {
    return this.box(x, y, w, h, { tone: 0.16, ...o, z: -(o.z ?? 2) });
  }
  pipe(x, w, { y = 0, h = this.h, z = 3, ramp, tone, base = 0 } = {}) {
    return this.each(x, y, w, h, (k, i) => {
      const q = ((i + 0.5) / w) * 2 - 1;
      this.H[k] = base + z * Math.sqrt(Math.max(0, 1 - q * q));
      if (ramp) this.R[k] = R[ramp];
      if (tone != null) this.T[k] = tone;
      this.L[k] = 0;
    });
  }
  duct(y, h, { x = 0, w = this.w, z = 3, ramp, tone, base = 0 } = {}) {
    return this.each(x, y, w, h, (k, i, j) => {
      const q = ((j + 0.5) / h) * 2 - 1;
      this.H[k] = base + z * Math.sqrt(Math.max(0, 1 - q * q));
      if (ramp) this.R[k] = R[ramp];
      if (tone != null) this.T[k] = tone;
      this.L[k] = 0;
    });
  }
  ball(cx, cy, r, { z = 2, ramp, tone, flat = 0 } = {}) {
    const s = Math.ceil(r);
    return this.each(Math.floor(cx - s), Math.floor(cy - s), s * 2 + 1, s * 2 + 1, (k, i, j) => {
      const d = Math.hypot(Math.floor(cx - s) + i + 0.5 - cx, Math.floor(cy - s) + j + 0.5 - cy) / r;
      if (d > 1) return;
      this.H[k] += z * (flat ? Math.min(1, (1 - d) / (1 - flat)) : Math.sqrt(1 - d * d));
      if (ramp) this.R[k] = R[ramp];
      if (tone != null) this.T[k] = tone;
      this.L[k] = 0;
    });
  }
  rivets(pts, r = 1.6, o = {}) {
    for (const [x, y] of pts) this.ball(x, y, r, { z: 1.6, ...o });
    return this;
  }
  lit(x, y, w, h, c) {
    return this.each(x, y, w, h, (k, i, j) => {
      const v = typeof c === 'function' ? c(i, j) : c;
      if (v) this.L[k] = v;
    });
  }
  paint(x, y, w, h, ramp, tone, f) {
    return this.each(x, y, w, h, (k, i, j) => {
      if (f && !f(i, j)) return;
      if (ramp) this.R[k] = R[ramp];
      if (tone != null) this.T[k] = tone;
    });
  }
  noise(a = 0.12, s = 8, seed = 1, { sx = s, sy = s } = {}) {
    const p = Math.max(1, Math.round(this.w / sx)),
      q = Math.max(1, Math.round(this.h / sy));
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++)
        this.T[y * this.w + x] += (vn((x / this.w) * p, (y / this.h) * q, p, q, seed) - 0.5) * a;
    return this;
  }
  grain(a = 0.08, seed = 3) {
    for (let i = 0; i < this.T.length; i++) this.T[i] += (h2(i, 7, seed) - 0.5) * a;
    return this;
  }
  dents(n, r = 5, z = -0.8) {
    for (let i = 0; i < n; i++)
      this.ball(this.rnd() * this.w, this.rnd() * this.h, r * (0.5 + this.rnd()), {
        z: z * (0.4 + this.rnd()),
      });
    return this;
  }
  scratch(n, len = 12, ramp = null, tone = 0.75) {
    for (let i = 0; i < n; i++) {
      let x = this.rnd() * this.w,
        y = this.rnd() * this.h;
      const a = this.rnd() * 6.3,
        l = len * (0.3 + this.rnd());
      for (let j = 0; j < l; j++) {
        const k = this.i(x | 0, y | 0);
        if (!this.L[k]) {
          this.H[k] -= 0.35;
          if (ramp) this.R[k] = R[ramp];
          if (tone != null) this.T[k] = this.T[k] * 0.4 + tone * 0.6;
        }
        x += Math.cos(a);
        y += Math.sin(a);
      }
    }
    return this;
  }
  // what runs down from a seam over the years
  runs(n, y0, len, ramp, tone, { w = 3, x = null } = {}) {
    for (let i = 0; i < n; i++) {
      const X = x ? x[i % x.length] : (this.rnd() * this.w) | 0,
        l = len * (0.35 + this.rnd() * 0.9),
        W = 1 + this.rnd() * w;
      for (let j = 0; j < l; j++)
        for (let q = -W; q <= W; q++) {
          const k = this.i((X + q) | 0, y0 + j),
            a = (1 - j / l) * (1 - Math.abs(q) / (W + 0.5));
          if (this.L[k]) continue;
          if (h2(X + q, y0 + j, 5) < a * 1.1) {
            this.R[k] = R[ramp];
            this.T[k] = this.T[k] * 0.45 + tone * 0.55;
          }
        }
    }
    return this;
  }
  // crevices keep the dirt
  dirt(a = 0.5, ramp = null) {
    const { w, h, H } = this,
      B = new Float32Array(H.length);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let s = 0;
        for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) s += H[this.i(x + i, y + j)];
        B[y * w + x] = s / 25 - H[y * w + x];
      }
    for (let i = 0; i < B.length; i++) {
      if (B[i] > 0) {
        this.T[i] -= B[i] * a * 0.22;
        if (ramp && B[i] > 0.5 && h2(i, 3) < B[i] * 0.5) this.R[i] = R[ramp];
      }
    }
    return this;
  }
  words(str, x, y, ramp, tone, z = 0, sc = 1) {
    for (const c of str) {
      const g = GLYPH[c.toUpperCase()] || GLYPH[' '];
      g.forEach((row, j) => {
        for (let i = 0; i < 5; i++)
          if ((row >> (4 - i)) & 1)
            for (let b = 0; b < sc; b++)
              for (let a = 0; a < sc; a++) {
                const k = this.i(x + i * sc + a, y + j * sc + b);
                if (ramp != null) {
                  if (typeof ramp === 'number') this.L[k] = ramp;
                  else {
                    this.R[k] = R[ramp];
                    this.T[k] = tone;
                  }
                }
                this.H[k] += z;
              }
      });
      x += 6 * sc;
    }
    return this;
  }
  // light it and choose the colours
  cut({ k = 0.13, dith = 0.55, flat = false, wrap = true } = {}) {
    const { w, h, H, T, L } = this,
      d = new Uint8Array(w * h),
      at = (x, y) =>
        H[wrap ? this.i(x, y) : Math.max(0, Math.min(h - 1, y)) * w + Math.max(0, Math.min(w - 1, x))];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x,
          X = at(x + 1, y) - at(x - 1, y),
          Y = at(x, y + 1) - at(x, y - 1);
        let t = T[i] + (X * 0.55 + Y * 0.85) * k;
        t = t * 15 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * dith;
        const v = L[i] || this.R[i] + Math.max(0, Math.min(15, Math.round(t)));
        d[flat ? i : x * h + y] = v || 1;
      }
    return flat ? { w, h, d, sh: Math.log2(w) } : { w, h, d };
  }
}
/* our own capitals, five by seven */
const G = `A01110 10001 10001 11111 10001 10001 10001|B11110 10001 11110 10001 10001 10001 11110|C01111 10000 10000 10000 10000 10000 01111|D11110 10001 10001 10001 10001 10001 11110|E11111 10000 10000 11110 10000 10000 11111|F11111 10000 10000 11110 10000 10000 10000|G01111 10000 10000 10011 10001 10001 01111|H10001 10001 10001 11111 10001 10001 10001|I11111 00100 00100 00100 00100 00100 11111|J00111 00001 00001 00001 00001 10001 01110|K10001 10010 11100 11000 10100 10010 10001|L10000 10000 10000 10000 10000 10000 11111|M10001 11011 10101 10101 10001 10001 10001|N10001 11001 11001 10101 10011 10011 10001|O01110 10001 10001 10001 10001 10001 01110|P11110 10001 10001 11110 10000 10000 10000|Q01110 10001 10001 10001 10101 10010 01101|R11110 10001 10001 11110 10100 10010 10001|S01111 10000 10000 01110 00001 00001 11110|T11111 00100 00100 00100 00100 00100 00100|U10001 10001 10001 10001 10001 10001 01110|V10001 10001 10001 10001 01010 01010 00100|W10001 10001 10001 10101 10101 11011 10001|X10001 01010 00100 00100 00100 01010 10001|Y10001 10001 01010 00100 00100 00100 00100|Z11111 00001 00010 00100 01000 10000 11111|000110 01001 01001 01011 01101 01001 00110|100100 01100 00100 00100 00100 00100 01110|201110 10001 00001 00110 01000 10000 11111|311110 00001 00001 01110 00001 00001 11110|400010 00110 01010 10010 11111 00010 00010|511111 10000 11110 00001 00001 10001 01110|601110 10000 11110 10001 10001 10001 01110|711111 00001 00010 00100 00100 01000 01000|801110 10001 10001 01110 10001 10001 01110|901110 10001 10001 01111 00001 00001 01110|*00100 10101 01110 11111 01110 10101 00100|.00000 00000 00000 00000 00000 01100 01100|-00000 00000 00000 01110 00000 00000 00000|/00001 00001 00010 00100 01000 10000 10000|:00000 01100 01100 00000 01100 01100 00000|>01000 00100 00010 00001 00010 00100 01000|%11001 11010 00010 00100 01000 01011 10011|_00000 00000 00000 00000 00000 00000 11111| 00000 00000 00000 00000 00000 00000 00000`;
export const GLYPH = Object.fromEntries(
  G.split('|').map((s) => [
    s[0],
    s
      .slice(1)
      .split(' ')
      .map((r) => parseInt(r, 2)),
  ]),
);

/* ---------- walls ---------- */
const grid = (x0, x1, dx, y0, y1, dy) => {
  const o = [];
  for (let y = y0; y <= y1; y += dy) for (let x = x0; x <= x1; x += dx) o.push([x + 0.5, y + 0.5]);
  return o;
};
const make = {
  // riveted iron, painted once, rusting since
  iron: () => {
    const t = new Relief(128, 128, 'rust', 0.42);
    for (const [x, y, w, h] of [
      [0, 0, 64, 80],
      [64, 0, 64, 48],
      [64, 48, 64, 80],
      [0, 80, 64, 48],
    ]) {
      t.box(x + 1, y + 1, w - 2, h - 2, { z: 2.4, bev: 2, tone: 0.4 + ((x + y) % 5) * 0.02 });
      t.rivets([...grid(x + 5, x + w - 6, (w - 11) / 3, y + 5, y + h - 6, h - 11)], 1.7, { tone: 0.56 });
    }
    t.noise(0.26, 22, 4).noise(0.16, 7, 5).dents(16, 6, -0.6);
    t.runs(16, 82, 34, 'fire', 0.32)
      .runs(12, 48, 30, 'rust', 0.24)
      .runs(9, 2, 40, 'wood', 0.22)
      .scratch(12, 9, 'rust', 0.72)
      .dirt(0.7)
      .grain(0.07);
    return t.cut();
  },
  // brick, two reds and a burnt one
  brick: () => {
    const t = new Relief(128, 128, 'steel', 0.2);
    const r = seeded(9);
    for (let j = 0; j < 16; j++)
      for (let i = 0; i < 8; i++) {
        const x = i * 16 + (j % 2) * 8,
          k = r();
        t.box(x, j * 8, 15, 7, {
          z: 1.8,
          bev: 1.6,
          ramp: k < 0.1 ? 'wood' : k < 0.24 ? 'rust' : 'brick',
          tone: k > 0.9 ? 0.26 : 0.38 + r() * 0.14,
          r: 1,
        });
      }
    t.noise(0.24, 26, 2)
      .noise(0.14, 5, 3)
      .dents(26, 3, -1.2)
      .runs(9, 0, 60, 'steel', 0.14, { w: 4 })
      .dirt(0.6)
      .grain(0.09);
    return t.cut();
  },
  // a tall cabinet of machines, every lamp with something to say
  rack: () => {
    const t = new Relief(64, 128, 'steel', 0.2),
      r = seeded(21);
    t.box(0, 0, 64, 128, { z: 3, bev: 2, tone: 0.3 });
    t.hole(5, 5, 54, 118, { z: 2.4, bev: 1, tone: 0.1 });
    let y = 7;
    while (y < 118) {
      const h = [7, 7, 11, 15][(r() * 4) | 0];
      if (y + h > 122) break;
      const k = r();
      t.box(7, y, 50, h, {
        z: 2,
        bev: 1.2,
        ramp: k < 0.22 ? 'cobalt' : k < 0.32 ? 'gold' : 'steel',
        tone: k < 0.32 ? 0.34 : 0.26 + r() * 0.1,
      });
      t.rivets(
        [
          [8.5, y + 2],
          [55.5, y + 2],
        ],
        1,
        { tone: 0.6 },
      );
      if (h === 7) {
        for (let i = 0; i < 9; i++)
          if (r() < 0.72)
            t.lit(12 + i * 3, y + 3, 2, 1, [LT.green, LT.green0, LT.lime, LT.green, LT.amber][(r() * 5) | 0]);
        for (let i = 0; i < 4; i++) t.hole(42 + i * 3, y + 2, 2, 3, { z: 0.8, bev: 1, tone: 0.08 });
      } else if (h === 11) {
        for (let i = 0; i < 6; i++)
          (t.hole(11 + i * 6, y + 2, 5, 7, { z: 1, bev: 1, tone: 0.12 }),
            t.lit(12 + i * 6, y + 7, 1, 1, r() < 0.8 ? LT.green : LT.red));
        t.lit(50, y + 3, 3, 3, r() < 0.5 ? LT.orange : LT.red);
      } else {
        t.hole(11, y + 2, 26, 11, { z: 1, bev: 1, tone: 0.06 });
        t.lit(12, y + 3, 24, 9, (i, j) =>
          j % 2 ? 0 : h2(i >> 1, j, y) < 0.55 - (i / 24) * 0.3 ? LT.blue : LT.blue0,
        );
        for (let i = 0; i < 3; i++) t.ball(43 + i * 5, y + 7.5, 2, { z: 1.6, ramp: 'bone', tone: 0.5 });
      }
      y += h + 1;
    }
    t.noise(0.1, 16, 8).dirt(0.5).grain(0.05);
    return t.cut();
  },
  // painted panels with pipes in front, coolant blue-green
  cool: () => {
    const t = new Relief(128, 128, 'teal', 0.36);
    for (let i = 0; i < 4; i++) t.box(i * 32 + 1, 1, 30, 126, { z: 2, bev: 2 });
    t.box(0, 56, 128, 5, { z: 1.4, bev: 2, ramp: 'steel', tone: 0.42 });
    t.noise(0.22, 24, 1)
      .noise(0.12, 6, 2)
      .dents(10, 6, -0.5)
      .runs(14, 60, 44, 'rust', 0.3)
      .runs(8, 1, 40, 'teal', 0.2);
    t.pipe(20, 11, { z: 5, base: 3, ramp: 'steel', tone: 0.42 })
      .pipe(33, 7, { z: 3.4, base: 3, ramp: 'gold', tone: 0.42 })
      .pipe(86, 15, { z: 6.5, base: 3, ramp: 'toxic', tone: 0.3 });
    for (const [x, w] of [
      [18, 15],
      [31, 11],
      [84, 19],
    ])
      for (const y of [14, 74, 116])
        (t.box(x, y, w, 6, { z: 2.4, bev: 2, ramp: 'steel', tone: 0.5 }),
          t.rivets(
            [
              [x + 2.5, y + 3],
              [x + w - 2.5, y + 3],
            ],
            1.2,
            { tone: 0.7 },
          ));
    t.runs(3, 80, 30, 'toxic', 0.62, { w: 1, x: [90, 97, 24] })
      .scratch(10, 8, 'steel', 0.6)
      .dirt(0.7)
      .grain(0.06);
    return t.cut();
  },
  // concrete with a stripe for people who do not look
  stone: () => {
    const t = new Relief(128, 128, 'steel', 0.4);
    for (const [x, y, w, h] of [
      [0, 0, 128, 64],
      [0, 64, 128, 64],
    ])
      t.box(x + 1, y + 1, w - 2, h - 2, { z: 1.6, bev: 2, ramp: 'bone', tone: 0.36 });
    t.noise(0.2, 30, 6)
      .noise(0.14, 10, 7)
      .noise(0.08, 3, 8)
      .dents(18, 3, -1)
      .rivets(grid(16, 112, 32, 16, 112, 32), 2.4, { z: -1.6, tone: 0.16 })
      .runs(14, 65, 50, 'moss', 0.22)
      .runs(12, 0, 60, 'steel', 0.2)
      .dirt(0.6)
      .grain(0.1);
    return t.cut();
  },
  // a post, lit from inside
  post: () => {
    const t = new Relief(64, 128, 'steel', 0.3);
    t.box(0, 0, 64, 128, { z: 2, bev: 4 });
    t.hole(22, 6, 20, 116, { z: 2, bev: 2, tone: 0.1 });
    t.lit(28, 10, 8, 108, (i, j) =>
      j % 27 > 23 ? 0 : i === 0 || i === 7 ? LT.orange : i < 3 || i > 4 ? LT.amber : LT.cream,
    );
    t.rivets(grid(7, 56, 49, 8, 120, 16), 2, { tone: 0.5 });
    t.noise(0.16, 14, 3).runs(8, 0, 60, 'rust', 0.3).dirt(0.6).grain(0.07);
    return t.cut();
  },
  // the front of a step, with a strip so nobody trips
  step: () => {
    const t = new Relief(64, 16, 'steel', 0.34);
    t.box(0, 0, 64, 4, { z: 2, bev: 1.5, tone: 0.5 }).box(0, 5, 64, 11, { z: 1, bev: 2, tone: 0.26 });
    t.lit(4, 8, 56, 2, (i, j) => (i % 14 > 11 ? 0 : j ? LT.orange : LT.amber));
    t.noise(0.14, 8, 3).grain(0.1);
    return t.cut();
  },
  edge: () => {
    const t = new Relief(64, 64, 'gold', 0.5);
    t.each(0, 0, 64, 64, (k, i, j) => {
      if ((i + j) % 32 < 16) {
        t.R[k] = R.steel;
        t.T[k] = 0.12;
      }
    });
    t.box(0, 0, 64, 64, { z: 1.4, bev: 2 })
      .noise(0.2, 12, 4)
      .scratch(16, 8, 'steel', 0.55)
      .dirt(0.4)
      .grain(0.08);
    return t.cut();
  },
  // a door that hums upward: two leaves of cobalt iron and the studio's spark
  door: () => {
    const t = new Relief(128, 128, 'cobalt', 0.3);
    t.box(0, 0, 128, 128, { z: 3, bev: 3, tone: 0.34 });
    for (const y of [8, 92]) t.box(8, y, 112, 28, { z: 1.8, bev: 3, tone: 0.4 });
    t.hole(8, 42, 112, 44, { z: 2, bev: 3, tone: 0.2 });
    for (let i = 0; i < 6; i++) t.box(12 + i * 18, 14, 12, 16, { z: 1.4, bev: 2, tone: 0.3 });
    t.each(8, 100, 112, 12, (k, i, j) => {
      if ((i + j) % 24 < 12) {
        t.R[k] = R.gold;
        t.T[k] = 0.54;
      } else {
        t.R[k] = R.steel;
        t.T[k] = 0.12;
      }
    });
    t.ball(64, 64, 20, { z: 3, ramp: 'steel', tone: 0.34, flat: 0.82 }).ball(64, 64, 15, {
      z: -2.4,
      tone: 0.1,
      flat: 0.9,
    });
    for (let y = 49; y < 80; y++)
      for (let x = 49; x < 80; x++) {
        const X = x + 0.5 - 64,
          Y = y + 0.5 - 64,
          d = Math.hypot(X, Y);
        if (d > 12) continue;
        for (let a = 0; a < 3; a++) {
          const c = Math.cos((a * Math.PI) / 3 + Math.PI / 2),
            s = Math.sin((a * Math.PI) / 3 + Math.PI / 2);
          if (Math.abs(X * s - Y * c) < 2.3) t.L[t.i(x, y)] = d < 5 ? LT.white : d < 9 ? LT.cream : LT.amber;
        }
      }
    t.rivets(grid(4, 123, 17, 4, 123, 119), 1.8, { tone: 0.6 })
      .noise(0.18, 26, 5)
      .noise(0.1, 7, 6)
      .runs(12, 36, 40, 'steel', 0.16)
      .scratch(18, 12, 'ice', 0.62)
      .dirt(0.6)
      .grain(0.06);
    return t.cut();
  },
  // what the machines are saying
  screen: () => {
    const t = new Relief(128, 64, 'steel', 0.24),
      r = seeded(5);
    t.box(0, 0, 128, 64, { z: 3, bev: 3, tone: 0.34 }).hole(5, 5, 118, 54, { z: 3, bev: 2, tone: 0.06 });
    t.lit(7, 7, 114, 50, () => LT.black);
    for (let j = 0; j < 9; j++) {
      let x = 10 + ((r() * 3) | 0) * 4;
      while (x < 112) {
        const l = (3 + r() * 14) | 0;
        for (let i = 0; i < l && x + i < 117; i++)
          for (let k = 0; k < 3; k++)
            if (h2(x + i, j * 5 + k, 3) < 0.74)
              t.lit(x + i, 10 + j * 5 + k, 1, 1, j === 4 ? LT.amber : r() < 0.12 ? LT.lime : LT.green);
        x += l + 3;
        if (r() < 0.25) break;
      }
    }
    t.rivets(
      [
        [2.5, 2.5],
        [125, 2.5],
        [2.5, 61],
        [125, 61],
      ],
      1.4,
      { tone: 0.6 },
    ).grain(0.05);
    return t.cut();
  },
  // loops of cable down a wall
  cable: () => {
    const t = new Relief(64, 128, 'wood', 0.2);
    t.box(0, 0, 64, 128, { z: 1, bev: 2, ramp: 'steel', tone: 0.22 });
    const r = seeded(3),
      C = ['fire', 'cobalt', 'gold', 'steel', 'toxic', 'rose', 'brick', 'steel'];
    for (let i = 0; i < 9; i++) {
      let x = 3 + i * 6.4;
      const w = 4 + (i % 3),
        ph = r() * 6,
        A = 1.5 + r() * 2.5;
      for (let y = 0; y < 128; y++) {
        const X = x + Math.sin((y / 128) * Math.PI * 2 * (1 + (i % 2)) + ph) * A;
        for (let q = 0; q < w; q++) {
          const u = ((q + 0.5) / w) * 2 - 1,
            k = t.i(Math.round(X) + q, y),
            z = 3 + 3.4 * Math.sqrt(1 - u * u) + (i % 2);
          if (z > t.H[k]) {
            t.H[k] = z;
            t.R[k] = R[C[i % 8]];
            t.T[k] = 0.34;
          }
        }
      }
    }
    for (const y of [18, 82])
      (t.box(0, y, 64, 9, { z: 4, bev: 2, ramp: 'steel', tone: 0.46, set: true }),
        t.each(0, y, 64, 9, (k) => {
          t.H[k] += 6;
        }),
        t.rivets(grid(5, 60, 18, y + 4, y + 4, 9), 1.5, { tone: 0.7 }));
    t.dirt(0.35).grain(0.05);
    return t.cut({ k: 0.1 });
  },
  // bars you can see through; 0 is nothing there
  bars: () => {
    const w = 64,
      h = 64,
      d = new Uint8Array(w * h);
    for (let x = 0; x < w; x++)
      for (let y = 0; y < h; y++) {
        const q = x % 16;
        if (q < 5) d[x * h + y] = R.steel + [5, 9, 7, 5, 3][q];
        if (y < 5) d[x * h + y] = R.steel + [11, 9, 7, 5, 3][y];
        if (y > 58) d[x * h + y] = R.steel + [10, 8, 6, 4, 2][y - 59];
      }
    return { w, h, d };
  },
};
/* ---------- floors and ceilings ---------- */
const lay = {
  grate: () => {
    const t = new Relief(64, 64, 'steel', 0.3);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++)
        for (let b = 0; b < 3; b++)
          (i + j) % 2
            ? t.hole(i * 16 + 2 + b * 5, j * 16 + 2, 3, 12, { z: 2, bev: 1, tone: 0.07 })
            : t.hole(i * 16 + 2, j * 16 + 2 + b * 5, 12, 3, { z: 2, bev: 1, tone: 0.07 });
    t.noise(0.18, 20, 3).runs(4, 0, 20, 'rust', 0.34, { w: 5 }).grain(0.09);
    return t.cut({ flat: true });
  },
  slab: () => {
    const t = new Relief(64, 64, 'bone', 0.3);
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 2; i++)
        t.box(i * 32, j * 32, 31, 31, { z: 1.6, bev: 2, tone: 0.3 + ((i + j) % 2) * 0.05 });
    t.noise(0.24, 16, 5)
      .noise(0.14, 5, 6)
      .dents(12, 3, -0.8)
      .scratch(6, 10, 'steel', 0.4)
      .dirt(0.6)
      .grain(0.1);
    return t.cut({ flat: true });
  },
  rusty: () => {
    const t = new Relief(64, 64, 'rust', 0.3);
    t.box(0, 0, 63, 63, { z: 1.8, bev: 2 });
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 8; i++) {
        const a = (i + j) % 2;
        t.box(i * 8 + (a ? 1 : 3), j * 8 + (a ? 3 : 1), a ? 6 : 2, a ? 2 : 6, { z: 1.2, bev: 1, tone: 0.46 });
      }
    t.noise(0.28, 18, 2).noise(0.12, 5, 3).dirt(0.4).grain(0.08);
    return t.cut({ flat: true });
  },
  tile: () => {
    const t = new Relief(64, 64, 'cobalt', 0.2);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++)
        t.box(i * 16, j * 16, 15, 15, {
          z: 1.5,
          bev: 2,
          ramp: (i + j) % 2 ? 'cobalt' : 'steel',
          tone: (i + j) % 2 ? 0.3 : 0.24,
        });
    t.noise(0.18, 16, 7).noise(0.1, 6, 8).scratch(5, 9, 'ice', 0.5).dirt(0.6).grain(0.08);
    return t.cut({ flat: true });
  },
  lamp: () => {
    const t = new Relief(64, 64, 'steel', 0.28);
    t.box(0, 0, 64, 64, { z: 2, bev: 2 });
    for (const y of [6, 36]) {
      t.hole(5, y, 54, 22, { z: 2, bev: 2, tone: 0.1 });
      t.lit(8, y + 3, 48, 16, (i, j) =>
        j < 2 || j > 13 ? LT.orange : j < 4 || j > 11 ? LT.amber : LT.cream,
      );
    }
    t.grain(0.05);
    return t.cut({ flat: true });
  },
  roof: () => {
    const t = new Relief(64, 64, 'wood', 0.22);
    for (let i = 0; i < 4; i++) t.box(i * 16, 0, 15, 64, { z: 1.8, bev: 3, ramp: 'steel', tone: 0.2 });
    t.duct(24, 14, { z: 4, base: 2, ramp: 'rust', tone: 0.3 });
    t.noise(0.2, 14, 4).dirt(0.6).grain(0.08);
    return t.cut({ flat: true });
  },
};
// coolant that glows: eight pictures, one after another
const slime = (n) => {
  const w = 64,
    d = new Uint8Array(4096),
    a = (n / 8) * Math.PI * 2;
  for (let y = 0; y < w; y++)
    for (let x = 0; x < w; x++) {
      const X = x + 5 * Math.sin(((y * 2) / 64) * Math.PI * 2 + a),
        Y = y + 5 * Math.sin(((x * 2) / 64) * Math.PI * 2 + a * 1),
        v = vn(X / 8, Y / 8, 8, 8, 4),
        u = vn(X / 4 + 3, Y / 4, 16, 16, 9),
        c = Math.abs(v - 0.5) * 2,
        t = 0.86 - c * 0.62 + (u - 0.5) * 0.3;
      d[y * w + x] =
        R.toxic +
        Math.max(
          3,
          Math.min(15, Math.round((1 - t) * 14 + 2 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.9)),
        );
    }
  return { w, h: w, d, sh: 6, lit: true };
};
/* the sky over the machine room's one window: dusk behind a town of masts and chimneys */
export function dusk() {
  const w = 512,
    h = 160,
    d = new Uint8Array(w * h),
    r = seeded(77);
  const G = [
    ['cobalt', 1],
    ['cobalt', 3],
    ['violet', 4],
    ['violet', 7],
    ['rose', 7],
    ['rose', 9],
    ['fire', 9],
    ['fire', 11],
    ['gold', 13],
  ];
  for (let x = 0; x < w; x++)
    for (let y = 0; y < h; y++) {
      const cl =
          vn(x / 26, y / 5, Math.round(w / 26), 40, 2) * 0.6 +
          vn(x / 9, y / 3, Math.round(w / 9), 60, 3) * 0.4,
        q = Math.max(0, Math.min(7.98, (y / h) * 9.4 + (cl - 0.5) * 1.7 - 0.4)),
        a = q | 0,
        f = q - a,
        k = BAYER[(y & 3) * 4 + (x & 3)] / 16;
      const [n, t] = f > k ? G[a + 1] : G[a];
      d[x * h + y] = R[n] + Math.max(0, Math.min(15, t + (cl > 0.62 ? 1 : 0)));
      if (y < 60 && h2(x, y, 8) > 0.9975) d[x * h + y] = h2(x, y, 9) > 0.5 ? R.ice + 14 : R.ice + 10;
    }
  // a low sun, big and flattened, with bars of cloud across it
  for (let x = 0; x < w; x++)
    for (let y = 0; y < h; y++) {
      const X = x - 150,
        Y = (y - 112) * 1.06,
        D = Math.hypot(X, Y);
      if (D < 24) {
        if (y > 112 && (y - 112) % 6 < (y - 110) / 6) continue;
        d[x * h + y] = R.fire + Math.min(15, 14 + (y < 104 ? 1 : 0));
      }
    }
  let x = 0;
  while (x < w) {
    const W = (5 + r() * 22) | 0,
      T = (126 - r() * 20 - (r() < 0.12 ? 26 : 0)) | 0,
      far = r() < 0.5;
    for (let i = 0; i < W && x + i < w; i++)
      for (let y = far ? T + 6 : T; y < h; y++) d[(x + i) * h + y] = far ? R.violet + 2 : R.cobalt + 1;
    if (!far)
      for (let j = T + 3; j < 156; j += 4)
        for (let i = 2; i < W - 2; i += 3)
          if (r() < 0.3) d[Math.min(w - 1, x + i) * h + j] = r() < 0.7 ? LT.amber : LT.cyan;
    if (r() < 0.42) {
      const m = Math.min(w - 1, x + (W >> 1)),
        hh = (10 + r() * 26) | 0;
      for (let j = 0; j < hh; j++) d[m * h + T - j] = R.cobalt + 1;
      if (j2(m, hh)) d[m * h + T - hh] = LT.red;
      for (let j = 4; j < hh; j += 6)
        for (const q of [-2, -1, 1, 2]) d[((m + q + w) % w) * h + T - j] = R.cobalt + 1;
    }
    x += W + (r() < 0.3 ? 3 : 0);
  }
  return { w, h, d };
}
const j2 = (a, b) => h2(a, b) > 0.3;
const kept = {};
export const wall = (n) => (kept[n] ||= make[n]());
export const floor = (n) => (kept['_' + n] ||= n.startsWith('slime') ? slime(+n.slice(5)) : lay[n]());
export const names = [Object.keys(make), Object.keys(lay)];

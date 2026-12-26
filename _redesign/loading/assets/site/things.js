/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the little world is made of: a dozen plain shapes, put together into houses, trees, boats and beasts.
import { TAU, rng, clamp } from './tube.js';
import { BOX, CYL, CONE, BALL, ROOF, RING, CUT, LEAF, SHAPES } from './glass.js';
const memo = {};
export const rgb = (c) =>
  typeof c !== 'string' ? c : (memo[c] ||= [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255));
export const PLANK = 1,
  BRICK = 2,
  GLOW = 3,
  THATCH = 4,
  WATER = 5,
  STONE = 6,
  LEAVES = 7,
  STRIPE = 8,
  TILE = 9,
  TIMBER = 10,
  EARTH = 11,
  BARS = 12;

// one shape at one place. It stands on its foot, so it can grow out of the ground
export function put(out, X, s, x, y, z, w, h, d, col, o = 0) {
  const k = X.s ?? 1,
    a = X.ry || 0,
    ca = Math.cos(a),
    sa = Math.sin(a),
    px = X.x + (ca * x + sa * z) * k,
    py = X.y + y * k,
    pz = X.z + (-sa * x + ca * z) * k,
    A = a + (o.ry || 0),
    c = Math.cos(A),
    S = Math.sin(A),
    rz = o.rz || 0,
    rx = o.rx || 0,
    cz = Math.cos(rz),
    sz = Math.sin(rz),
    cx = Math.cos(rx),
    sx = Math.sin(rx);
  w *= k;
  h *= k;
  d *= k;
  // turn about the upright, then lean sideways, then forwards
  const m00 = cz,
    m01 = -sz * cx,
    m02 = sz * sx,
    m10 = sz,
    m11 = cz * cx,
    m12 = -cz * sx,
    m20 = 0,
    m21 = sx,
    m22 = cx,
    C = rgb(col),
    G = X.g ?? 1,
    a0 = o.a ?? X.a ?? -2,
    b0 = o.b ?? a0 + (X.b ?? 0.006);
  if (G !== 1) {
    w *= 0.5 + 0.5 * G;
    d *= 0.5 + 0.5 * G;
    h *= Math.max(0.001, G);
  }
  out[s].push(
    (c * m00 + S * m20) * w,
    (c * m01 + S * m21) * h,
    (c * m02 + S * m22) * d,
    px,
    m10 * w,
    m11 * h,
    m12 * d,
    py,
    (-S * m00 + c * m20) * w,
    (-S * m01 + c * m21) * h,
    (-S * m02 + c * m22) * d,
    pz,
    C[0],
    C[1],
    C[2],
    o.em || 0,
    o.t || 0,
    o.gl || 0,
    a0,
    b0,
    (o.sway || 0) * k,
    o.seed ?? (((x * 7.3 + z * 3.1 + y) % 1) + 1) % 1,
  );
}
export const blank = () => Array.from({ length: SHAPES }, () => []);

// a place to build in: knows where its floor is, and lets each thing arrive a moment after the last
export class Yard {
  constructor(out, X, r, world) {
    this.o = out;
    this.X = X;
    this.r = r;
    this.w = world;
    this.k = 0;
  }
  p(s, x, y, z, w, h, d, c, o) {
    const a = this.X.a;
    if (a != null) {
      this.X.a = a + Math.min(this.k++, 60) * 0.00012 + y * 0.0035 * (this.X.s ?? 1);
    }
    put(this.o, this.X, s, x, y, z, w, h, d, c, o);
    this.X.a = a;
    return this;
  }
  box(x, y, z, w, h, d, c, o) {
    return this.p(BOX, x, y, z, w, h, d, c, o);
  }
  cyl(x, y, z, w, h, d, c, o) {
    return this.p(CYL, x, y, z, w, h, d ?? w, c, o);
  }
  cone(x, y, z, w, h, c, o) {
    return this.p(CONE, x, y, z, w, h, w, c, o);
  }
  ball(x, y, z, w, c, o) {
    return this.p(BALL, x, y, z, w, o?.h ?? w, o?.d ?? w, c, o);
  }
  roof(x, y, z, w, h, d, c, o) {
    return this.p(ROOF, x, y, z, w, h, d, c, o);
  }
  ring(x, y, z, w, c, o) {
    return this.p(RING, x, y, z, w, w, o?.d ?? w, c, o);
  }
  cut(x, y, z, w, h, c, o) {
    return this.p(CUT, x, y, z, w, h, o?.d ?? w, c, o);
  }
  leaf(x, y, z, w, c, o) {
    return this.p(LEAF, x, y, z, w, o?.h ?? w, o?.d ?? w, c, { t: LEAVES, sway: 0.02, ...o });
  }
  at(x, y, z, ry, s, f) {
    const X = this.X,
      k = X.s ?? 1,
      a = X.ry || 0,
      c = Math.cos(a),
      S = Math.sin(a);
    this.X = {
      ...X,
      x: X.x + (c * x + S * z) * k,
      y: X.y + y * k,
      z: X.z + (-S * x + c * z) * k,
      ry: a + ry,
      s: k * s,
    };
    f(this);
    this.X = X;
    return this;
  }
  n(a, b) {
    return a + (b - a) * this.r();
  }
  pick(a) {
    return a[Math.floor(this.r() * a.length)];
  }
  lamp(x, y, z, r, c, flick = 0) {
    const X = this.X,
      k = X.s ?? 1,
      a = X.ry || 0,
      C = rgb(c),
      L = [
        X.x + (Math.cos(a) * x + Math.sin(a) * z) * k,
        X.y + y * k,
        X.z + (-Math.sin(a) * x + Math.cos(a) * z) * k + 0.1,
        r * k,
        C[0] * C[0],
        C[1] * C[1],
        C[2] * C[2],
        flick,
        X.a ?? -2,
        this.w?.lo ?? -99,
        this.w?.hi ?? 99,
        0,
      ];
    (this.w ? this.w.lamps : this.lamps).push(...L);
    return this;
  }

  /* growing things */
  grass(x, z, w, d, n, c = '#7da33c', h = 0.1) {
    for (let i = 0; i < n; i++)
      this.cone(x + this.n(-w, w) / 2, 0, z + this.n(-d, d) / 2, 0.035, h * this.n(0.6, 1.4), c, {
        sway: 0.05,
        rz: this.n(-0.3, 0.3),
      });
    return this;
  }
  tree(x, z, h, c = '#5f8f3a', o = {}) {
    const t = o.t || '#5a4030';
    this.cut(x, 0, z, h * 0.12, h * 0.55, t, { t: PLANK, rz: this.n(-0.06, 0.06) });
    for (let i = 0; i < (o.n || 6); i++) {
      const a = i * 2.4 + this.r(),
        q = i ? 0.19 * h : 0;
      this.leaf(
        x + Math.cos(a) * q,
        h * (0.34 + (i % 3) * 0.13),
        z + Math.sin(a) * q * 0.8,
        h * this.n(0.36, 0.5),
        i % 3 === 1 && o.c2 ? o.c2 : c,
        { sway: 0.03 },
      );
    }
    if (o.fruit)
      for (let i = 0; i < 7; i++) {
        const a = i * 2.1;
        this.ball(
          x + Math.cos(a) * h * 0.3,
          h * this.n(0.42, 0.8),
          z + 0.12 * h + Math.sin(a) * h * 0.16,
          h * 0.07,
          o.fruit,
          { sway: 0.03 },
        );
      }
    return this;
  }
  pine(x, z, h, c = '#2f5d3a') {
    this.cyl(x, 0, z, h * 0.08, h * 0.3, null, '#4a3426');
    for (let i = 0; i < 4; i++)
      this.cone(x, h * (0.16 + i * 0.19), z, h * (0.46 - i * 0.09), h * 0.36, c, { t: THATCH, sway: 0.02 });
    return this;
  }
  palm(x, z, h, c = '#3f8a45') {
    const l = this.n(-0.12, 0.12);
    this.cut(x, 0, z, h * 0.1, h * 0.8, '#7a5a3a', { t: PLANK, rz: l });
    const tx = x - Math.sin(l) * h * 0.8;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      this.cone(tx, h * 0.78, z, h * 0.09, h * 0.46, c, { ry: a, rz: 1.75, sway: 0.06, d: 0.02 });
    }
    this.ball(tx, h * 0.72, z, h * 0.1, '#6b4a2a');
    return this;
  }
  fern(x, z, h, c = '#4c8c42') {
    for (let i = 0; i < 9; i++)
      this.cone(x, 0, z, h * 0.16, h * this.n(0.7, 1.05), c, {
        ry: (i / 9) * TAU,
        rz: this.n(0.5, 1.05),
        sway: 0.08,
        t: THATCH,
      });
    return this;
  }
  reeds(x, z, w, n, h = 0.8, c = '#8ba34a') {
    for (let i = 0; i < n; i++) {
      const X = x + this.n(-w, w) / 2,
        Z = z + this.n(-0.12, 0.12),
        H = h * this.n(0.55, 1);
      this.box(X, 0, Z, 0.022, H, 0.012, c, { sway: 0.12, rz: this.n(-0.08, 0.08) });
      if (i % 3 === 0) this.cyl(X, H * 0.86, Z, 0.045, 0.15, null, '#6e4526', { sway: 0.1 });
    }
    return this;
  }
  bush(x, z, h, c = '#5c8c3c') {
    for (let i = 0; i < 3; i++)
      this.leaf(x + this.n(-0.4, 0.4) * h, 0, z + this.n(-0.3, 0.3) * h, h * this.n(0.6, 0.95), c);
    return this;
  }
  flowers(x, z, w, d, n, cs = ['#e2574c', '#f3c33c', '#f2f0e6']) {
    for (let i = 0; i < n; i++) {
      const X = x + this.n(-w, w) / 2,
        Z = z + this.n(-d, d) / 2,
        h = this.n(0.07, 0.15);
      this.box(X, 0, Z, 0.012, h, 0.012, '#5d8a3a', { sway: 0.04 }).ball(X, h, Z, 0.05, this.pick(cs), {
        sway: 0.04,
      });
    }
    return this;
  }
  rock(x, z, s, c = '#8d8a80') {
    this.ball(x, -0.1 * s, z, s, c, { h: s * 0.8, t: STONE, ry: this.n(0, 3) });
    return this;
  }

  /* made things */
  fire(x, z, s = 1, big = 0) {
    for (let i = 0; i < 4; i++)
      this.cyl(x, 0.02, z, 0.035 * s, 0.2 * s, null, '#4a2e1c', { rz: 1.2, ry: i * 1.57 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      this.ball(x + Math.cos(a) * 0.13 * s, 0, z + Math.sin(a) * 0.13 * s, 0.06 * s, '#77716a');
    }
    this.lamp(x, 0.25 * s, z, (big || 1.15) * s, '#ff9a3c', 0.35);
    this.w?.fires.push({ x: this.X.x + x, y: this.X.y, z: this.X.z + z, s, a: this.X.a, k: this.w.cell.k });
    return this;
  }
  hut(x, z, w, h, c = '#a98650', r = '#c9a45c') {
    return this.cyl(x, 0, z, w, h * 0.5, null, c, { t: PLANK })
      .cone(x, h * 0.42, z, w * 1.35, h * 0.62, r, { t: THATCH })
      .box(x + w * 0.08, 0, z + w * 0.47, w * 0.26, h * 0.34, 0.03, '#2a1a10')
      .ball(x, h * 0.97, z, 0.05, '#6b4a2a');
  }
  tent(x, z, w, h, c = '#b98a5a', ry = 0) {
    return this.at(x, 0, z, ry, 1, (y) => {
      y.roof(0, 0, 0, w, h, w * 0.9, c, { t: THATCH })
        .box(0, h * 0.93, 0, w * 1.04, 0.035, 0.035, '#5a3a22')
        .box(w * 0.505, 0, 0, 0.02, h * 0.55, w * 0.2, '#2a1810');
      for (const s of [-1, 1])
        y.box(s * w * 0.5, 0, 0, 0.03, h * 1.2, 0.03, '#5a3a22', { rx: 0.25 }).box(
          s * w * 0.5,
          0,
          0,
          0.03,
          h * 1.2,
          0.03,
          '#5a3a22',
          { rx: -0.25 },
        );
    });
  }
  house(x, z, w, h, d, o = {}) {
    const { wall = '#e8d6b4', roof = '#b5492f', t = TIMBER, ry = 0, pitch = 0.45, chim = 1, rt = TILE } = o;
    return this.at(x, 0, z, ry, 1, (y) => {
      y.box(0, 0, 0, w, h, d, wall, { t })
        .box(0, 0, 0, w * 1.05, 0.06, d * 1.05, '#7d766a', { t: STONE })
        .roof(0, h, 0, w * 1.16, w * pitch, d * 1.2, roof, { t: rt })
        .box(w * (o.door ?? -0.2), 0, d / 2, w * 0.2, Math.min(0.36, h * 0.6), 0.03, o.dc || '#4b2d1a', {
          t: PLANK,
        });
      if (chim) y.box(w * 0.28, h + 0.02, -d * 0.12, 0.09, w * pitch + 0.08, 0.09, '#8a5a45', { t: BRICK });
      if (o.sign) y.box(w * 0.3, h * 0.55, d / 2 + 0.06, 0.02, 0.14, 0.14, o.sign);
    });
  }
  tower(x, z, w, h, d, c = '#8fa3ad', t = GLOW, top = 1) {
    this.box(x, 0, z, w, h, d, c, { t, gl: 0.25 });
    if (top)
      this.box(x, h, z, w * 0.6, 0.08, d * 0.6, c).box(x + w * 0.1, h, z, 0.015, 0.3, 0.015, '#c8c8c8');
    return this;
  }
  post(x, z, h = 0.62, c = '#ffd9a0') {
    return this.cyl(x, 0, z, 0.03, h, null, '#2c2f33')
      .ball(x, h - 0.02, z, 0.085, c, { em: 0.95 })
      .lamp(x, h, z, 0.85, c);
  }
  stall(x, z, c = '#c4412f', goods = '#e9a13a', ry = 0) {
    return this.at(x, 0, z, ry, 1, (y) => {
      for (const a of [-0.2, 0.2])
        for (const b of [-0.13, 0.13]) y.box(a, 0, b, 0.022, 0.52 - b * 0.5, 0.022, '#6a4a30');
      y.box(0, 0, 0.04, 0.44, 0.2, 0.24, '#8a6440', { t: PLANK }).box(0, 0.47, 0.02, 0.52, 0.03, 0.42, c, {
        t: STRIPE,
        rx: 0.28,
      });
      for (let i = 0; i < 9; i++)
        y.ball(-0.17 + (i % 5) * 0.085, 0.2, 0.02 + (i > 4 ? 0.09 : 0), 0.075, goods);
    });
  }
  crate(x, z, s = 0.16, c = '#a9793f') {
    return this.box(x, 0, z, s, s, s, c, { t: PLANK, ry: this.n(-0.4, 0.4) });
  }
  barrel(x, z, s = 0.2, y = 0) {
    return this.cyl(x, y, z, s * 0.8, s * 1.1, null, '#8a5c34', { t: PLANK })
      .cyl(x, y + s * 0.75, z, s * 0.86, s * 0.1, null, '#3a3a3a')
      .cyl(x, y + s * 0.2, z, s * 0.86, s * 0.1, null, '#3a3a3a');
  }
  fence(x0, x1, z, c = '#8a6a48') {
    const n = Math.max(2, Math.round((x1 - x0) / 0.16));
    for (let i = 0; i <= n; i++) this.box(x0 + ((x1 - x0) * i) / n, 0, z, 0.025, 0.2, 0.025, c);
    for (const h of [0.08, 0.15]) this.box((x0 + x1) / 2, h, z, x1 - x0, 0.02, 0.015, c);
    return this;
  }
  bench(x, z, ry = 0, c = '#7a5636') {
    return this.at(x, 0, z, ry, 1, (y) =>
      y
        .box(0, 0.1, 0, 0.4, 0.03, 0.13, c)
        .box(-0.15, 0, 0, 0.03, 0.1, 0.1, c)
        .box(0.15, 0, 0, 0.03, 0.1, 0.1, c),
    );
  }
  ladder(x, z, h) {
    this.box(x - 0.06, 0, z, 0.02, h, 0.02, '#9a7348').box(x + 0.06, 0, z, 0.02, h, 0.02, '#9a7348');
    for (let i = 1; i < h * 9; i++) this.box(x, i / 9, z, 0.12, 0.015, 0.015, '#b88a58');
    return this;
  }
  steps(x, z, n, w, c, dir = 1) {
    for (let i = 0; i < n; i++) this.box(x + dir * i * 0.09, 0, z, 0.09, (i + 1) * 0.07, w, c, { t: STONE });
    return this;
  }
  bunting(x0, y0, x1, y1, z, n, cs) {
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n,
        X = x0 + (x1 - x0) * u,
        Y = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 0.22;
      this.cone(X, Y, z, 0.07, -0.1, cs[i % cs.length], { sway: 0.3, d: 0.01 }).box(
        X,
        Y,
        z,
        ((x1 - x0) / n) * 1.04,
        0.008,
        0.008,
        '#4a3a2c',
      );
    }
    return this;
  }
  water(x, z, w, d, c = '#3c8f9a', y = 0.012, h = 0.05) {
    return this.box(x, y - h + 0.04, z, w, h, d, c, { t: WATER, gl: 1 });
  }
}

/* beasts, drawn afresh every frame because they move. "e" draws one shape */
export const pen = (out, X) => {
  const y = new Yard(out, X, () => 0.5);
  y.lamps = [];
  return y;
};
export function beast(y, kind, t, gait) {
  // gait: how far it has walked; standing still, it breathes
  const B = BEASTS[kind],
    s = B.s || 1,
    L = B.leg,
    w = B.w,
    l = B.l,
    br = 1 + 0.02 * Math.sin(t * 2),
    g = Math.sin(gait * 11),
    leg = (x, z, a) => {
      y.cyl(x, L + 0.02, z, 0.055 * (B.lw || 1), -L - 0.02, null, B.lc || B.c, { rz: a * 0.5 });
    };
  leg(l * 0.36, w * 0.3, g);
  leg(l * 0.3, -w * 0.3, -g);
  leg(-l * 0.3, w * 0.3, -g);
  leg(-l * 0.36, -w * 0.3, g);
  y.p(
    B.wool ? LEAF : BALL,
    0,
    L - w * 0.12,
    0,
    l * 1.1,
    w * 1.15 * br * (B.fat || 1),
    w * 1.05,
    B.c,
    B.wool ? { t: 0 } : { t: B.t || 0 },
  );
  if (B.neck) {
    const n = B.neck,
      a = B.na ?? -0.5,
      nod = Math.sin(t * 0.7) * 0.06;
    y.p(CUT, l * 0.4, L + w * 0.45, 0, w * 0.5 * (B.nw || 1), n, w * 0.5 * (B.nw || 1), B.c, { rz: a + nod });
    const hx = l * 0.4 - Math.sin(a + nod) * n,
      hy = L + w * 0.45 + Math.cos(a + nod) * n;
    y.p(BALL, hx + B.h * 0.35, hy - B.h * 0.3, 0, B.h * 1.5, B.h * 0.8, B.h * 0.8, B.hc || B.c);
    if (B.horn)
      for (const q of [-1, 1])
        y.p(CONE, hx + B.h * 0.1, hy + B.h * 0.3, q * B.h * 0.28, 0.03, B.horn, 0.03, B.hornc || '#efe6d0', {
          rx: q * 0.7,
          rz: -0.2,
        });
    if (B.ear)
      for (const q of [-1, 1])
        y.p(BALL, hx, hy + B.h * 0.05, q * B.h * 0.5, B.h * 0.22, B.ear, B.h * 0.5, B.c);
    if (B.tusk)
      for (const q of [-1, 1])
        y.p(CONE, hx + B.h * 0.7, hy - B.h * 0.25, q * B.h * 0.3, 0.05, B.tusk, 0.05, '#f4ead2', {
          rz: -1.9 + 0.3 * Math.sin(t * 0.5),
        });
    if (B.trunk)
      for (let i = 0; i < 4; i++)
        y.p(
          BALL,
          hx + B.h * (0.95 + 0.06 * Math.sin(t + i)),
          hy - B.h * (0.25 + i * 0.32),
          0,
          B.h * (0.4 - i * 0.06),
          B.h * 0.42,
          B.h * (0.4 - i * 0.06),
          B.c,
        );
  }
  y.p(CONE, -l * 0.5, L + w * 0.5, 0, 0.035 * (B.tw || 1), B.tail || 0.15, 0.035 * (B.tw || 1), B.tc || B.c, {
    rz: (B.ta ?? 2.6) + Math.sin(t * 3 + gait) * 0.25,
  });
  return s;
}
const BEASTS = {
  cow: {
    c: '#d9cdb8',
    leg: 0.15,
    w: 0.2,
    l: 0.4,
    neck: 0.1,
    na: -1.1,
    h: 0.12,
    horn: 0.08,
    tail: 0.18,
    hc: '#8a5a3c',
  },
  ox: { c: '#6b4630', leg: 0.16, w: 0.24, l: 0.46, neck: 0.1, na: -1.2, h: 0.14, horn: 0.13, tail: 0.18 },
  sheep: {
    c: '#f2ede0',
    leg: 0.09,
    w: 0.19,
    l: 0.26,
    neck: 0.06,
    na: -0.9,
    h: 0.09,
    tail: 0.05,
    wool: 1,
    hc: '#3a322c',
    lc: '#3a322c',
  },
  dog: {
    c: '#a8733f',
    leg: 0.09,
    w: 0.08,
    l: 0.2,
    neck: 0.06,
    na: -0.8,
    h: 0.075,
    tail: 0.11,
    ta: 0.6,
    ear: 0.05,
  },
  cat: {
    c: '#2a2a2e',
    leg: 0.06,
    w: 0.065,
    l: 0.15,
    neck: 0.03,
    na: -0.6,
    h: 0.065,
    tail: 0.14,
    ta: 0.2,
    ear: 0.05,
  },
  horse: {
    c: '#8a5230',
    leg: 0.24,
    w: 0.17,
    l: 0.4,
    neck: 0.2,
    na: -0.6,
    h: 0.1,
    tail: 0.2,
    tc: '#2c1a10',
    ear: 0.06,
  },
  camel: { c: '#c99b5f', leg: 0.28, w: 0.2, l: 0.38, neck: 0.26, na: -0.7, h: 0.1, tail: 0.14, fat: 1.5 },
  pig: { c: '#e8a79a', leg: 0.06, w: 0.15, l: 0.25, neck: 0.03, na: -1.3, h: 0.1, tail: 0.05, ear: 0.06 },
  goat: {
    c: '#c9c1b2',
    leg: 0.13,
    w: 0.13,
    l: 0.24,
    neck: 0.1,
    na: -0.5,
    h: 0.08,
    horn: 0.1,
    hornc: '#5a4a3a',
    tail: 0.06,
    ta: 0.5,
  },
  mammoth: {
    c: '#6e4a30',
    leg: 0.26,
    w: 0.52,
    l: 0.74,
    neck: 0.12,
    na: -1.0,
    h: 0.32,
    tusk: 0.42,
    trunk: 1,
    tail: 0.2,
    t: THATCH,
    lw: 2.6,
    ear: 0.22,
  },
  long: {
    c: '#5f9470',
    leg: 0.3,
    w: 0.42,
    l: 0.85,
    neck: 1.35,
    na: -0.22,
    nw: 0.55,
    h: 0.16,
    tail: 0.95,
    ta: 1.75,
    tw: 6,
    lw: 2.4,
  },
  dino: {
    c: '#c98a3a',
    leg: 0.14,
    w: 0.18,
    l: 0.34,
    neck: 0.16,
    na: -0.5,
    h: 0.11,
    tail: 0.36,
    ta: 1.6,
    tw: 3.4,
  },
  ape: { c: '#4a3428', leg: 0.1, w: 0.15, l: 0.2, neck: 0.06, na: -0.5, h: 0.11, tail: 0.02, hc: '#8a6048' },
};
export function fish(y, x, yy, z, l, dir, t, c, o = {}) {
  const a = Math.sin(t * 9 + x * 5) * 0.35;
  y.at(x, yy, z, dir < 0 ? Math.PI : 0, l, (q) => {
    q.p(BALL, 0, -0.2, 0, 1, 0.42, 0.2, c, { gl: 0.3 })
      .p(CONE, -0.4, 0, 0, 0.34, 0.42, 0.05, o.c2 || c, { rz: 1.57, ry: a })
      .p(CONE, 0, 0.15, 0, 0.3, 0.22, 0.04, o.c2 || c)
      .ball(0.32, 0.02, 0.08, 0.09, '#111111');
    if (o.legs)
      for (const e of [-0.18, 0.2])
        q.p(CYL, e, -0.12, 0.08, 0.06, -0.2, 0.06, c, { rz: Math.sin(t * 6 + e * 9) * 0.5 });
  });
}
export function bird(y, x, yy, z, s, dir, t, c = '#f4f1e8') {
  const f = Math.sin(t * 10 + x * 3) * 0.7;
  y.at(x, yy, z, dir < 0 ? Math.PI : 0, s, (q) =>
    q
      .p(BALL, 0, -0.12, 0, 0.9, 0.28, 0.26, c)
      .p(BALL, 0.38, 0.02, 0, 0.26, 0.22, 0.2, c)
      .p(CONE, 0.5, 0.12, 0, 0.07, 0.16, 0.07, '#e59a2c', { rz: -1.57 })
      .p(BOX, 0, 0, 0.1, 0.34, 0.03, 0.75, c, { rx: -f - 1.57 + 1.57 })
      .p(BOX, 0, 0, -0.1, 0.34, 0.03, 0.75, c, { rx: f }),
  );
}
export const lerpHex = (a, b, t) => {
  a = rgb(a);
  b = rgb(b);
  t = clamp(t);
  return a.map((v, i) => v + (b[i] - v) * t);
};
export { BOX, CYL, CONE, BALL, ROOF, RING, CUT, LEAF, rng };

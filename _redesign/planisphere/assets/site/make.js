/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Solid things out of triangles: lofts, pipes, boxes, boulders, trees, palms and people.
// x is to the right, y is ahead, z is up, all in metres, and the eye is at 0, 0, 0.
export const TAU = Math.PI * 2,
  clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
  mix = (a, b, t) => a + (b - a) * t,
  smooth = (a, b, v) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
export const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len = (a) => Math.hypot(a[0], a[1], a[2]),
  unit = (a) => {
    const l = len(a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  lerp = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const H = (x, y, s) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export function noise(x, y, s = 0) {
  const X = Math.floor(x),
    Y = Math.floor(y),
    u = x - X,
    v = y - Y,
    a = u * u * (3 - 2 * u),
    b = v * v * (3 - 2 * v);
  return mix(mix(H(X, Y, s), H(X + 1, Y, s), a), mix(H(X, Y + 1, s), H(X + 1, Y + 1, s), a), b);
}
export function fbm(x, y, s = 0, o = 4) {
  let k = 0.5,
    v = 0;
  for (let i = 0; i < o; i++) {
    v += k * noise(x, y, s + i);
    x = x * 2.03 + 7.1;
    y = y * 2.03 + 3.7;
    k *= 0.5;
  }
  return v / (1 - 2 * k);
}
export const rgb = (h) => (typeof h === 'string' ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : h);
// what a surface is made of, for the light
export const MAT = {
  plain: 0,
  leaf: 1,
  rock: 2,
  bark: 3,
  turf: 4,
  cloth: 5,
  glow: 6,
  skin: 7,
  brick: 8,
  wet: 9,
  tent: 10,
  wood: 11,
  dry: 12,
};
// three by four, rows first
export const M = {
  one: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0],
  at: (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z],
  size: (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0],
  rx(a) {
    const c = Math.cos(a),
      s = Math.sin(a);
    return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0];
  },
  ry(a) {
    const c = Math.cos(a),
      s = Math.sin(a);
    return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0];
  },
  rz(a) {
    const c = Math.cos(a),
      s = Math.sin(a);
    return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0];
  },
  mul(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 4; c++)
        o.push(
          a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0),
        );
    return o;
  },
  all: (...m) => m.reduce((a, b) => M.mul(a, b)),
  point: (m, p) => [
    m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3],
    m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7],
    m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11],
  ],
  turn: (m, p) => [
    m[0] * p[0] + m[1] * p[1] + m[2] * p[2],
    m[4] * p[0] + m[5] * p[1] + m[6] * p[2],
    m[8] * p[0] + m[9] * p[1] + m[10] * p[2],
  ],
};
export const SIZE = 24; // bytes for each corner: where, which way it faces and what it is, colour and shade, then glow, sway, chance, joint
export class Mesh {
  constructor(n = 40000) {
    this.room(n);
    this.n = 0;
    this.ix = new Uint32Array(n * 3);
    this.k = 0;
    this.m = null;
    this.mat = 0;
    this.ao = 1;
    this.glow = 0;
    this.sway = 0;
    this.bone = 0;
    this.seed = 0;
    this.c = [128, 128, 128];
  }
  room(n) {
    const b = new ArrayBuffer(n * SIZE);
    if (this.b) new Uint8Array(b).set(new Uint8Array(this.b));
    this.b = b;
    this.f = new Float32Array(b);
    this.i8 = new Int8Array(b);
    this.u8 = new Uint8Array(b);
    this.cap = n;
  }
  col(c) {
    this.c = rgb(c);
    return this;
  }
  put(p, n, ao = this.ao, c = this.c, sway = this.sway, glow = this.glow) {
    if (this.n >= this.cap) this.room(Math.ceil(this.cap * 1.7));
    if (this.m) {
      p = M.point(this.m, p);
      n = unit(M.turn(this.m, n));
    }
    const i = this.n++,
      f = i * 6,
      b = i * SIZE;
    this.f[f] = p[0];
    this.f[f + 1] = p[1];
    this.f[f + 2] = p[2];
    this.i8[b + 12] = n[0] * 127;
    this.i8[b + 13] = n[1] * 127;
    this.i8[b + 14] = n[2] * 127;
    this.u8[b + 15] = this.mat;
    this.u8[b + 16] = clamp(c[0], 0, 255);
    this.u8[b + 17] = clamp(c[1], 0, 255);
    this.u8[b + 18] = clamp(c[2], 0, 255);
    this.u8[b + 19] = clamp(ao) * 255;
    this.u8[b + 20] = clamp(glow) * 255;
    this.u8[b + 21] = clamp(sway) * 255;
    this.u8[b + 22] = this.seed * 255;
    this.u8[b + 23] = this.bone;
    return i;
  }
  tri(a, b, c) {
    if (this.k + 3 > this.ix.length) {
      const o = new Uint32Array(Math.ceil(this.ix.length * 1.7) + 9);
      o.set(this.ix);
      this.ix = o;
    }
    this.ix[this.k++] = a;
    this.ix[this.k++] = b;
    this.ix[this.k++] = c;
  }
  quad(a, b, c, d) {
    this.tri(a, b, c);
    this.tri(a, c, d);
  }
  // four corners in order round the edge
  flat(a, b, c, d, ao) {
    const n = unit(cross(sub(b, a), sub(d, a)));
    this.quad(this.put(a, n, ao), this.put(b, n, ao), this.put(c, n, ao), this.put(d, n, ao));
    return this;
  }
  // rings of points joined into a skin. Each ring: middle p, half widths x and z along the directions s and f
  loft(R, { n = 10, cap = true, sq = 0, wob = null } = {}) {
    const P = R.map((r, j) =>
        Array.from({ length: n + 1 }, (_, i) => {
          const a = (i / n) * TAU;
          let c = Math.cos(a),
            s = Math.sin(a);
          if (sq) {
            const q = Math.pow(Math.abs(c) ** 4 + Math.abs(s) ** 4, -0.25);
            c *= mix(1, q, sq);
            s *= mix(1, q, sq);
          }
          const w = wob ? wob(i % n, j) : 1;
          return add(add(r.p, r.s, c * r.x * w), r.f, s * r.z * w);
        }),
      ),
      id = [];
    for (let j = 0; j < R.length; j++) {
      id.push([]);
      for (let i = 0; i <= n; i++) {
        const a = P[j][i ? i - 1 : n - 1],
          b = P[j][i < n ? i + 1 : 1],
          c = P[Math.max(0, j - 1)][i],
          d = P[Math.min(R.length - 1, j + 1)][i],
          out = sub(P[j][i], R[j].p);
        let N = cross(sub(b, a), sub(d, c));
        if (dot(N, out) < 0) N = mul(N, -1);
        if (len(N) < 1e-9) N = out;
        id[j].push(this.put(P[j][i], unit(N), R[j].ao ?? this.ao));
      }
      if (j) for (let i = 0; i < n; i++) this.quad(id[j - 1][i], id[j - 1][i + 1], id[j][i + 1], id[j][i]);
    }
    if (cap)
      for (const j of [0, R.length - 1]) {
        if (R[j].x < 0.004) continue;
        const N = unit(sub(R[j].p, R[j ? j - 1 : 1].p)),
          c = this.put(R[j].p, N);
        let was = null;
        for (let i = 0; i <= n; i++) {
          const q = this.put(P[j][i], N);
          if (i) this.tri(c, was, q);
          was = q;
        }
      }
    return this;
  }
  turned(x, y, z, prof, o) {
    return this.loft(
      prof.map(([h, a, b = a]) => ({ p: [x, y, z + h], x: a, z: b, s: [1, 0, 0], f: [0, 1, 0] })),
      o,
    );
  }
  pipe(P, W, o = {}) {
    let s = null;
    return this.loft(
      P.map((p, i) => {
        const t = unit(sub(P[Math.min(i + 1, P.length - 1)], P[Math.max(i - 1, 0)]));
        if (!s) s = unit(cross(t, Math.abs(t[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1]));
        s = unit(sub(s, mul(t, dot(s, t))));
        const w = Array.isArray(W) ? W[i] : W;
        return { p, x: w, z: w, s, f: cross(t, s) };
      }),
      { n: 6, ...o },
    );
  }
  box(x, y, z, w, d, h, ao0 = this.ao) {
    const X = [x, x + w],
      Y = [y, y + d],
      Z = [z, z + h],
      v = (a, b, c) => [X[a], Y[b], Z[c]],
      N = [
        [-1, 0, 0],
        [1, 0, 0],
        [0, -1, 0],
        [0, 1, 0],
        [0, 0, -1],
        [0, 0, 1],
      ],
      F = [
        [
          [0, 1, 0],
          [0, 0, 0],
          [0, 0, 1],
          [0, 1, 1],
        ],
        [
          [1, 0, 0],
          [1, 1, 0],
          [1, 1, 1],
          [1, 0, 1],
        ],
        [
          [0, 0, 0],
          [1, 0, 0],
          [1, 0, 1],
          [0, 0, 1],
        ],
        [
          [1, 1, 0],
          [0, 1, 0],
          [0, 1, 1],
          [1, 1, 1],
        ],
        [
          [0, 1, 0],
          [1, 1, 0],
          [1, 0, 0],
          [0, 0, 0],
        ],
        [
          [0, 0, 1],
          [1, 0, 1],
          [1, 1, 1],
          [0, 1, 1],
        ],
      ];
    F.forEach((f, i) => this.quad(...f.map((q) => this.put(v(...q), N[i], q[2] ? this.ao : ao0))));
    return this;
  }
  // a boulder: a ball pushed about by noise, flat where it was split
  rock(x, y, z, a, b, c, { seed = 1, n = 22, rough = 0.24, sink = 0.25 } = {}) {
    const r = rng(seed),
      cuts = Array.from({ length: 7 }, () => {
        const t = r() * TAU,
          u = r() * 1.7 - 0.7;
        return [unit([Math.cos(t), Math.sin(t), u]), 0.66 + r() * 0.3];
      }),
      id = [],
      P = [],
      turn = r() * TAU,
      f = (u, v) => {
        const t = u * TAU,
          h = Math.cos(v * Math.PI),
          q = Math.sin(v * Math.PI),
          d = [Math.cos(t) * q, Math.sin(t) * q, h];
        let k = 1 + rough * (fbm(d[0] * 1.6 + 5 + d[2], d[1] * 1.6 + 5 - d[2] * 0.7, seed, 4) - 0.5) * 2;
        for (const [m, l] of cuts) {
          const e = dot(d, m) * k;
          if (e > l) k *= mix(1, l / e, 0.82);
        }
        const X = d[0] * k * a,
          Y = d[1] * k * b;
        return [
          x + X * Math.cos(turn) - Y * Math.sin(turn),
          y + X * Math.sin(turn) + Y * Math.cos(turn),
          z + (d[2] * k + 1 - sink * 2) * c,
        ];
      };
    const w = n * 2;
    for (let j = 0; j <= n; j++) {
      P.push([]);
      for (let i = 0; i <= w; i++) P[j].push(f((i % w) / w, clamp(j / n, 0.001, 0.999)));
    }
    for (let j = 0; j <= n; j++) {
      id.push([]);
      for (let i = 0; i <= w; i++) {
        const N = cross(
            sub(P[j][(i + 1) % w], P[j][(i + w - 1) % w]),
            sub(P[Math.max(0, j - 1)][i], P[Math.min(n, j + 1)][i]),
          ),
          q = P[j][i];
        id[j].push(this.put(q, unit(N), clamp(0.25 + ((q[2] - z) / c) * 0.85, 0.16, 1)));
      }
      if (j) for (let i = 0; i < w; i++) this.quad(id[j - 1][i], id[j - 1][i + 1], id[j][i + 1], id[j][i]);
    }
    return this;
  }
  leaf(p, d, s, l, w, n, ao, c, sway) {
    const a = this.put(p, n, ao, c, sway),
      b = this.put(add(add(p, d, l * 0.45), s, w), n, ao, c, sway),
      e = this.put(add(p, d, l), n, ao, c, sway),
      g = this.put(add(add(p, d, l * 0.45), s, -w), n, ao, c, sway);
    this.quad(a, b, e, g);
  }
  // sorted into slices of the compass, so that what is behind you is never drawn
  slices(k = 16) {
    const n = this.k / 3,
      of = new Uint8Array(n),
      N = new Uint32Array(k + 2);
    for (let t = 0; t < n; t++) {
      let x = 0,
        y = 0;
      for (let j = 0; j < 3; j++) {
        const f = this.ix[t * 3 + j] * 6;
        x += this.f[f];
        y += this.f[f + 1];
      }
      of[t] = x * x + y * y < 2.2 ? k : Math.floor((Math.atan2(x, y) / TAU + 1) * k) % k;
      N[of[t] + 1]++;
    }
    for (let i = 1; i < k + 2; i++) N[i] += N[i - 1];
    const at = N.slice(),
      o = new Uint32Array(this.k);
    for (let t = 0; t < n; t++) {
      const q = at[of[t]]++ * 3;
      o[q] = this.ix[t * 3];
      o[q + 1] = this.ix[t * 3 + 1];
      o[q + 2] = this.ix[t * 3 + 2];
    }
    return { v: this.b.slice(0, this.n * SIZE), i: o, at: [...N].map((q) => q * 3), n: this.n };
  }
}

/* ---------- things that grow ---------- */
// kinds: umbrella (rain tree), oak, elm, gum
export function tree(
  m,
  x,
  y,
  z,
  {
    seed = 1,
    h = 8,
    kind = 'umbrella',
    n = 9000,
    leaf = 0.16,
    col = '#3d5230',
    bark = '#5c5247',
    lean = 0,
    girth = 1,
  } = {},
) {
  const r = rng(seed),
    tips = [],
    K = {
      umbrella: { t: 0.34, fork: 4, up: 0.26, wide: 1.05, d: 4, k: 0.8, l: 0.3, flat: 0.45, clump: 0.11 },
      oak: { t: 0.24, fork: 4, up: 0.5, wide: 0.9, d: 4, k: 0.76, l: 0.3, flat: 0.8, clump: 0.12 },
      elm: { t: 0.34, fork: 3, up: 1.1, wide: 0.6, d: 4, k: 0.77, l: 0.27, flat: 1, clump: 0.13 },
      gum: { t: 0.5, fork: 3, up: 1.5, wide: 0.42, d: 3, k: 0.74, l: 0.24, flat: 1.1, clump: 0.09 },
    }[kind],
    C = rgb(col),
    B = rgb(bark);
  m.mat = MAT.bark;
  m.seed = r();
  m.sway = 0;
  const limb = (p, d, l, w, k) => {
    const P = [p],
      W = [w],
      s = k < 2 ? 5 : 3;
    let q = p,
      e = d;
    for (let i = 1; i <= s; i++) {
      e = unit(
        add(e, [
          (r() - 0.5) * 0.55,
          (r() - 0.5) * 0.55,
          (r() - 0.5) * 0.3 + (kind === 'umbrella' ? -0.02 : 0.05),
        ]),
      );
      q = add(q, e, l / s);
      P.push(q);
      W.push(w * mix(1, 0.62, i / s));
      if (k >= K.d - 1) tips.push(q);
    }
    m.col(B);
    m.ao = 0.8;
    m.pipe(P, W, { n: k > 2 ? 4 : k ? 6 : 9, cap: false });
    if (k >= K.d) return;
    if (!k) l = h * K.l;
    const f = k ? 2 + (r() < 0.45) : K.fork,
      a0 = r() * TAU;
    for (let i = 0; i < f; i++) {
      const a = a0 + (i / f) * TAU + (r() - 0.5) * 0.8,
        v = unit(
          add(mul(e, k ? 0.9 : 0.15), [Math.cos(a) * K.wide, Math.sin(a) * K.wide, K.up * (k ? 0.55 : 1)]),
        );
      limb(q, v, l * K.k * (0.8 + r() * 0.4), w * mix(0.52, 0.66, r()), k + 1);
    }
  };
  const w0 = h * 0.032 * girth,
    T = [
      [x, y, z - 0.4],
      [x + lean * 0.2, y, z + 0.12 * h * K.t],
      [x + lean * 0.6, y + 0.1, z + 0.55 * h * K.t],
      [x + lean, y, z + h * K.t],
    ];
  m.col(B);
  m.ao = 0.7;
  m.pipe(T, [w0 * 1.9, w0 * 1.25, w0 * 0.98, w0 * 0.9], {
    n: 11,
    cap: false,
    wob: (i) => 1 + 0.14 * Math.sin(i * 2.6 + seed),
  });
  limb(T[3], [0, 0, 1], h * 0.02, w0 * 0.9, 0);
  // fit the crown to the height that was asked for
  const mid = mul(
      tips.reduce((s, t) => add(s, t), [0, 0, 0]),
      1 / tips.length,
    ),
    far = Math.max(...tips.map((t) => len(sub(t, mid)))) || 1;
  m.mat = MAT.leaf;
  for (let i = 0; i < n; i++) {
    const t = tips[(r() * tips.length) | 0],
      a = r() * TAU,
      b = Math.acos(r() * 2 - 1),
      q = Math.cbrt(r()) * h * K.clump,
      o = [Math.sin(b) * Math.cos(a) * q, Math.sin(b) * Math.sin(a) * q, Math.cos(b) * q * 0.62 * K.flat],
      p = add(t, o),
      out = unit(sub(p, mid)),
      N = unit([
        out[0] * 0.8 + (r() - 0.5) * 1.1,
        out[1] * 0.8 + (r() - 0.5) * 1.1,
        out[2] * 0.7 + 0.55 + (r() - 0.5) * 0.8,
      ]),
      D = unit([out[0] + (r() - 0.5) * 1.6, out[1] + (r() - 0.5) * 1.6, -0.35 + (r() - 0.5) * 1.2]),
      S = unit(cross(D, N)),
      in0 = clamp(len(sub(p, mid)) / (far * 1.05)),
      ao = clamp(
        0.16 + in0 * 0.42 + ((o[2] / (h * K.clump * 0.62)) * 0.5 + 0.5) * 0.3 + out[2] * 0.16,
        0.1,
        1,
      ),
      v = 0.72 + r() * 0.56;
    m.seed = r();
    m.leaf(
      p,
      D,
      S,
      leaf * (0.7 + r() * 0.7),
      leaf * 0.28,
      N,
      ao,
      [C[0] * v * (1 + r() * 0.16), C[1] * v, C[2] * v * 0.92],
      clamp(0.25 + 0.5 * in0),
    );
  }
  m.sway = 0;
  m.ao = 1;
  return { mid, far };
}
// a palm: 'coco' leans and droops, 'fan' is a thin mast with a small round head and its old leaves hanging
export function palm(
  m,
  x,
  y,
  z,
  { seed = 1, h = 12, kind = 'coco', col = '#3c5a34', lean = 1.6, turn = 0, rich = 1 } = {},
) {
  const r = rng(seed),
    P = [],
    W = [],
    n = 11,
    C = rgb(col),
    w = kind === 'coco' ? 0.15 : 0.17;
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      q = Math.sin(t * 1.5) * lean * (kind === 'coco' ? 1 : 0.35 * (1 + 0.3 * Math.sin(t * 5)));
    P.push([x + Math.cos(turn) * q, y + Math.sin(turn) * q, z - 0.3 + (h + 0.3) * t]);
    W.push(w * (i ? mix(1.05, 0.72, t) : 1.7) * (h / 12) ** 0.4);
  }
  m.mat = MAT.bark;
  m.sway = 0;
  m.seed = r();
  m.ao = 0.85;
  m.col('#6a6054').pipe(P, W, { n: 7 });
  const top = P[n];
  m.mat = MAT.leaf;
  if (kind === 'coco') {
    const N = 19;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU * 2.4 + r() * 0.4,
        up = mix(1.15, -0.65, i / N),
        L = h * mix(0.28, 0.33, r()) * (h < 9 ? 1.2 : 1),
        seg = rich > 0.5 ? 13 : 7;
      let p = top,
        d = unit([Math.cos(a), Math.sin(a), up]);
      const S = unit(cross(d, [0, 0, 1])),
        v = 0.7 + r() * 0.5,
        c = [C[0] * v, C[1] * v, C[2] * v];
      m.seed = r();
      for (let j = 0; j < seg; j++) {
        const t = j / seg,
          q = add(p, d, L / seg),
          sw = 0.15 + t * 0.75;
        m.leaf(p, d, S, (L / seg) * 1.15, 0.028, [0, 0, 1], 0.8, c, sw);
        const l = L * 0.27 * Math.sin(Math.PI * (0.12 + t * 0.8));
        for (const s of [-1, 1])
          for (let e = 0; e < (rich > 0.5 ? 2 : 1); e++) {
            const o = add(p, d, (L / seg) * e * 0.5),
              D = unit(add(add(mul(S, s), d, 0.55), [0, 0, 1], -0.55 - t * 0.3));
            m.leaf(
              o,
              D,
              unit(cross(D, [0, 0, 1])),
              l * (0.85 + r() * 0.3),
              (0.035 * L) / 3,
              unit([S[0] * s * 0.35, S[1] * s * 0.35, 1]),
              0.45 + t * 0.5,
              c,
              sw,
            );
          }
        p = q;
        d = unit(add(d, [0, 0, -1], 0.2));
      }
    }
    m.mat = MAT.plain;
    m.col('#4a3a22');
    for (let i = 0; i < 6; i++) {
      const a = r() * TAU;
      m.turned(
        top[0] + Math.cos(a) * 0.22,
        top[1] + Math.sin(a) * 0.22,
        top[2] - 0.42,
        [
          [-0.14, 0.02],
          [-0.07, 0.11],
          [0.05, 0.12],
          [0.13, 0.03],
        ],
        { n: 6, cap: false },
      );
    }
  } else {
    m.col('#5a4c36');
    m.mat = MAT.dry;
    for (let i = 0; i < 46 * rich; i++) {
      const a = r() * TAU,
        q = r(),
        p = [top[0] + Math.cos(a) * 0.18, top[1] + Math.sin(a) * 0.18, top[2] - q * h * 0.12],
        D = unit([Math.cos(a) * 0.32, Math.sin(a) * 0.32, -1]);
      m.seed = r();
      m.leaf(
        p,
        D,
        unit(cross(D, [Math.cos(a), Math.sin(a), 0])),
        0.95,
        0.16,
        [Math.cos(a), Math.sin(a), 0.2],
        0.5,
        [96, 78, 54],
        0.2,
      );
    }
    m.mat = MAT.leaf;
    const N = Math.round(34 * rich);
    for (let i = 0; i < N; i++) {
      const u = 1 - (1.45 * (i + 0.5)) / N,
        a = i * 2.399963,
        q = Math.sqrt(Math.max(0, 1 - u * u)),
        D = [Math.cos(a) * q, Math.sin(a) * q, u],
        b = add(top, D, 0.95 + r() * 0.3),
        S = unit(cross(D, [0, 0, 1])),
        U = cross(S, D),
        v = 0.7 + r() * 0.5,
        c = [C[0] * v, C[1] * v, C[2] * v];
      m.seed = r();
      m.leaf(top, D, S, 1.15, 0.02, U, 0.5, c, 0.3);
      for (let j = -7; j <= 7; j++) {
        const t = (j / 7) * 1.35,
          e = unit(add(add(mul(D, Math.cos(t)), S, Math.sin(t)), [0, 0, -1], 0.22 + Math.abs(t) * 0.12));
        m.leaf(
          b,
          e,
          unit(cross(e, U)),
          0.82 * (1 - 0.2 * Math.abs(j / 7)),
          0.045,
          U,
          clamp(0.55 + u * 0.4),
          c,
          0.55,
        );
      }
    }
  }
  m.sway = 0;
  m.ao = 1;
  return top;
}

/* ---------- people ---------- */
const ring = (y, x, z = x, dx = 0, dz = 0) => ({ p: [dx, y, dz], x, z, s: [1, 0, 0], f: [0, 0, 1] });
// built like a doll, joint by joint, then left in the pose that was asked for. Faces the way of turn (0 is away from you)
export function person(
  m,
  x,
  y,
  z,
  turn,
  q = {},
  {
    coat = '#3c5a78',
    legs = '#3a3f4a',
    skin = '#a87850',
    hair = '#1c1613',
    hat = null,
    shoes = '#2a2523',
    long = 0.1,
    tall = 1.72,
    bun = false,
    bones = {},
  } = {},
) {
  const {
      hip = 0.93,
      lean = 0,
      sway = 0,
      twist = 0,
      head = [0, 0, 0],
      armL = [0.05, 0.1],
      armR = [0.05, 0.1],
      elbL = 0.22,
      elbR = 0.22,
      legL = [0, 0.04],
      legR = [0, 0.04],
      kneeL = 0,
      kneeR = 0,
      footL = 0,
      footR = 0,
      foreL = 0,
      foreR = 0,
      tip = 0,
    } = q,
    was = m.m,
    k = tall / 1.72,
    J = (a, X, Y, Z) => M.mul(a, M.at(X, Y, Z)),
    R = (a, b, c, d) => {
      let o = a;
      if (d) o = M.mul(o, M.rz(d));
      if (c) o = M.mul(o, M.ry(c));
      if (b) o = M.mul(o, M.rx(b));
      return o;
    },
    root = M.all(M.at(x, y, z), M.rz(-turn + Math.PI), M.rx(Math.PI / 2), M.size(k), M.rx(tip)),
    h = R(J(root, 0, hip, 0), lean * 0.3, 0, sway),
    c = R(J(h, 0, 0.11, 0), lean * 0.7, twist, -sway * 1.6),
    hd = R(J(c, 0, 0.47, 0), ...head),
    set = (a, name) => {
      m.m = a;
      m.bone = bones[name] || 0;
    },
    cl = (o, P, n = 9, ex) => {
      m.mat = MAT.cloth;
      m.col(o);
      m.loft(P, { n, ...ex });
    },
    sk = (P, n = 9, cap = true) => {
      m.mat = MAT.skin;
      m.col(skin);
      m.loft(P, { n, cap });
    };
  m.ao = 0.95;
  m.sway = 0;
  m.glow = 0;
  set(h, 'hip');
  cl(
    long > 0.1 ? coat : legs,
    long > 0.1
      ? [
          ring(-long, 0.205, 0.165),
          ring(-long * 0.5, 0.195, 0.15),
          ring(-0.05, 0.175, 0.135),
          ring(0.13, 0.152, 0.12),
        ]
      : [ring(-0.12, 0.15, 0.115), ring(0, 0.168, 0.125), ring(0.13, 0.15, 0.115)],
    11,
    { sq: 0.1 },
  );
  set(c, 'chest');
  cl(
    coat,
    [
      ring(-0.05, 0.158, 0.125),
      ring(0.1, 0.162, 0.128),
      ring(0.24, 0.184, 0.137),
      ring(0.335, 0.188, 0.12),
      ring(0.385, 0.15, 0.097),
      ring(0.43, 0.072, 0.07, 0, -0.006),
    ],
    12,
    { sq: 0.1 },
  );
  set(hd, 'head');
  sk([ring(-0.1, 0.054, 0.056, 0, -0.012), ring(0.02, 0.05, 0.054, 0, -0.004)], 8, false);
  sk(
    [
      ring(-0.015, 0.022, 0.028, 0, 0.045),
      ring(0.004, 0.045, 0.056, 0, 0.024),
      ring(0.045, 0.063, 0.078, 0, 0.01),
      ring(0.1, 0.073, 0.092, 0, 0.002),
      ring(0.155, 0.075, 0.094, 0, -0.004),
      ring(0.205, 0.062, 0.078, 0, -0.008),
      ring(0.24, 0.02, 0.03, 0, -0.01),
    ],
    13,
  );
  sk(
    [
      ring(0.068, 0.011, 0.012, 0, 0.086),
      ring(0.085, 0.013, 0.022, 0, 0.089),
      ring(0.125, 0.007, 0.008, 0, 0.089),
    ],
    6,
  );
  m.mat = MAT.cloth;
  m.col(hair);
  m.loft(
    [
      ring(bun ? 0.03 : 0.06, 0.071, 0.06, 0, -0.044),
      ring(0.1, 0.083, 0.078, 0, -0.03),
      ring(0.16, 0.086, 0.092, 0, -0.02),
      ring(0.212, 0.074, 0.084, 0, -0.016),
      ring(0.25, 0.042, 0.052, 0, -0.014),
      ring(0.262, 0.01, 0.012, 0, -0.014),
    ],
    { n: 12 },
  );
  if (bun)
    m.loft(
      [
        ring(0.13, 0.02, 0.02, 0, -0.125),
        ring(0.16, 0.045, 0.04, 0, -0.128),
        ring(0.2, 0.045, 0.04, 0, -0.124),
        ring(0.23, 0.02, 0.02, 0, -0.115),
      ],
      { n: 8 },
    );
  if (hat) {
    m.col(hat);
    m.loft(
      [
        ring(0.12, 0.088, 0.1, 0, -0.012),
        ring(0.18, 0.092, 0.106, 0, -0.012),
        ring(0.24, 0.078, 0.09, 0, -0.012),
        ring(0.285, 0.04, 0.046, 0, -0.012),
        ring(0.3, 0.006, 0.006, 0, -0.012),
      ],
      { n: 12 },
    );
    m.turned;
  }
  for (const [s, e, a, el, l, kn, f, fr] of [
    ['L', 1, armL, elbL, legL, kneeL, footL, foreL],
    ['R', -1, armR, elbR, legR, kneeR, footR, foreR],
  ]) {
    const A = R(J(c, e * 0.185, 0.36, -0.005), -a[0], 0, e * a[1]),
      F = R(J(A, 0, -0.285, 0), -el, 0, -e * fr),
      G = R(J(R(J(root, 0, hip, 0), 0, 0, sway * 0.4), e * 0.085, -0.03, 0), -l[0], 0, e * l[1]),
      Q = R(J(G, 0, -0.43, 0), kn, 0, 0),
      T = R(J(Q, 0, -0.42, 0), l[0] - kn + f, 0, 0);
    set(A, 'arm' + s);
    cl(coat, [
      ring(-0.29, 0.04),
      ring(-0.2, 0.047),
      ring(-0.08, 0.055),
      ring(0, 0.06),
      ring(0.03, 0.046),
      ring(0.045, 0.012),
    ]);
    set(F, 'fore' + s);
    cl(coat, [ring(-0.235, 0.034), ring(-0.12, 0.041), ring(0, 0.044), ring(0.02, 0.03)]);
    sk(
      [
        ring(-0.345, 0.012, 0.022),
        ring(-0.3, 0.018, 0.036),
        ring(-0.26, 0.019, 0.034),
        ring(-0.225, 0.021, 0.026),
      ],
      7,
    );
    set(G, 'leg' + s);
    cl(legs, [ring(-0.44, 0.062), ring(-0.25, 0.076), ring(-0.06, 0.09, 0.1), ring(0.04, 0.078, 0.087)]);
    set(Q, 'shin' + s);
    cl(legs, [
      ring(-0.415, 0.047, 0.055),
      ring(-0.3, 0.055, 0.06),
      ring(-0.12, 0.064, 0.068, 0, -0.008),
      ring(0.02, 0.06, 0.062),
    ]);
    set(T, 'foot' + s);
    m.mat = MAT.plain;
    m.col(shoes);
    m.loft(
      [
        [-0.035, -0.075, 0.03, 0.032],
        [-0.02, -0.05, 0.042, 0.05],
        [-0.03, 0.02, 0.044, 0.046],
        [-0.045, 0.11, 0.044, 0.028],
        [-0.052, 0.17, 0.028, 0.018],
      ].map(([Y, Z, X, W]) => ({ p: [0, Y, Z], x: X, z: W, s: [1, 0, 0], f: [0, 1, 0] })),
      { n: 8 },
    );
  }
  m.m = was;
  m.bone = 0;
  return {
    head: M.point(hd, [0, 0.12, 0.1]),
    look: unit(M.turn(hd, [0, 0, 1])),
    chest: M.point(c, [0, 0.2, 0]),
    hd,
    c,
    root,
  };
}
export const SIT = {
    hip: 0.12,
    lean: 0.1,
    legL: [1.25, 0.12],
    legR: [1.05, 0.1],
    kneeL: 1.5,
    kneeR: 1.0,
    armL: [0.75, 0.1],
    armR: [0.75, 0.1],
    elbL: 0.9,
    elbR: 0.9,
  },
  BENCH = {
    hip: 0.48,
    lean: 0.04,
    legL: [1.5, 0.08],
    legR: [1.45, 0.08],
    kneeL: 1.45,
    kneeR: 1.35,
    armL: [0.4, 0.1],
    armR: [0.4, 0.1],
    elbL: 0.7,
    elbR: 0.7,
  };

/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything is made twice or more: as a body the light can fall on, as pencil strokes that lie along it, and as strokes of paint.
import { clamp, mix, TAU, PI, add, sub, mul, dot, cross, unit, len, lerp, rng, M } from './gl.js';
import { shape, span, step, GL } from './font.js';
export const MAT = {
  plaster: 0,
  stone: 1,
  sett: 2,
  tile: 3,
  wood: 4,
  metal: 5,
  cloth: 6,
  bark: 7,
  glass: 8,
  paper: 9,
  name: 10,
  black: 11,
  skin: 12,
  lit: 13,
  ground: 14,
  hair: 15,
  mark: 16,
  plain: 17,
  enamel: 18,
};
export const ONLY = { all: 0, shade: 1, sun: 2, moon: 3, lamp: 4 };
const hex = (c) => (typeof c === 'string' ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : c),
  b8 = (v) => Math.round(clamp(v, -1, 1) * 127) & 255,
  u8 = (v) => Math.round(clamp(v) * 255);

// a buffer that grows, written to by hand
class Heap {
  constructor(stride, n = 4096) {
    this.stride = stride;
    this.n = 0;
    this.room(n);
  }
  room(n) {
    const b = new ArrayBuffer(n * this.stride),
      u = new Uint8Array(b);
    if (this.u) u.set(this.u.subarray(0, this.n * this.stride));
    this.cap = n;
    this.b = b;
    this.u = u;
    this.f = new Float32Array(b);
    this.h = new Uint16Array(b);
  }
  next() {
    if (this.n === this.cap) this.room(this.cap * 2);
    return this.n++;
  }
  bytes() {
    return this.u.subarray(0, this.n * this.stride);
  }
}

export class Make {
  constructor(seed = 5, count = 0) {
    this.r = rng(seed);
    this.body = new Heap(32, count || 65536);
    this.idx = [];
    this.idr = [];
    this.lines = new Heap(52, count || 32768);
    this.dabs = new Heap(44, count || 16384);
    this.solids = [];
    this.bone = 0;
    this.with = []; // which part of the same body each moving part belongs to
    this.only = 0;
    this.m = null;
    this.quiet = [];
    this.near = 1;
  }
  // ---- the body
  vert(p, n, uv, col, mat, ao = 1) {
    if (this.force) {
      mat = this.force;
    }
    const h = this.body,
      i = h.next(),
      f = i * 8,
      b = i * 32;
    if (this.m) {
      p = M.point(this.m, p);
      n = unit(M.turn(this.m, n));
    }
    h.f[f] = p[0];
    h.f[f + 1] = p[1];
    h.f[f + 2] = p[2];
    h.u[b + 12] = b8(n[0]);
    h.u[b + 13] = b8(n[1]);
    h.u[b + 14] = b8(n[2]);
    h.u[b + 15] = Math.round(clamp(ao) * 127);
    h.f[f + 4] = uv[0];
    h.f[f + 5] = uv[1];
    h.u[b + 24] = col[0];
    h.u[b + 25] = col[1];
    h.u[b + 26] = col[2];
    h.u[b + 27] = mat;
    h.h[i * 16 + 14] = this.bone;
    h.u[b + 30] = this.only;
    h.u[b + 31] = this.round ? 128 : 0;
    return i;
  }
  tri(a, b, c) {
    (this.round ? this.idr : this.idx).push(a, b, c);
  }
  // ---- how much sky a point can see, asked of plain boxes only
  solid(a, b) {
    this.solids.push([a, b]);
  }
  // the same, given in the place where the hand is working
  block(x, y, z, w, h, d) {
    const P = [];
    for (const i of [0, w])
      for (const j of [0, h])
        for (const k of [0, d]) {
          const p = [x + i, y + j, z + k];
          P.push(this.m ? M.point(this.m, p) : p);
        }
    this.solid(
      [0, 1, 2].map((k) => Math.min(...P.map((p) => p[k])) + 0.01),
      [0, 1, 2].map((k) => Math.max(...P.map((p) => p[k])) - 0.01),
    );
  }
  sky(p, n) {
    const t = unit(Math.abs(n[1]) > 0.9 ? cross(n, [1, 0, 0]) : cross(n, [0, 1, 0])),
      s = cross(n, t),
      o = add(p, n, 0.03);
    let sum = 0,
      tot = 0;
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + 0.3,
        c = Math.sqrt(1 - ((i + 0.5) / 9) * 0.92),
        q = Math.sqrt(1 - c * c),
        d = [0, 1, 2].map((k) => n[k] * c + (t[k] * Math.cos(a) + s[k] * Math.sin(a)) * q);
      let near = 5;
      for (const [A, B] of this.solids) {
        let t0 = 0,
          t1 = near;
        for (let k = 0; k < 3 && t0 < t1; k++) {
          const v = 1 / (d[k] || 1e-6);
          let u = (A[k] - o[k]) * v,
            w = (B[k] - o[k]) * v;
          if (u > w) [u, w] = [w, u];
          if (u > t0) t0 = u;
          if (w < t1) t1 = w;
        }
        if (t0 < t1 && t0 > 0.001) near = t0;
      }
      sum += near / 5;
      tot++;
    }
    return sum / tot;
  }

  // ---- a pencil stroke: from a, past b, to c, lying on a surface that faces n. dark: how dark the place must be before it is drawn (0 always). fine: only drawn from close by
  line(a, b, c, n, { wide = 1.3, dark = 0, fine = 0, kind = 0, tone = 1, sharp = 0 } = {}) {
    const h = this.lines,
      i = h.next(),
      f = i * 13,
      o = i * 52;
    if (this.m) {
      a = M.point(this.m, a);
      b = M.point(this.m, b);
      c = M.point(this.m, c);
      n = unit(M.turn(this.m, n));
    }
    for (let k = 0; k < 3; k++) {
      h.f[f + k] = a[k];
      h.f[f + 3 + k] = b[k];
      h.f[f + 6 + k] = c[k];
      h.u[o + 36 + k] = b8(n[k]);
    }
    h.u[o + 39] = Math.round(clamp(tone) * 127);
    h.u[o + 40] = u8(wide / 8);
    h.u[o + 41] = u8(dark);
    h.u[o + 42] = u8(fine);
    h.u[o + 43] = (this.r() * 256) | 0;
    h.h[i * 26 + 22] = this.bone;
    h.u[o + 46] = kind;
    h.u[o + 47] = this.only;
    h.u[o + 48] = u8(sharp);
  }
  // a ruled line, drawn the way a hand rules it: in pieces, twice, running past the corners
  edge(a, b, n, o = {}) {
    const L = len(sub(b, a)),
      d = unit(sub(b, a)),
      r = this.r,
      k = Math.max(1, Math.round(L / (o.piece || 2.6))),
      over = o.over ?? Math.min(0.09, L * 0.04),
      w = Math.min(0.02, L * 0.006),
      side = unit(cross(n, d));
    for (let pass = 0; pass < (o.twice === false ? 1 : 2); pass++)
      for (let i = 0; i < k; i++) {
        if (pass && r() < 0.35) continue;
        const s = (i / k) * L - (i ? 0.05 + r() * 0.1 : over * (0.4 + r())),
          e = ((i + 1) / k) * L + (i < k - 1 ? 0.05 : over * (0.4 + r())),
          q = () => (r() - 0.5) * w * (1 + pass * 1.4);
        this.line(
          add(add(a, d, s), side, q()),
          add(add(a, d, (s + e) / 2), side, q() * 1.5),
          add(add(a, d, e), side, q()),
          n,
          {
            wide: (o.wide || 2) * (pass ? 0.6 : 1) * (0.85 + r() * 0.3),
            dark: o.dark || 0,
            fine: o.fine || 0,
            kind: o.kind || 0,
            tone: o.tone ?? 1,
          },
        );
      }
  }
  // hatching over a flat piece: worked in patches, as a wrist does it. ok(x, y): is there surface there. tone(x, y): how dark, 0 to 1
  hatch(
    o,
    u,
    v,
    w,
    h,
    {
      lean = 0.9,
      gap = 0.11,
      long = 0.95,
      patch = 1.05,
      layers = 3,
      ok = null,
      tone = () => 0.5,
      wide = 1.25,
      fine = true,
      swing = 0.22,
    } = {},
  ) {
    const r = this.r,
      n = unit(cross(u, v)),
      at = (x, y) => add(add(o, u, x), v, y),
      thin = Math.min(w, h);
    if (thin < 0.24 && !ok) {
      const L = Math.max(w, h),
        m = Math.ceil(L / (gap * (thin < 0.09 ? 2.6 : 1.5))),
        flip = h > w,
        q = (a, b) => (flip ? at(b, a) : at(a, b));
      if (L < 0.3 && thin < 0.06) return;
      for (let i = 0; i < m; i++) {
        const a = ((i + r()) / m) * L,
          t = tone(flip ? thin / 2 : a, flip ? a : thin / 2),
          e = 0.1 + r() * 0.25,
          s = thin * (0.2 + r() * 0.3);
        this.line(q(a - s * 0.5, thin * e), q(a, thin * 0.55), q(a + s * 0.5, thin * (0.8 + r() * 0.2)), n, {
          wide,
          dark: i % 3 ? 0.3 : 0.1,
          tone: t,
        });
      }
      return;
    }
    const inside = (x, y) => x > -0.03 && y > -0.03 && x < w + 0.03 && y < h + 0.03 && (!ok || ok(x, y));
    const nx = Math.max(1, Math.ceil(w / patch)),
      ny = Math.max(1, Math.ceil(h / patch));
    for (let L = 0; L < layers + (fine ? 1 : 0); L++) {
      const isFine = L === layers,
        base = isFine ? lean + 0.12 : [lean, lean - 1.15, lean + 0.5, lean - 0.5][L % 4],
        g = isFine ? gap * 0.5 : gap,
        dark = isFine ? 0.15 : [0.12, 0.46, 0.7, 0.86][L];
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
          const cx = ((i + 0.5 + (r() - 0.5) * 0.5) * w) / nx,
            cy = ((j + 0.5 + (r() - 0.5) * 0.5) * h) / ny,
            a = base + (r() - 0.5) * swing * 2,
            c = Math.cos(a),
            s = Math.sin(a),
            m = Math.ceil((patch * 1.12) / g),
            bend = (r() - 0.5) * 0.05;
          if (L && !isFine && tone(cx, cy) + 0.35 < dark) continue;
          for (let k = 0; k < m; k++) {
            const off = (k - m / 2 + (r() - 0.5) * 0.35) * g,
              l = long * (0.72 + r() * 0.5) * 0.5,
              sh = (r() - 0.5) * 0.18,
              X = cx - s * off + c * sh,
              Y = cy + c * off + s * sh;
            let lo = 9,
              hi = -9;
            for (let q = 0; q <= 8; q++) {
              const t = (q / 4 - 1) * l;
              if (inside(X + c * t, Y + s * t)) {
                if (lo > 8) lo = t;
                hi = t;
              } else if (lo < 8) {
                if (hi - lo > l * 0.4) break;
                lo = 9;
                hi = -9;
              }
            }
            if (hi - lo < 0.1) continue;
            const mid = (lo + hi) / 2,
              T = tone(X + c * mid, Y + s * mid),
              B = bend * (hi - lo);
            this.line(
              at(X + c * lo, Y + s * lo),
              at(X + c * mid - s * B, Y + s * mid + c * B),
              at(X + c * hi, Y + s * hi),
              n,
              { wide: wide * (0.8 + r() * 0.4), dark, fine: isFine ? 0.5 : 0, tone: T },
            );
          }
        }
    }
  }
  // ---- a stroke of paint
  dab(p, d, n, l, w, col, { mat = 0, layer = 0, tone = 1 } = {}) {
    if (this.dry) return;
    const h = this.dabs,
      i = h.next(),
      f = i * 11,
      o = i * 44;
    if (this.m) {
      p = M.point(this.m, p);
      d = unit(M.turn(this.m, d));
      n = unit(M.turn(this.m, n));
    }
    h.f[f] = p[0];
    h.f[f + 1] = p[1];
    h.f[f + 2] = p[2];
    for (let k = 0; k < 3; k++) {
      h.u[o + 12 + k] = b8(d[k]);
      h.u[o + 16 + k] = b8(n[k]);
    }
    h.u[o + 15] = b8(tone);
    h.f[f + 5] = l;
    h.f[f + 6] = w;
    h.u[o + 28] = col[0];
    h.u[o + 29] = col[1];
    h.u[o + 30] = col[2];
    h.u[o + 31] = mat;
    h.u[o + 32] = (this.r() * 256) | 0;
    h.u[o + 33] = layer;
    h.h[i * 22 + 18] = this.bone;
    h.u[o + 38] = this.only;
    h.u[o + 40] = (this.r() * 256) | 0;
  }
  paint(
    o,
    u,
    v,
    w,
    h,
    col,
    { mat = 0, size = 0.62, lean = 1.45, ok = null, layers = 2, swing = 0.5, near = null } = {},
  ) {
    const r = this.r,
      n = unit(cross(u, v)),
      thin = Math.min(w, h),
      C = (x, y) => (typeof col === 'function' ? col(x, y) : col);
    if (thin < 0.24 && !ok) {
      const L = Math.max(w, h),
        flip = h > w,
        s = Math.max(0.12, Math.min(0.5, thin * 5)),
        m = Math.ceil(L / (s * 0.7));
      if (L < 0.16) return;
      for (let i = 0; i < m; i++) {
        const a = ((i + r()) / m) * L,
          x = flip ? thin * (0.3 + r() * 0.4) : a,
          y = flip ? a : thin * (0.3 + r() * 0.4);
        this.dab(
          add(add(o, u, x), v, y),
          flip ? v : u,
          n,
          s * (1 + r() * 0.5),
          thin * (0.8 + r() * 0.5),
          C(x, y),
          { mat, layer: 1 },
        );
      }
      return;
    }
    for (let L = 0; L < layers; L++) {
      const s = size * [1, 0.62, 0.4][L],
        nx = Math.ceil(w / (s * 0.62)),
        ny = Math.ceil(h / (s * 0.62));
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
          if (L && r() < 0.5) continue;
          const x = ((i + r()) * w) / nx,
            y = ((j + r()) * h) / ny;
          if (ok && !ok(x, y)) continue;
          if (near && !near(add(add(o, u, x), v, y))) continue;
          const a = lean + (r() - 0.5) * swing * 2,
            d = add(mul(u, Math.cos(a)), v, Math.sin(a));
          this.dab(
            add(add(o, u, x), v, y),
            d,
            n,
            s * (1 + r() * 0.5),
            s * (0.3 + r() * 0.16),
            typeof col === 'function' ? col(x, y) : col,
            { mat, layer: L },
          );
        }
    }
  }

  // ---- a flat piece: corner, right, up, size. Holes are [x, y, w, h]
  flat(
    o,
    u,
    v,
    w,
    h,
    {
      col = '#cccccc',
      mat = 0,
      holes = [],
      cell = 1.1,
      ink = {},
      paint = {},
      edges = 'nesw',
      uv = [0, 0],
      dark = 0,
      tone = null,
      lines = true,
      dabs = true,
      wide = 2,
    } = {},
  ) {
    col = hex(col);
    const n = unit(cross(u, v)),
      cut = (a, b, k) => {
        const s = new Set([a, b]);
        for (const q of holes) {
          s.add(clamp(q[k], a, b));
          s.add(clamp(q[k] + q[k + 2], a, b));
        }
        const e = [...s].sort((x, y) => x - y),
          out = [];
        for (let i = 0; i < e.length - 1; i++) {
          const m = Math.max(1, Math.round((e[i + 1] - e[i]) / cell));
          for (let j = 0; j < m; j++) out.push(mix(e[i], e[i + 1], j / m));
        }
        out.push(e.at(-1));
        return out.filter((x, i) => !i || x - out[i - 1] > 1e-4);
      },
      X = cut(0, w, 0),
      Y = cut(0, h, 1),
      hole = (x, y) => holes.some((q) => x > q[0] && x < q[0] + q[2] && y > q[1] && y < q[1] + q[3]),
      W = X.length,
      G = [],
      id = [];
    const real = this.m,
      lum = (col[0] * 0.3 + col[1] * 0.59 + col[2] * 0.11) / 255;
    for (const y of Y)
      for (const x of X) {
        const p = add(add(o, u, x), v, y),
          q = real ? M.point(real, p) : p,
          nn = real ? unit(M.turn(real, n)) : n;
        let a = this.solids.length && !this.bone ? this.sky(q, nn) : 1;
        if (holes.length)
          for (const c of holes) {
            const dx = Math.max(c[0] - x, 0, x - c[0] - c[2]),
              dy = Math.max(c[1] - y, 0, y - c[1] - c[3]);
            if (!dx && dy < 0.01 && y > c[1] + c[3] / 2) a *= 1;
          }
        G.push(a);
        id.push(this.vert(p, n, [uv[0] + x, uv[1] + y], col, mat, a));
      }
    for (let j = 0; j < Y.length - 1; j++)
      for (let i = 0; i < W - 1; i++) {
        if (hole((X[i] + X[i + 1]) / 2, (Y[j] + Y[j + 1]) / 2)) continue;
        const a = id[j * W + i],
          b = id[j * W + i + 1],
          c = id[(j + 1) * W + i + 1],
          d = id[(j + 1) * W + i];
        this.tri(a, b, c);
        this.tri(a, c, d);
      }
    const find = (A, x) => {
        let i = 0;
        while (i < A.length - 2 && x > A[i + 1]) i++;
        return [i, clamp((x - A[i]) / (A[i + 1] - A[i] || 1))];
      },
      ao = (x, y) => {
        const [i, a] = find(X, x),
          [j, b] = find(Y, y),
          k = j * W + i;
        return mix(mix(G[k], G[k + 1], a), mix(G[k + W], G[k + W + 1], a), b);
      };
    const dk = (x, y) =>
      clamp((1 - ao(x, y)) * 1.0 + 0.16 + dark + (1 - lum) * 0.42 + (tone ? tone(x, y) : 0));
    if (ink) this.hatch(o, u, v, w, h, { ok: holes.length ? (x, y) => !hole(x, y) : null, tone: dk, ...ink });
    if (lines) {
      const e = (a, b) => this.edge(a, b, n, { wide }),
        P = (x, y) => add(add(o, u, x), v, y);
      if (edges.includes('s')) e(P(0, 0), P(w, 0));
      if (edges.includes('n')) e(P(0, h), P(w, h));
      if (edges.includes('w')) e(P(0, 0), P(0, h));
      if (edges.includes('e')) e(P(w, 0), P(w, h));
      for (const q of holes) {
        e(P(q[0], q[1]), P(q[0] + q[2], q[1]));
        e(P(q[0], q[1] + q[3]), P(q[0] + q[2], q[1] + q[3]));
        e(P(q[0], q[1]), P(q[0], q[1] + q[3]));
        e(P(q[0] + q[2], q[1]), P(q[0] + q[2], q[1] + q[3]));
      }
    }
    if (dabs && paint)
      this.paint(o, u, v, w, h, paint.tint || col, {
        mat,
        ok: holes.length ? (x, y) => !hole(x, y) : null,
        ...paint,
      });
    return this;
  }
  // a box, by its low corner and size. sides: which faces to make
  box(x, y, z, w, h, d, o = {}) {
    const s = o.sides || 'fblrt',
      q = {
        cell: 3,
        ...o,
        ink:
          o.ink === null
            ? null
            : {
                patch: Math.min(1.05, Math.max(0.3, Math.min(w, h) * 1.2)),
                gap: 0.09,
                long: 0.6,
                layers: 2,
                fine: false,
                ...o.ink,
              },
        paint:
          o.paint === null
            ? null
            : { size: Math.min(0.55, Math.max(0.2, Math.min(Math.max(w, d), h) * 0.6)), ...o.paint },
      };
    if (s.includes('f')) this.flat([x, y, z + d], [1, 0, 0], [0, 1, 0], w, h, q);
    if (s.includes('b')) this.flat([x + w, y, z], [-1, 0, 0], [0, 1, 0], w, h, q);
    if (s.includes('r')) this.flat([x + w, y, z + d], [0, 0, -1], [0, 1, 0], d, h, q);
    if (s.includes('l')) this.flat([x, y, z], [0, 0, 1], [0, 1, 0], d, h, q);
    if (s.includes('t')) this.flat([x, y + h, z + d], [1, 0, 0], [0, 0, -1], w, d, q);
    if (s.includes('u')) this.flat([x, y, z], [1, 0, 0], [0, 0, 1], w, d, q);
    return this;
  }

  // ---- a round thing: rings strung along a line. Each ring: { p, x, z (half widths), f (forward), s (sideways) }, joined up and hatched round its form
  loft(
    R,
    {
      col = '#888888',
      mat = 6,
      n = 12,
      cap = true,
      ink = {},
      paint = {},
      dark = 0,
      ao = 1,
      lines = true,
      uv = 1,
      sq = 0,
      from = 0,
      to = TAU,
    } = {},
  ) {
    col = hex(col);
    const full = to - from > TAU - 0.01,
      seg = n,
      id = [],
      P = (r, a) => {
        let c = Math.cos(a),
          s = Math.sin(a);
        if (sq) {
          const k =
            1 /
            Math.pow(Math.pow(Math.abs(c), 2 + sq * 4) + Math.pow(Math.abs(s), 2 + sq * 4), 1 / (2 + sq * 4));
          c *= k;
          s *= k;
        }
        return add(add(r.p, r.s, c * r.x), r.f, s * r.z);
      };
    let y = 0;
    const ups = R.map((r, i) => unit(sub(R[Math.min(i + 1, R.length - 1)].p, R[Math.max(i - 1, 0)].p)));
    const N = (i, a) => {
      const e = 0.02,
        t = sub(P(R[i], a + e), P(R[i], a - e)),
        i0 = Math.max(0, i - 1),
        i1 = Math.min(R.length - 1, i + 1),
        up = sub(P(R[i1], a), P(R[i0], a));
      let m = cross(up, t);
      if (len(m) < 1e-7) m = mul(ups[i], i ? 1 : -1);
      m = unit(m);
      const out = sub(P(R[i], a), R[i].p);
      return dot(m, out) < -1e-6 && len(out) > 1e-4 ? mul(m, -1) : m;
    };
    const Ny = [];
    this.round = 1;
    R.forEach((r, i) => {
      if (i) y += len(sub(r.p, R[i - 1].p));
      Ny.push(y);
      const row = [];
      for (let k = 0; k <= seg; k++) {
        const a = mix(from, to, k / seg);
        row.push(
          this.vert(
            P(r, a),
            N(i, a),
            [(k / seg) * (r.x + r.z) * PI * uv, y * uv],
            col,
            mat,
            (r.ao ?? 1) * ao,
          ),
        );
      }
      id.push(row);
    });
    for (let i = 0; i < R.length - 1; i++)
      for (let k = 0; k < seg; k++) {
        const a = id[i][k],
          b = id[i][k + 1],
          c = id[i + 1][k + 1],
          d = id[i + 1][k];
        this.tri(a, d, c);
        this.tri(a, c, b);
      }
    if (cap && full)
      for (const i of [0, R.length - 1]) {
        const nn = mul(ups[i], i ? 1 : -1),
          c = this.vert(R[i].p, nn, [0, 0], col, mat, ao),
          row = [];
        for (let k = 0; k <= seg; k++)
          row.push(this.vert(P(R[i], (k / seg) * TAU), nn, [0, 0], col, mat, ao));
        for (let k = 0; k < seg; k++) i ? this.tri(c, row[k + 1], row[k]) : this.tri(c, row[k], row[k + 1]);
      }
    this.round = 0;
    const r = this.r,
      at = (t) => {
        const q = t * (R.length - 1),
          i = Math.min(R.length - 2, Math.floor(q)),
          f = q - i,
          a = R[i],
          b = R[i + 1];
        return {
          p: lerp(a.p, b.p, f),
          x: mix(a.x, b.x, f),
          z: mix(a.z, b.z, f),
          f: a.f,
          s: a.s,
          i: f < 0.5 ? i : i + 1,
        };
      },
      lum = (col[0] * 0.3 + col[1] * 0.59 + col[2] * 0.11) / 255,
      size = R.reduce((m, q) => Math.max(m, q.x, q.z), 0);
    if (ink) {
      const { gap = Math.max(0.012, size * 0.16), layers = 2, span = 1.1, wide = 1.15, along = 0 } = ink,
        turns = Math.max(3, Math.round(TAU / span));
      for (let L = 0; L < layers; L++) {
        const m = Math.max(2, Math.round(y / gap));
        for (let j = 0; j < m; j++)
          for (let k = 0; k < turns; k++) {
            const t = clamp((j + r()) / m),
              a = ((k + (r() - 0.5) * 0.7 + L * 0.5) / turns) * (to - from) + from,
              w = span * (0.35 + r() * 0.3),
              tilt = (L ? -1 : 1) * (0.05 + r() * 0.04),
              q0 = at(clamp(t - tilt)),
              q1 = at(t),
              q2 = at(clamp(t + tilt));
            if (!full && (a - w < from || a + w > to)) continue;
            this.line(P(q0, a - w), P(q1, a), P(q2, a + w), N(q1.i, a), {
              wide: wide * (0.8 + r() * 0.4),
              dark: L ? 0.5 : 0.14,
              tone: clamp(1 - ao * (q1.ao ?? 1) + dark + (1 - lum) * 0.52 + 0.1),
            });
          }
      }
      if (along)
        for (let j = 0; j < along; j++) {
          const a = from + r() * (to - from),
            t = r() * 0.7,
            l = 0.15 + r() * 0.3;
          const A = at(t),
            B = at(clamp(t + l / 2)),
            C = at(clamp(t + l));
          this.line(P(A, a), P(B, a + (r() - 0.5) * 0.3), P(C, a + (r() - 0.5) * 0.3), N(B.i, a), {
            wide: 1.3,
          });
        }
    }
    if (paint) {
      const s = paint.size || Math.max(0.05, size * 1.1),
        m = Math.ceil(y / (s * 0.72)),
        c = Math.ceil((TAU * size) / (s * 0.62));
      for (let L = 0; L < 2; L++)
        for (let j = 0; j < m; j++)
          for (let k = 0; k < c; k++) {
            if (L && r() < 0.6) continue;
            const t = clamp((j + r()) / m),
              a = from + ((k + r()) / c) * (to - from),
              q = at(t),
              d = unit(sub(at(clamp(t + 0.06)).p, at(clamp(t - 0.06)).p)),
              g = s * (L ? 0.6 : 1);
            this.dab(P(q, a), d, N(q.i, a), g * (1 + r() * 0.5), g * (0.36 + r() * 0.2), col, {
              mat,
              layer: L,
            });
          }
    }
    return this;
  }
  // a round thing that stands up straight: [[height, half width, half depth?], ...]
  turned(x, y, z, prof, o = {}) {
    return this.loft(
      prof.map(([h, a, b = a]) => ({ p: [x, y + h, z], x: a, z: b, f: [0, 0, 1], s: [1, 0, 0] })),
      o,
    );
  }
  // a pipe along points, with a width at each
  pipe(P, W, o = {}) {
    let s = null;
    return this.loft(
      P.map((p, i) => {
        const t = unit(sub(P[Math.min(i + 1, P.length - 1)], P[Math.max(i - 1, 0)]));
        if (!s) s = unit(cross(t, Math.abs(t[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]));
        s = unit(sub(s, mul(t, dot(s, t))));
        const w = Array.isArray(W) ? W[i] : W;
        return { p, x: w, z: w, s, f: cross(t, s) };
      }),
      { n: 7, ...o },
    );
  }
  // several flat corners in a fan
  poly(P, n, { col = '#888888', mat = 4, uv = (p) => [p[0], p[1]], ao = 1 } = {}) {
    col = hex(col);
    const id = P.map((p) => this.vert(p, n, uv(p), col, mat, ao));
    for (let i = 1; i < P.length - 1; i++) this.tri(id[0], id[i], id[i + 1]);
    return this;
  }
}
// letters laid flat on a board: o is the left end of the foot of the line
export function letters(
  mk,
  text,
  o,
  u,
  v,
  h,
  col,
  { half = 0.85, wide = 0, center = false, lift = 0.012, mat = MAT.plain, line = 1.3 } = {},
) {
  col = hex(col);
  let k = h / 10;
  const W = span(text, half);
  if (wide && W * k > wide) k = wide / W;
  const n = unit(cross(u, v));
  let X = center ? (-W * k) / 2 : 0;
  o = add(add(o, n, lift), v, center ? (h - k * 10) / 2 : 0);
  [...text].forEach((g, i) => {
    if (GL[g] && g !== ' ')
      for (const p of shape(g, half)) {
        const P = p.map(([x, y]) => add(add(o, u, X + x * k), v, (10 - y) * k)),
          id = P.map((q) => mk.vert(q, n, [q[0], q[1]], col, mat, 1)),
          m = id.length;
        if (m < 9) for (let j = 1; j < m - 1; j++) mk.tri(id[0], id[j], id[j + 1]);
        else
          for (let j = 0; j < m / 2 - 1; j++) {
            mk.tri(id[j], id[j + 1], id[m - 1 - j]);
            mk.tri(id[j + 1], id[m - 2 - j], id[m - 1 - j]);
          }
        if (line)
          for (let j = 0; j < m; j += 2)
            mk.line(P[j], P[(j + 1) % m], P[(j + 2) % m], n, { wide: line, kind: 1 });
      }
    X += ((GL[g] || GL[' '])[0] + (i < text.length - 1 ? step(text, i, half) : 0)) * k;
  });
  return W * k;
}
// a drawing made of a few long lines on a flat piece: each path is a list of points, and every line goes through all of its own
export function sketch(mk, o, u, v, paths, { k = 1, wide = 1.5, kind = 1, only = 0, lift = 0.02 } = {}) {
  const n = unit(cross(u, v)),
    was = mk.only;
  mk.only = only;
  const at = ([x, y]) => add(add(add(o, u, x * k), v, y * k), n, lift);
  for (const p of paths) {
    if (p.length === 2)
      mk.line(
        at(p[0]),
        at([(p[0][0] + p[1][0]) / 2 + (mk.r() - 0.5) * 0.02, (p[0][1] + p[1][1]) / 2]),
        at(p[1]),
        n,
        { wide, kind },
      );
    else
      for (let i = 0; i < p.length - 1; i += 2) {
        const a = p[i],
          b = p[i + 1],
          c = p[i + 2] || p[i + 1];
        mk.line(at(a), at(p[i + 2] ? b : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), at(c), n, {
          wide: wide * (0.85 + mk.r() * 0.3),
          kind,
        });
      }
  }
  mk.only = was;
}
export const round = (x, y, r, q = r, n = 12, a = 0, b = TAU) =>
  Array.from({ length: n + 1 }, (_, i) => [
    x + Math.cos(a + ((b - a) * i) / n) * r,
    y + Math.sin(a + ((b - a) * i) / n) * q,
  ]);
export { hex };

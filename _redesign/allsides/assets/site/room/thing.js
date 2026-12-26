/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a thing in the room is built with: surfaces, colours, and the mesher that turns a shape into triangles. One unit is ten centimetres.
import { clamp, smin, smax, nets } from '../kit/shape.js';

export const ROOM = { x: 30, y: 28, z: 25 },
  WIN = { z0: -5, z1: 13, y0: 9, y1: 25 };
// kinds of surface
export const S = {
  paint: 0,
  wood: 1,
  varnish: 2,
  brass: 3,
  glaze: 4,
  cloth: 5,
  paper: 6,
  light: 7,
  crust: 8,
  ebony: 9,
  wall: 10,
  floor: 11,
  glass: 12,
  music: 13,
  print: 14,
  sky: 15,
  old: 16,
  tile: 17,
  check: 18,
};
export const C = {
  bone: [0.93, 0.87, 0.74],
  ochre: [0.83, 0.56, 0.2],
  green: [0.17, 0.4, 0.31],
  deep: [0.13, 0.3, 0.235],
  black: [0.055, 0.05, 0.05],
  red: [0.78, 0.13, 0.08],
  wood: [0.5, 0.29, 0.15],
  pale: [0.76, 0.56, 0.34],
  cello: [0.62, 0.24, 0.075],
  bass: [0.4, 0.15, 0.055],
  brass: [0.8, 0.58, 0.26],
  cream: [0.95, 0.92, 0.84],
  blue: [0.2, 0.33, 0.46],
};

export class Thing {
  constructor(name, stop, move = 0) {
    this.name = name;
    this.stop = stop;
    this.move = move;
    this.pos = [];
    this.nor = [];
    this.col = [];
    this.prt = [];
    this.idx = [];
    this.F = [];
    this.todo = [];
    this.pivot = [0, 0, 0];
    this.axis = 1;
  }
  put(p, n, c, s, more = 0) {
    this.pos.push(...p);
    this.nor.push(n[0] * 127, n[1] * 127, n[2] * 127, 0);
    this.col.push(c[0] * 255, c[1] * 255, c[2] * 255, 255);
    this.prt.push(s, this.axis, more * 255, 0);
  }
  // a carved shape. paint(x, y, z, nx, ny, nz) says [r, g, b, kind]
  shape(f, lo, hi, cell, paint) {
    this.F.push([f, lo, hi]);
    this.todo.push([f, lo, hi, cell, paint]);
    return this;
  }
  carve() {
    for (const [f, lo, hi, cell, paint] of this.todo) {
      const m = nets(f, lo, hi, cell),
        b = this.pos.length / 3;
      for (let i = 0; i < m.pos.length; i += 3) {
        const p = [m.pos[i], m.pos[i + 1], m.pos[i + 2]],
          n = [m.nor[i], m.nor[i + 1], m.nor[i + 2]],
          c = paint(...p, ...n);
        this.put(p, n, c, c[3] ?? 0, clamp(c[4] ?? 0));
      }
      for (const i of m.idx) this.idx.push(i + b);
    }
    this.todo = [];
    return this;
  }
  // a planed board with its edges taken off
  board(cx, cy, cz, a, b, c, col, s = 1, e = 0.06) {
    e = Math.min(e, a * 0.4, b * 0.4, c * 0.4);
    const H = [a, b, c],
      K = [cx, cy, cz];
    for (let ax = 0; ax < 3; ax++)
      for (const sg of [1, -1]) {
        const u = (ax + 1) % 3,
          v = (ax + 2) % 3,
          n = [0, 0, 0],
          rows = [];
        n[ax] = sg;
        for (let j = 0; j < 4; j++)
          for (let i = 0; i < 4; i++) {
            const p = [0, 0, 0],
              q = [...n],
              us = i < 2 ? -1 : 1,
              vs = j < 2 ? -1 : 1,
              uo = i === 0 || i === 3,
              vo = j === 0 || j === 3;
            p[u] = us * (H[u] - (uo ? e * 0.3 : e));
            p[v] = vs * (H[v] - (vo ? e * 0.3 : e));
            p[ax] = sg * (H[ax] - (uo || vo ? e * 0.3 : 0));
            if (uo) q[u] = us;
            if (vo) q[v] = vs;
            const l = Math.hypot(...q);
            rows.push(this.pos.length / 3);
            this.put(
              p.map((w, k) => w + K[k]),
              q.map((w) => w / l),
              typeof col === 'function' ? col(ax, sg) : col,
              s,
            );
          }
        for (let j = 0; j < 3; j++)
          for (let i = 0; i < 3; i++) {
            const A = rows[j * 4 + i],
              B = rows[j * 4 + i + 1],
              D = rows[j * 4 + i + 4],
              E = rows[j * 4 + i + 5];
            if (sg > 0) this.idx.push(A, B, E, A, E, D);
            else this.idx.push(A, E, B, A, D, E);
          }
      }
    this.F.push([
      (x, y, z) => {
        const X = Math.abs(x - cx) - a,
          Y = Math.abs(y - cy) - b,
          Z = Math.abs(z - cz) - c;
        return Math.hypot(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(Math.max(X, Y, Z), 0);
      },
      [cx - a, cy - b, cz - c],
      [cx + a, cy + b, cz + c],
    ]);
    return this;
  }
  // a rod or a string through some points
  tube(P, r, col, s = 3, sides = 6) {
    const b = this.pos.length / 3,
      N = P.length;
    for (let i = 0; i < N; i++) {
      const a = P[Math.max(0, i - 1)],
        c = P[Math.min(N - 1, i + 1)],
        d = [c[0] - a[0], c[1] - a[1], c[2] - a[2]],
        l = Math.hypot(...d) || 1,
        t = d.map((v) => v / l),
        h = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      let u = [t[1] * h[2] - t[2] * h[1], t[2] * h[0] - t[0] * h[2], t[0] * h[1] - t[1] * h[0]];
      const m = Math.hypot(...u);
      u = u.map((v) => v / m);
      const w = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]],
        R = Array.isArray(r) ? r[i] : r;
      for (let k = 0; k < sides; k++) {
        const q = (k / sides) * 6.28319,
          n = [0, 1, 2].map((j) => Math.cos(q) * u[j] + Math.sin(q) * w[j]);
        this.put(
          P[i].map((v, j) => v + n[j] * R),
          n,
          col,
          s,
        );
        if (i) {
          const A = b + (i - 1) * sides + k,
            B = b + (i - 1) * sides + ((k + 1) % sides);
          this.idx.push(A, B, B + sides, A, B + sides, A + sides);
        }
      }
    }
    return this;
  }
  // a sheet, bent by f(u, v) -> [x, y, z]; both sides are drawn
  sheet(f, nu, nv, col, s) {
    const b = this.pos.length / 3;
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const u = i / nu,
          v = j / nv,
          e = 0.01,
          p = f(u, v),
          a = f(u + e, v),
          c = f(u, v + e),
          A = a.map((w, k) => w - p[k]),
          B = c.map((w, k) => w - p[k]),
          n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]],
          l = Math.hypot(...n) || 1;
        this.put(
          p,
          n.map((w) => w / l),
          typeof col === 'function' ? col(u, v) : col,
          s,
        );
        this.prt[this.prt.length - 2] = u * 255;
        this.prt[this.prt.length - 1] = v * 255;
        if (i && j) {
          const q = b + j * (nu + 1) + i;
          this.idx.push(q - nu - 2, q - nu - 1, q, q - nu - 2, q, q - 1);
        }
      }
    return this;
  }
  turn(at, yaw = 0, pitch = 0, roll = 0, s = 1) {
    this.at = at;
    const a = Math.cos(yaw),
      b = Math.sin(yaw),
      c = Math.cos(pitch),
      d = Math.sin(pitch),
      e = Math.cos(roll),
      f = Math.sin(roll);
    this.R = [
      a * e + b * d * f,
      c * f,
      -b * e + a * d * f,
      -a * f + b * d * e,
      c * e,
      b * f + a * d * e,
      b * c,
      -d,
      a * c,
    ];
    this.s = s;
    return this;
  }
  world(p) {
    const R = this.R,
      s = this.s,
      a = this.at;
    return [
      a[0] + s * (R[0] * p[0] + R[3] * p[1] + R[6] * p[2]),
      a[1] + s * (R[1] * p[0] + R[4] * p[1] + R[7] * p[2]),
      a[2] + s * (R[2] * p[0] + R[5] * p[1] + R[8] * p[2]),
    ];
  }
  dist(x, y, z) {
    const R = this.R,
      s = this.s;
    x = (x - this.at[0]) / s;
    y = (y - this.at[1]) / s;
    z = (z - this.at[2]) / s;
    const p = [
      R[0] * x + R[1] * y + R[2] * z,
      R[3] * x + R[4] * y + R[5] * z,
      R[6] * x + R[7] * y + R[8] * z,
    ];
    let m = 1e3;
    for (const [f, lo, hi] of this.F) {
      const e = Math.hypot(
        Math.max(lo[0] - p[0], 0, p[0] - hi[0]),
        Math.max(lo[1] - p[1], 0, p[1] - hi[1]),
        Math.max(lo[2] - p[2], 0, p[2] - hi[2]),
      );
      if (e > 0.8) {
        m = Math.min(m, e);
        continue;
      }
      if (e < m) m = Math.min(m, f(...p));
    }
    return m * s;
  }
  matrix() {
    const R = this.R,
      s = this.s,
      a = this.at;
    return new Float32Array([
      R[0] * s,
      R[1] * s,
      R[2] * s,
      0,
      R[3] * s,
      R[4] * s,
      R[5] * s,
      0,
      R[6] * s,
      R[7] * s,
      R[8] * s,
      0,
      a[0],
      a[1],
      a[2],
      1,
    ]);
  }
}
/* ---- instruments ---- */
export const outline = (x, y, H, lo, up, wa) => {
  // the plan of a violin: distance to its edge, foot of the body at y = 0
  const m = Math.abs(x);
  let d = Math.hypot(m / 1.0, (y - H * 0.245) * 1.02) - lo;
  d = smin(d, Math.hypot(m, y - H * 0.8) - up, 0.25 * lo);
  d = smin(d, Math.max(m - wa, Math.abs(y - H * 0.53) - H * 0.26), 0.28 * lo);
  const c = Math.hypot((m - lo * 1.02) * 1.05, (y - H * 0.555) * 0.82) - (lo * 1.02 - wa * 0.97);
  return smax(d, -c, 0.1 * lo);
};
export const curl = (x, y) => {
  const f = [];
  for (let i = 0; i <= 22; i++) {
    const a = (i / 22) * 11,
      r = 0.1 + 0.03 * a;
    f.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  let m = 9;
  for (let i = 1; i < f.length; i++) {
    const [ax, ay] = f[i - 1],
      [bx, by] = f[i],
      dx = bx - ax,
      dy = by - ay,
      t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy));
    m = Math.min(m, Math.hypot(x - ax - dx * t, y - ay - dy * t));
  }
  return m;
};

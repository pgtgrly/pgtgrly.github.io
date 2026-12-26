/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Building: boxes, turned stone, arches and vaults, all into one heap of triangles.
import { TAU, clamp, mix, unit, cross, sub } from './clay.js';
export const M = {
  stone: 0,
  marble: 1,
  paint: 2,
  floor: 3,
  wood: 4,
  gilt: 5,
  sky: 6,
  silk: 7,
  lamp: 8,
  iron: 9,
  bone: 10,
  velvet: 11,
  slate: 12,
  print: 19,
  dusk: 20,
  plank: 22,
  brick: 23,
  plain: 27,
};
export class Mason {
  constructor() {
    this.v = [];
    this.i = [];
    this.n = 0;
    this.c = [0.8, 0.75, 0.65];
    this.g = 0.1;
    this.m = 0;
    this.at = [0, 0, 0];
    this.turn = 0;
    this.ao = 1;
  }
  as(m, c, g = 0.1, ao = 1) {
    this.m = m;
    this.c = c;
    this.g = g;
    this.ao = ao;
    return this;
  }
  put(at = [0, 0, 0], turn = 0) {
    this.at = at;
    this.turn = turn;
    return this;
  }
  p(x, y, z, nx, ny, nz, u = 0, w = 0, ao = this.ao, c = this.c) {
    const a = Math.cos(this.turn),
      b = Math.sin(this.turn),
      o = this.at;
    this.v.push(
      o[0] + x * a + z * b,
      o[1] + y,
      o[2] - x * b + z * a,
      nx * a + nz * b,
      ny,
      -nx * b + nz * a,
      ao,
      c[0],
      c[1],
      c[2],
      this.g,
      u,
      w,
      this.m,
    );
    return this.n++;
  }
  quad(a, b, c, d) {
    this.i.push(a, b, c, a, c, d);
  }
  face(P, o = {}) {
    const n = o.n || unit(cross(sub(P[1], P[0]), sub(P[3], P[0]))),
      uv = o.uv || [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
      ao = o.ao || [1, 1, 1, 1],
      q = P.map((p, k) => this.p(...p, ...n, ...uv[k], ao[k] * this.ao));
    this.quad(...q);
    return this;
  }
  box(x0, y0, z0, x1, y1, z1, skip = '') {
    const f = (s, n, a, b, c, d, w, h) => {
        if (!skip.includes(s))
          this.face([a, b, c, d], {
            n,
            uv: [
              [0, 0],
              [w, 0],
              [w, h],
              [0, h],
            ],
          });
      },
      X = x1 - x0,
      Y = y1 - y0,
      Z = z1 - z0;
    f('f', [0, 0, 1], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], X, Y);
    f('b', [0, 0, -1], [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], X, Y);
    f('l', [-1, 0, 0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], Z, Y);
    f('r', [1, 0, 0], [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], Z, Y);
    f('t', [0, 1, 0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], X, Z);
    f('d', [0, -1, 0], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], X, Z);
    return this;
  }
  // turned on a lathe: rows of [radius, height]; flutes cut hollows into it
  lathe(rows, o = {}) {
    const { seg = 20, x = 0, y = 0, z = 0, a0 = 0, a1 = TAU, flute = 0 } = o;
    const id = [];
    for (let r = 0; r < rows.length; r++) {
      const [R, h] = rows[r],
        a = rows[Math.max(0, r - 1)],
        b = rows[Math.min(rows.length - 1, r + 1)],
        t = unit([b[1] - a[1], -(b[0] - a[0]), 0]),
        l = [];
      for (let s = 0; s <= seg; s++) {
        const g = a0 + ((a1 - a0) * s) / seg,
          f = flute ? Math.abs(Math.sin((g * flute) / 2)) : 1,
          k = R * (flute ? 0.955 + 0.045 * f : 1);
        l.push(
          this.p(
            x + Math.cos(g) * k,
            y + h,
            z + Math.sin(g) * k,
            Math.cos(g) * t[0],
            t[1],
            Math.sin(g) * t[0],
            g * R,
            h,
            flute ? 0.62 + 0.38 * f : (rows[r][2] ?? 1),
          ),
        );
      }
      id.push(l);
    }
    for (let r = 0; r + 1 < rows.length; r++)
      for (let s = 0; s < seg; s++) this.quad(id[r][s], id[r + 1][s], id[r + 1][s + 1], id[r][s + 1]);
    return this;
  }
  // a moulding: a profile [out, up] drawn along a path of [x, y, z] with its own outward direction
  run(profile, path, o = {}) {
    const id = path.map(({ p, out, up, u, no = out }) =>
      profile.map(([a, b], k) => {
        const c = profile[Math.max(0, k - 1)],
          d = profile[Math.min(profile.length - 1, k + 1)],
          t = unit([d[1] - c[1], -(d[0] - c[0]), 0]),
          q = [0, 1, 2].map((j) => p[j] + out[j] * a + up[j] * b),
          n = unit([0, 1, 2].map((j) => no[j] * t[0] + up[j] * t[1]));
        return this.p(...q, ...n, u ?? 0, b, profile[k][2] ?? 1);
      }),
    );
    for (let r = 0; r + 1 < id.length; r++)
      for (let s = 0; s + 1 < profile.length; s++)
        this.quad(id[r][s], id[r + 1][s], id[r + 1][s + 1], id[r][s + 1]);
    return this;
  }
  // a flat wall with an arched hole through it, in the plane x-y, facing +z, `thick` deep
  arch(x0, x1, y0, y1, cx, r, foot, spring, thick, o = {}) {
    const n = 18,
      pts = [
        [cx - r, foot],
        [cx - r, spring],
      ];
    for (let i = 1; i < n; i++) {
      const a = Math.PI - (i / n) * Math.PI;
      pts.push([cx + Math.cos(a) * r, spring + Math.sin(a) * r * (o.rise ?? 1)]);
    }
    pts.push([cx + r, spring], [cx + r, foot]);
    const N = [0, 0, 1],
      F = (P) =>
        this.face(
          P.map((p) => [p[0], p[1], 0]),
          { n: N, uv: P },
        );
    F([
      [x0, y0],
      [cx - r, y0],
      [cx - r, y1],
      [x0, y1],
    ]);
    F([
      [cx + r, y0],
      [x1, y0],
      [x1, y1],
      [cx + r, y1],
    ]);
    if (foot > y0)
      F([
        [cx - r, y0],
        [cx + r, y0],
        [cx + r, foot],
        [cx - r, foot],
      ]);
    for (let i = 1; i + 2 < pts.length; i++) {
      const a = pts[i],
        b = pts[i + 1];
      F([a, b, [b[0], y1], [a[0], y1]]);
    }
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i],
        b = pts[i + 1],
        t = unit([b[1] - a[1], -(b[0] - a[0]), 0]);
      this.face(
        [
          [a[0], a[1], 0],
          [a[0], a[1], -thick],
          [b[0], b[1], -thick],
          [b[0], b[1], 0],
        ],
        {
          n: t,
          uv: [
            [0, a[1]],
            [thick, a[1]],
            [thick, b[1]],
            [0, b[1]],
          ],
          ao: [1, 0.7, 0.7, 1],
        },
      );
    }
    if (foot > y0)
      this.face(
        [
          [cx - r, foot, 0],
          [cx + r, foot, 0],
          [cx + r, foot, -thick],
          [cx - r, foot, -thick],
        ],
        { n: [0, 1, 0] },
      );
    this.pts = pts;
    return this;
  }
  tube(pts, o = {}) {
    const { seg = 8 } = o,
      id = [];
    let X = null;
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)],
        b = pts[Math.min(pts.length - 1, i + 1)],
        t = unit(sub(b, a));
      if (!X) X = unit(cross(t, Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
      X = unit(
        sub(
          X,
          t.map((v) => v * (X[0] * t[0] + X[1] * t[1] + X[2] * t[2])),
        ),
      );
      const Y = cross(t, X),
        l = [];
      for (let s = 0; s <= seg; s++) {
        const g = (s / seg) * TAU,
          c = Math.cos(g),
          d = Math.sin(g),
          n = [0, 1, 2].map((k) => X[k] * c + Y[k] * d);
        l.push(this.p(...[0, 1, 2].map((k) => p[k] + n[k] * p[3]), ...n, g, i));
      }
      id.push(l);
    });
    for (let r = 0; r + 1 < id.length; r++)
      for (let s = 0; s < seg; s++) this.quad(id[r][s], id[r + 1][s], id[r + 1][s + 1], id[r][s + 1]);
    return this;
  }
  done() {
    const n = this.n,
      V = new ArrayBuffer(n * 32),
      F = new Float32Array(V),
      I = new Int8Array(V),
      C = new Uint8Array(V),
      v = this.v;
    for (let i = 0; i < n; i++) {
      const o = i * 32,
        k = i * 14;
      for (let j = 0; j < 3; j++) {
        F[i * 8 + j] = v[k + j];
        I[o + 12 + j] = v[k + 3 + j] * 127;
        C[o + 16 + j] = Math.sqrt(clamp(v[k + 7 + j])) * 255;
      }
      I[o + 15] = clamp(v[k + 6]) * 127;
      C[o + 19] = clamp(v[k + 10]) * 255;
      F[i * 8 + 5] = v[k + 11];
      F[i * 8 + 6] = v[k + 12];
      C[o + 28] = v[k + 13];
    }
    return { v: V, i: new Uint32Array(this.i), n };
  }
}
export const line_ = (a, b, out, up, n = 1) =>
  Array.from({ length: n + 1 }, (_, i) => ({
    p: a.map((v, k) => mix(v, b[k], i / n)),
    out,
    up,
    u: (i / n) * Math.hypot(...sub(b, a)),
  }));

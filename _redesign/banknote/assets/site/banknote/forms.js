/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Things to engrave. Each is a skin with two lengths measured along it, because the lines have to know which way the skin runs.
import { TAU, clamp, mix } from './gl.js';
export const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const unit = (a) => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
export const pile = () => ({ v: [], i: [] });
// f(u, v) -> [x, y, z], u and v from 0 to 1. Lines run along v and are stacked along u, unless turned
export function skin(
  o,
  f,
  nu,
  nv,
  { kind = 0, tone = 1, turned = false, k = 1, flip = false, uv = null } = {},
) {
  const s = o.v.length / 12,
    P = [],
    cu = [0],
    cv = [0],
    e = 1e-3;
  for (let a = 0; a <= nu; a++) {
    P[a] = [];
    for (let b = 0; b <= nv; b++) P[a][b] = f(a / nu, b / nv);
  }
  for (let a = 1; a <= nu; a++) {
    let l = 0,
      n = 0;
    for (let b = 0; b <= nv; b += Math.max(1, nv >> 2)) {
      l += len(P[a][b], P[a - 1][b]);
      n++;
    }
    cu[a] = cu[a - 1] + l / n;
  }
  for (let b = 1; b <= nv; b++) {
    let l = 0;
    for (let a = 0; a <= nu; a += Math.max(1, nu >> 2)) l = Math.max(l, len(P[a][b], P[a][b - 1]));
    cv[b] = cv[b - 1] + l;
  }
  for (let a = 0; a <= nu; a++)
    for (let b = 0; b <= nv; b++) {
      const u = a / nu,
        v = b / nv,
        ua = Math.max(0, u - e),
        ub = Math.min(1, u + e),
        va = Math.max(0, v - e),
        vb = Math.min(1, v + e);
      let n = cross(sub(f(ub, v), f(ua, v)), sub(f(u, vb), f(u, va)));
      if (Math.hypot(...n) < 1e-9) {
        const uu = clamp(u, 0.01, 0.99),
          vv = clamp(v, 0.01, 0.99);
        n = cross(sub(f(uu + e, vv), f(uu - e, vv)), sub(f(uu, vv + e), f(uu, vv - e)));
      }
      n = unit(n);
      if (flip) n = n.map((x) => -x);
      const h = [cu[a] * k, cv[b] * k],
        q = uv ? uv(u, v) : [0, 0];
      o.v.push(...P[a][b], ...n, turned ? h[1] : h[0], turned ? h[0] : h[1], kind, tone, q[0], q[1]);
    }
  const w = nv + 1;
  for (let a = 0; a < nu; a++)
    for (let b = 0; b < nv; b++) {
      const p = s + a * w + b;
      if (flip) o.i.push(p, p + w, p + 1, p + 1, p + w, p + w + 1);
      else o.i.push(p, p + 1, p + w, p + 1, p + w + 1, p + w);
    }
  return o;
}
// a profile [along, radius] spun round an axis from a towards b
export function spin(o, pts, a, d, opt = {}, seg = 28) {
  d = unit(d);
  const p = unit(Math.abs(d[1]) < 0.9 ? cross(d, [0, 1, 0]) : cross(d, [1, 0, 0])),
    q = cross(d, p),
    n = pts.length - 1;
  return skin(
    o,
    (u, v) => {
      const t = u * n,
        i = Math.min(n - 1, t | 0),
        f = t - i,
        h = mix(pts[i][0], pts[i + 1][0], f),
        r = mix(pts[i][1], pts[i + 1][1], f),
        c = Math.cos(v * TAU) * r,
        s = Math.sin(v * TAU) * r;
      return [
        a[0] + d[0] * h + p[0] * c + q[0] * s,
        a[1] + d[1] * h + p[1] * c + q[1] * s,
        a[2] + d[2] * h + p[2] * c + q[2] * s,
      ];
    },
    n * (opt.fine || 1),
    seg,
    { flip: true, ...opt },
  );
}
export const smoothPts = (pts, k = 6) => {
  const o = [],
    n = pts.length - 1;
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) o.push(cat(pts, i + j / k));
  o.push(pts[n]);
  return o;
};
export function cat(p, t) {
  const n = p.length - 1,
    i = Math.min(n - 1, Math.max(0, Math.floor(t))),
    f = t - i,
    a = p[Math.max(0, i - 1)],
    b = p[i],
    c = p[i + 1],
    d = p[Math.min(n, i + 2)];
  return b.map(
    (_, k) =>
      0.5 *
      (2 * b[k] +
        (c[k] - a[k]) * f +
        (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f +
        (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f),
  );
}
export const egg = (o, c, r, opt = {}, nu = 18, nv = 28) => {
  r = r.length ? r : [r, r, r];
  return skin(
    o,
    (u, v) => {
      const a = u * Math.PI,
        b = v * TAU;
      return [
        c[0] + r[0] * Math.sin(a) * Math.cos(b),
        c[1] + r[1] * Math.cos(a),
        c[2] + r[2] * Math.sin(a) * Math.sin(b),
      ];
    },
    nu,
    nv,
    { flip: true, ...opt },
  );
};
// a rope or pipe along a curve, radius by place
export function rope(o, path, rad, n = 40, seg = 10, opt = {}) {
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push(cat(path, (i / n) * (path.length - 1)));
  return frame(o, pts, (i) => (typeof rad === 'function' ? rad(i / n) : rad), seg, opt);
}
function frame(o, pts, rad, seg, { kind = 0, tone = 1, k = 1 } = {}) {
  const s = o.v.length / 12,
    n = pts.length;
  let up = [0, 0, 1],
    l = 0;
  for (let i = 0; i < n; i++) {
    const t = unit(sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]));
    if (i) l += len(pts[i], pts[i - 1]);
    let b = cross(t, up);
    if (Math.hypot(...b) < 0.05) b = cross(t, [0, 1, 0]);
    b = unit(b);
    const m = cross(b, t);
    up = m;
    const r = rad(i);
    for (let j = 0; j <= seg; j++) {
      const a = (j / seg) * TAU,
        c = Math.cos(a),
        d = Math.sin(a),
        nn = [b[0] * c + m[0] * d, b[1] * c + m[1] * d, b[2] * c + m[2] * d];
      o.v.push(
        pts[i][0] + nn[0] * r,
        pts[i][1] + nn[1] * r,
        pts[i][2] + nn[2] * r,
        ...nn,
        l * k,
        a * r,
        kind,
        tone,
        0,
        0,
      );
    }
  }
  for (let i = 0; i < n - 1; i++)
    for (let j = 0; j < seg; j++) {
      const p = s + i * (seg + 1) + j,
        w = seg + 1;
      o.i.push(p, p + 1, p + w, p + 1, p + w + 1, p + w);
    }
  return o;
}
// a box with soft edges, lines level with the page
export function box(o, c, s, opt = {}, r = 4) {
  const [w, h, d] = s.map((x) => x / 2);
  const face = (n, a, b, la, lb, off) => {
    const st = o.v.length / 12,
      k = Math.min(r, la * 0.4, lb * 0.4);
    for (const [x, y, e] of [
      [-la, -lb, 1],
      [la, -lb, 1],
      [la, lb, 1],
      [-la, lb, 1],
      [-la + k, -lb + k, 0],
      [la - k, -lb + k, 0],
      [la - k, lb - k, 0],
      [-la + k, lb - k, 0],
    ]) {
      const p = [0, 1, 2].map((i) => c[i] + n[i] * (off - (e ? k : 0)) + a[i] * x + b[i] * y),
        nn = e ? unit([0, 1, 2].map((i) => n[i] + a[i] * Math.sign(x) * 0.8 + b[i] * Math.sign(y) * 0.8)) : n;
      o.v.push(...p, ...nn, opt.turned ? x : y, opt.turned ? y : x, opt.kind || 0, opt.tone || 1, 0, 0);
    }
    for (const q of [
      [4, 5, 6, 7],
      [0, 1, 5, 4],
      [1, 2, 6, 5],
      [2, 3, 7, 6],
      [3, 0, 4, 7],
    ])
      o.i.push(st + q[0], st + q[2], st + q[1], st + q[0], st + q[3], st + q[2]);
  };
  face([0, 0, 1], [1, 0, 0], [0, 1, 0], w, h, d);
  face([0, 0, -1], [-1, 0, 0], [0, 1, 0], w, h, d);
  face([1, 0, 0], [0, 0, -1], [0, 1, 0], d, h, w);
  face([-1, 0, 0], [0, 0, 1], [0, 1, 0], d, h, w);
  face([0, 1, 0], [1, 0, 0], [0, 0, -1], w, d, h);
  face([0, -1, 0], [1, 0, 0], [0, 0, 1], w, d, h);
  return o;
}

// a box with every edge and corner rounded: the smaller e, the boxier
export function pillow(o, c, r, e, opt = {}, nu = 18, nv = 32) {
  const p = (x) => Math.sign(x) * Math.abs(x) ** e;
  return skin(
    o,
    (u, v) => {
      const a = u * Math.PI;
      const b = v * TAU;
      const s = p(Math.sin(a));
      return [
        c[0] + r[0] * s * p(Math.cos(b)),
        c[1] + r[1] * p(Math.cos(a)),
        c[2] + r[2] * s * p(Math.sin(b)),
      ];
    },
    nu,
    nv,
    { flip: true, ...opt },
  );
}

// Ropes that are bent again for every picture: hair in the sea, a snail, somebody's arms and legs
export class Ropes {
  constructor(n, rings, seg, tones, kinds = tones.map(() => 7)) {
    Object.assign(this, { n, rings, seg, tones, kinds });
    this.v = new Float32Array(n * (rings + 1) * (seg + 1) * 12);
    this.i = [];
    for (let a = 0; a < n; a++)
      for (let i = 0; i < rings; i++)
        for (let j = 0; j < seg; j++) {
          const w = seg + 1,
            p = a * (rings + 1) * w + i * w + j;
          this.i.push(p, p + 1, p + w, p + 1, p + w + 1, p + w);
        }
  }
  step(at, rad) {
    let o = 0;
    const { v, seg, rings } = this;
    for (let a = 0; a < this.n; a++) {
      let l = 0,
        b = at(a, 0);
      for (let i = 0; i <= rings; i++) {
        const u = i / rings,
          p = i ? at(a, u) : b,
          q = at(a, Math.min(1, u + 1 / rings)),
          d = i === rings ? sub(p, b) : sub(q, p),
          T = unit(d),
          n = unit([T[1], -T[0], 0.001]),
          m = cross(n, T);
        if (i) l += len(p, b);
        b = p;
        const r = rad(a, u);
        for (let j = 0; j <= seg; j++) {
          const g = (j / seg) * TAU,
            c = Math.cos(g),
            s = Math.sin(g),
            nx = n[0] * c + m[0] * s,
            ny = n[1] * c + m[1] * s,
            nz = n[2] * c + m[2] * s;
          v[o] = p[0] + nx * r;
          v[o + 1] = p[1] + ny * r;
          v[o + 2] = p[2] + nz * r;
          v[o + 3] = nx;
          v[o + 4] = ny;
          v[o + 5] = nz;
          v[o + 6] = l;
          v[o + 7] = g * r;
          v[o + 8] = this.kinds[a];
          v[o + 9] = this.tones[a];
          o += 12;
        }
      }
    }
    return v;
  }
}

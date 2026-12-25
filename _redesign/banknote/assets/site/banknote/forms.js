// Things to engrave. Each is a skin with two lengths measured along it, because the lines have to know which way the skin runs.
import { TAU, clamp, mix, smooth, rng } from './gl.js';
const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
  sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  unit = (a) => {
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

// ---- the octopus. Its arms are worked out again for every picture
export class Octopus {
  constructor(plan) {
    this.plan = plan;
    this.R = 72;
    this.S = 14;
    this.cups = 30;
    const o = pile(),
      n = this.R + 1,
      s = this.S + 1;
    plan.arms.forEach((_, a) => {
      for (let i = 0; i < this.R; i++)
        for (let j = 0; j < this.S; j++) {
          const p = a * n * s + i * s + j;
          o.i.push(p, p + 1, p + s, p + 1, p + s + 1, p + s);
        }
    });
    this.v = new Float32Array(plan.arms.length * n * s * 12);
    this.i = o.i;
    const C = (this.C = 9),
      L = (this.L = 4),
      per = C * L;
    this.nc = plan.arms.length * this.cups * 2;
    this.cv = new Float32Array(this.nc * per * 12);
    this.ci = [];
    for (let q = 0; q < this.nc; q++)
      for (let l = 0; l < L - 1; l++)
        for (let c = 0; c < C - 1; c++) {
          const p = q * per + l * C + c;
          this.ci.push(p, p + 1, p + C, p + 1, p + C + 1, p + C);
        }
    this.tips = [];
    this.step(0);
    this.body = this.head(plan);
  }
  step(t, wild = 0) {
    const { R, S, v, plan, cv, C, L, cups } = this,
      k = plan.k;
    let o = 0,
      q = 0;
    plan.arms.forEach((arm, a) => {
      const pts = [],
        ph = a * 1.9;
      for (let i = 0; i <= R; i++) {
        const u = i / R,
          p = cat(arm, u * (arm.length - 1)),
          w = u * u * (7 + wild * 26) * k,
          w2 = u * (4 + wild * 9) * k;
        pts.push([
          p[0] + Math.sin(t * 0.8 + ph - u * 5.5) * w + Math.sin(t * 0.43 + ph * 2 - u * 3) * w2,
          p[1] + Math.cos(t * 0.7 + ph * 1.3 - u * 6) * w + Math.cos(t * 0.37 + ph) * w2,
          p[2],
        ]);
      }
      let up = [0, 0, 1],
        l = 0;
      const r0 = (plan.r0?.[a] || 27) * k,
        B = [],
        M = [],
        Q = [],
        D = [0];
      for (let i = 0; i <= R; i++) {
        const T = unit(sub(pts[Math.min(R, i + 1)], pts[Math.max(0, i - 1)]));
        if (i) l += len(pts[i], pts[i - 1]);
        D[i] = l;
        let b = cross(T, up);
        if (Math.hypot(...b) < 0.05) b = cross(T, [0, 1, 0]);
        b = unit(b);
        const m = cross(b, T);
        up = unit([m[0] * 0.9, m[1] * 0.9, m[2] * 0.9 + 0.1]);
        const u = i / R,
          r = Math.max(1.6 * k, r0 * Math.pow(1 - u, 0.82) * (1 + 0.5 * Math.exp(-u * 16)) + 1.2 * k);
        B[i] = b;
        M[i] = m;
        Q[i] = r;
        for (let j = 0; j <= S; j++) {
          const an = (j / S) * TAU,
            c = Math.cos(an),
            d = Math.sin(an),
            nx = b[0] * c + m[0] * d,
            ny = b[1] * c + m[1] * d,
            nz = b[2] * c + m[2] * d;
          v.set(
            [
              pts[i][0] + nx * r,
              pts[i][1] + ny * r,
              pts[i][2] + nz * r,
              nx,
              ny,
              nz,
              l,
              an * r,
              6,
              0.98,
              0,
              0,
            ],
            o,
          );
          o += 12;
        }
      }
      // two rows of suckers on the inside of the bend
      const side = plan.side[a];
      let at = l * 0.1,
        i = 0;
      for (let c = 0; c < cups; c++) {
        const u = at / l;
        while (i < R - 1 && D[i + 1] < at) i++;
        const f = clamp((at - D[i]) / (D[i + 1] - D[i] || 1)),
          P = [0, 1, 2].map((z) => mix(pts[i][z], pts[i + 1][z], f)),
          r = mix(Q[i], Q[i + 1], f),
          T = unit(sub(pts[i + 1], pts[i]));
        for (let e = 0; e < 2; e++) {
          const an = side > 0 ? 0.55 - e * 0.62 : Math.PI - 0.55 + e * 0.62,
            c0 = Math.cos(an),
            s0 = Math.sin(an),
            n = [0, 1, 2].map((z) => B[i][z] * c0 + M[i][z] * s0),
            g = cross(n, T),
            cr = u < 0.97 ? r * 0.36 * (e ? 0.8 : 1) : 0,
            w = P.map((p, z) => p + n[z] * r * 0.95 + T[z] * (e ? r * 0.34 : 0));
          for (let y = 0; y < L; y++) {
            const [rr, hh, nn] = [
              [1, 0, 0.1],
              [0.96, 0.5, 0.6],
              [0.52, 0.46, 0.9],
              [0, 0.1, 0.4],
            ][y];
            for (let x = 0; x < C; x++) {
              const b = (x / (C - 1)) * TAU,
                X = Math.cos(b),
                Y = Math.sin(b),
                dir = [0, 1, 2].map((z) => T[z] * X + g[z] * Y),
                sg = y > 1 ? -1 : 1;
              cv[q] = w[0] + dir[0] * cr * rr + n[0] * cr * hh;
              cv[q + 1] = w[1] + dir[1] * cr * rr + n[1] * cr * hh;
              cv[q + 2] = w[2] + dir[2] * cr * rr + n[2] * cr * hh;
              const N = unit([0, 1, 2].map((z) => dir[z] * (1 - nn) * sg + n[z] * nn));
              cv[q + 3] = N[0];
              cv[q + 4] = N[1];
              cv[q + 5] = N[2];
              cv[q + 6] = y * cr * 0.6;
              cv[q + 7] = b * cr;
              cv[q + 8] = 0;
              cv[q + 9] = y === 3 ? 0.5 : 1.18;
              cv[q + 10] = cv[q + 11] = 0;
              q += 12;
            }
          }
        }
        at += Math.max(r * 0.84, l * 0.012);
        if (at > l * 0.97) at = l * 0.97;
      }
      this.tips[a] = pts[R];
    });
  }
  head({ at, k, lean }) {
    // mantle, brow and two eyes, in its own space, crown up
    const o = pile(),
      P = smoothPts(
        [
          [0, 2],
          [5, 30],
          [24, 62],
          [60, 88],
          [104, 94],
          [148, 80],
          [182, 60],
          [206, 53],
          [228, 58],
          [254, 54],
          [280, 36],
          [292, 8],
        ],
        5,
      ).map((p) => p.map((x) => x * k));
    const n = P.length - 1;
    skin(
      o,
      (u, v) => {
        const t = u * n,
          i = Math.min(n - 1, t | 0),
          f = t - i,
          h = mix(P[i][0], P[i + 1][0], f),
          r = mix(P[i][1], P[i + 1][1], f),
          a = v * TAU,
          sag = Math.sin(clamp(u * 1.5) * Math.PI) * 13 * k,
          x = Math.cos(a) * r * (1 + 0.05 * Math.cos(a * 3)) + Math.sin(u * 3) * 12 * k,
          z = Math.sin(a) * r * 0.8;
        return [x, 150 * k - h + (Math.sin(a) > 0 ? 0 : sag * 0.3), z];
      },
      n,
      40,
      { kind: 6, tone: 1, flip: true },
    );
    for (const s of [-1, 1]) {
      const c = [s * 41 * k, -68 * k, 40 * k];
      egg(o, c, [27 * k, 24 * k, 22 * k], { kind: 6, tone: 1.1 }, 16, 24);
    }
    return o;
  }
}
export const eye = (k) => {
  const o = pile();
  egg(o, [0, 0, 0], [15 * k, 13 * k, 9 * k], { kind: 4, tone: 1.3 }, 12, 20);
  egg(o, [0, 0, 6 * k], [11 * k, 4.4 * k, 5.4 * k], { kind: 5, tone: 1 }, 8, 18);
  return o;
};

// ---- a scarab in the ink that changes colour
export function scarab() {
  const o = pile(),
    K = { kind: 2, tone: 1 };
  const half = (s) =>
    skin(
      o,
      (u, v) => {
        const a = v * Math.PI,
          y = 26 - u * 74,
          w = 33 * Math.pow(Math.sin(clamp(0.16 + u * 0.84) * Math.PI * 0.93), 0.62);
        return [
          s * (1.2 + w * Math.sin(a * 0.5) * 1),
          y,
          4 + 19 * Math.sin(clamp(0.1 + u * 0.85) * Math.PI) ** 0.6 * Math.cos(a * 0.5),
        ];
      },
      26,
      12,
      { ...K, turned: true, flip: s < 0 },
    );
  half(1);
  half(-1);
  skin(
    o,
    (u, v) => {
      const a = v * Math.PI,
        w = mix(30, 21, u);
      return [Math.cos(a) * w, 28 + u * 20 - Math.cos(a) ** 2 * 5, 4 + Math.sin(a) * 15 * (1 - 0.25 * u)];
    },
    8,
    20,
    { ...K, flip: false },
  );
  egg(o, [0, 52, 4], [15, 10, 9], K, 10, 18);
  for (const s of [-1, 1]) {
    egg(o, [s * 12, 55, 7], 3.4, { kind: 5 }, 6, 10);
    for (const [y, dx, dy, ex, ey] of [
      [34, 40, 52, 47, 70],
      [6, 50, 12, 60, -4],
      [-12, 48, -34, 54, -58],
    ]) {
      rope(
        o,
        [
          [s * 22, y, 2],
          [s * dx * 0.85, mix(y, dy, 0.7), 7],
          [s * dx, dy, 3],
          [s * ex, ey, 0],
        ],
        (t) => mix(4.6, 1.5, t),
        14,
        8,
        { kind: 2, tone: 0.8 },
      );
    }
    rope(
      o,
      [
        [s * 8, 60, 4],
        [s * 18, 69, 5],
        [s * 25, 66, 5],
      ],
      (t) => 1.2 + 2 * smooth(0.6, 1, t),
      10,
      6,
      { kind: 2, tone: 0.8 },
    );
  }
  return o;
}

// ---- the studio: a bomb, a numbering machine whose wheels carry letters, and a penguin
export const bomb = (R) => {
  const o = pile();
  egg(o, [0, 0, 0], R, { tone: 0.36 }, 44, 64);
  return o;
};
export const bombTop = (R, end) => {
  const o = pile(),
    d = [0.55, 0.83, 0],
    at = (r) => d.map((x) => x * R * r);
  spin(
    o,
    [
      [0, 0],
      [0, 0.33],
      [0.03, 0.36],
      [0.26, 0.36],
      [0.3, 0.32],
      [0.3, 0.24],
      [0.24, 0.22],
      [0.24, 0],
    ].map((p) => p.map((x) => x * R)),
    at(0.93),
    d,
    { tone: 0.55 },
    30,
  );
  rope(o, [at(1.2), [R * 0.86, R * 1.4, 4], [R * 1.02, R * 1.55, 0], end], R * 0.062, 40, 10, {
    tone: 0.62,
    k: 0.9,
  });
  return o;
};
export const crack = (R) => {
  const o = pile(),
    z = [
      [0.7, 0.52],
      [0.44, 0.4],
      [0.6, 0.31],
      [0.36, 0.13],
      [0.5, 0.04],
      [0.24, -0.16],
    ].map(([u, v]) =>
      [Math.sin(u) * Math.cos(v), Math.sin(v), Math.cos(u) * Math.cos(v)].map((x) => x * R * 1.012),
    );
  for (let i = 1; i < z.length; i++)
    rope(
      o,
      [z[i - 1], z[i]],
      (t) => R * 0.036 * (1.15 - 0.75 * Math.abs((i - 1 + t) / (z.length - 1) - 0.4)),
      4,
      6,
      { kind: 4 },
    );
  return o;
};
export const star = (r) => {
  const o = pile();
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3 + Math.PI / 6,
      x = Math.cos(a) * r,
      y = Math.sin(a) * r;
    rope(
      o,
      [
        [-x, -y, 0],
        [x, y, 0],
      ],
      (t) => r * 0.235 * Math.min(1, Math.sqrt(Math.max(0, Math.min(t, 1 - t) * 9))),
      16,
      12,
      { kind: 8 },
    );
  }
  return o;
};
export const WORDS = { ring: 'CATER*', angle: (c) => ('CATER*'.indexOf(c) * TAU) / 6 };
const face = (o, i, w, h, z, a) => {
  const c = Math.cos(a),
    s = Math.sin(a),
    st = o.v.length / 12,
    gold = i < 3 ? 1 : 0;
  for (const [x, y] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    const Y = (y * h) / 2;
    o.v.push(
      (x * w) / 2,
      Y * c + z * s,
      z * c - Y * s,
      0,
      s,
      c,
      (x * w) / 2,
      Y,
      3,
      i * 2 + gold,
      x / 2 + 0.5,
      y / 2 + 0.5,
    );
  }
  o.i.push(st, st + 2, st + 1, st, st + 3, st + 2);
};
export const drum = (a) => {
  const o = pile(),
    z = a * 0.866;
  for (let i = 0; i < 6; i++) face(o, i, a * 0.99, a * 0.99, z, (i * TAU) / 6);
  for (const s of [-1, 1])
    skin(
      o,
      (u, v) => {
        const t = -v * TAU + TAU / 12;
        return [s * a * 0.5, Math.cos(t) * a * u * 0.999, Math.sin(t) * a * u * 0.999];
      },
      5,
      6,
      { tone: 0.8, flip: s < 0 },
    );
  return o;
};
export const tile = (a, i) => {
  const o = pile(),
    h = a / 2;
  face(o, i, a, a, h * 0.42, 0);
  const st = o.v.length;
  face(o, i, a, a, h * 0.42, Math.PI);
  box(o, [0, 0, 0], [a * 0.9, a * 0.9, a * 0.4], { kind: i < 3 ? 1 : 0, tone: 1.1 }, a * 0.12);
  return o;
};
export const frame5 = (a) => {
  const o = pile(),
    w = a * 5.12,
    K = { tone: 0.92 },
    y0 = -a * 1.16;
  for (const s of [-1, 1]) {
    box(o, [s * (w / 2 + a * 0.13), -a * 0.06, 0], [a * 0.24, a * 2.12, a * 1.5], K, a * 0.06);
    spin(
      o,
      [
        [0, 0],
        [0, a * 0.3],
        [a * 0.05, a * 0.33],
        [a * 0.12, a * 0.3],
        [a * 0.14, a * 0.12],
        [a * 0.24, a * 0.1],
        [a * 0.24, 0],
      ],
      [s * (w / 2 + a * 0.25), 0, a * 0.1],
      [s, 0, 0],
      { tone: 0.8 },
      26,
    );
  }
  box(o, [0, y0 + a * 0.02, a * 0.1], [w + a * 0.92, a * 0.22, a * 1.9], { tone: 0.85 }, a * 0.06);
  box(o, [0, a * 1.06, a * 0.2], [w + a * 0.62, a * 0.15, a * 0.9], { tone: 0.95 }, a * 0.05);
  for (const s of [-1, 1])
    box(o, [0, s * a * 0.6, a * 0.93], [w, a * 0.1, a * 0.08], { tone: 1.05 }, a * 0.03);
  box(o, [w / 2 + a * 1.02, y0 + a * 0.02, a * 0.1], [a * 1.42, a * 0.22, a * 1.5], { tone: 0.85 }, a * 0.06);
  return o;
};
export const pad = (a) => {
  const o = pile();
  spin(
    o,
    [
      [0, 0],
      [0, a * 0.46],
      [a * 0.05, a * 0.5],
      [a * 0.11, a * 0.5],
      [a * 0.15, a * 0.44],
      [a * 0.15, 0],
    ],
    [0, 0, 0],
    [0, 1, 0],
    { tone: 0.8 },
    30,
  );
  spin(
    o,
    [
      [0, a * 0.13],
      [a * 0.24, a * 0.13],
    ],
    [0, -a * 0.24, 0],
    [0, 1, 0],
    { tone: 0.7 },
    16,
  );
  return o;
};
export const fizz = (s) => {
  const o = pile(),
    B = { kind: 2, tone: 1.05 };
  spin(
    o,
    smoothPts(
      [
        [0, 0],
        [0.02, 0.3],
        [0.12, 0.43],
        [0.34, 0.47],
        [0.62, 0.4],
        [0.86, 0.345],
        [1.06, 0.335],
        [1.24, 0.27],
        [1.34, 0.13],
        [1.37, 0],
      ],
      4,
    ).map((p) => p.map((x) => x * s)),
    [0, 0, 0],
    [0, 1, 0],
    B,
    30,
  );
  egg(o, [0, s * 0.4, s * 0.19], [s * 0.33, s * 0.4, s * 0.32], { kind: 4 }, 16, 22);
  for (const q of [-1, 1]) {
    egg(o, [q * s * 0.13, s * 1.06, s * 0.27], [s * 0.085, s * 0.1, s * 0.07], { kind: 4 }, 8, 12);
    egg(o, [q * s * 0.115, s * 1.055, s * 0.325], s * 0.042, { kind: 5 }, 6, 10);
    egg(o, [q * s * 0.18, s * 0.01, s * 0.25], [s * 0.17, s * 0.06, s * 0.22], { kind: 1, tone: 1.1 }, 8, 14);
  }
  spin(
    o,
    [
      [0, s * 0.1],
      [s * 0.1, s * 0.07],
      [s * 0.2, 0],
    ],
    [0, s * 0.94, s * 0.3],
    [0, -0.18, 1],
    { kind: 1, tone: 1.1 },
    12,
  );
  return o;
};
export const wing = (s) => {
  const o = pile();
  egg(o, [0, -s * 0.27, 0], [s * 0.1, s * 0.32, s * 0.17], { kind: 2, tone: 1 }, 12, 16);
  return o;
};
export const puff = () => {
  const o = pile(),
    R = rng(5);
  for (let i = 0; i < 9; i++) {
    const a = R() * TAU,
      r = 0.55 * Math.sqrt(R());
    egg(
      o,
      [Math.cos(a) * r, Math.sin(a) * r, R() * 0.4 - 0.2],
      0.34 + R() * 0.3,
      { tone: 1.12, k: 60 },
      10,
      16,
    );
  }
  return o;
};

// ---- plants that open at night
export function leaf(o, b, ang, L, w, z = 0, opt = {}) {
  const c = Math.cos(ang),
    s = Math.sin(ang);
  return skin(
    o,
    (u, v) => {
      const a = v * TAU,
        q = Math.cos(a),
        W = w * Math.pow(Math.sin(Math.PI * Math.pow(clamp(u * 0.985 + 0.008), 0.62)), 0.85),
        x = q * W,
        y = u * L - Math.abs(q) * L * 0.1 * (1 - u),
        bend = Math.sin(u * 2.6) * L * 0.1;
      const X = x,
        Y = y;
      return [
        b[0] + X * s + Y * c,
        b[1] - X * c + Y * s,
        z + Math.sin(a) * 2.6 + Math.abs(q) * W * 0.34 - bend * 0.4,
      ];
    },
    26,
    24,
    { tone: 0.86, ...opt },
  );
}
export function bloom(o, c, R, tip = [0, 0], opt = {}) {
  return skin(
    o,
    (u, v) => {
      const a = v * TAU,
        k = u < 0.72 ? u / 0.72 : 1 - ((u - 0.72) / 0.28) * 0.8,
        r = R * (0.06 + 0.94 * Math.pow(k, 1.35)) * (1 + 0.13 * Math.cos(a * 5) * k * k),
        z =
          R * (0.6 * Math.pow(k, 0.55)) - (u > 0.72 ? 3 : 0) + R * 0.1 * k * k * Math.abs(Math.cos(a * 2.5));
      const x = Math.cos(a) * r,
        y = Math.sin(a) * r;
      return [c[0] + x + tip[0] * z * 0.5, c[1] + y * 0.92 + tip[1] * z * 0.5, c[2] + z];
    },
    34,
    40,
    { tone: 0.74, turned: true, ...opt },
  );
}
export function vine(W, H, small) {
  const o = pile(),
    w = W / 2 - (small ? 34 : 56),
    h = H / 2 - (small ? 36 : 56),
    P = small
      ? [
          [-w, -h * 0.02, 0],
          [-w + 8, h * 0.25, 4],
          [-w - 4, h * 0.6, 0],
          [-w + 26, h * 0.92, 6],
          [-w * 0.4, h * 0.985, 0],
          [w * 0.2, h * 0.93, 5],
          [w * 0.72, h * 0.985, 0],
          [w * 0.97, h * 0.82, 4],
          [w * 0.99, h * 0.5, 0],
        ]
      : [
          [-w * 0.2, -h, 0],
          [-w * 0.5, -h * 0.9, 6],
          [-w * 0.82, -h * 0.97, 0],
          [-w * 0.955, -h * 0.62, 8],
          [-w * 0.9, -h * 0.18, 0],
          [-w * 0.985, h * 0.2, 7],
          [-w * 0.91, h * 0.62, 0],
          [-w * 0.8, h * 0.93, 8],
          [-w * 0.45, h * 0.9, 0],
          [-w * 0.12, h * 0.985, 6],
          [w * 0.16, h * 0.93, 0],
        ],
    R = rng(9),
    k = small ? 0.62 : H / 760;
  rope(o, P, (t) => (6 - 3.4 * t) * k, 150, 10, { tone: 0.9, k: 1.4 });
  const n = P.length - 1,
    L = small ? 15 : 24;
  for (let i = 0; i < L; i++) {
    const u = ((i + 0.4) / L) * n,
      p = cat(P, u),
      q = cat(P, Math.min(n, u + 0.05)),
      a = Math.atan2(q[1] - p[1], q[0] - p[0]),
      s = i % 2 ? 1 : -1,
      l = (62 + R() * 40) * k,
      ang = a + s * (0.75 + R() * 0.5),
      m = [p[0] + Math.cos(ang) * 15 * k, p[1] + Math.sin(ang) * 15 * k, 4];
    rope(o, [p, m], 2 * k, 5, 6, { tone: 0.8 });
    leaf(o, m, ang, l, l * 0.4, 6 + (i % 3) * 5);
  }
  for (const [u, r, tx, ty] of small
    ? [
        [1.6, 34, 0.5, 0.1],
        [4.1, 40, 0.1, -0.5],
        [6.9, 30, -0.4, -0.3],
      ]
    : [
        [1.5, 46, 0.1, 0.5],
        [3.6, 62, 0.6, 0.15],
        [6.3, 54, 0.55, -0.1],
        [8.2, 64, 0.1, -0.55],
        [9.7, 44, 0, -0.5],
      ]) {
    const p = cat(P, u),
      c = [p[0] + tx * r * 0.8 * k, p[1] + ty * r * 0.8 * k, 26];
    rope(o, [p, c], 3 * k, 8, 8, { tone: 0.85 });
    bloom(o, c, r * k, [tx, ty]);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      egg(
        o,
        [
          c[0] + tx * r * 0.45 * k + Math.cos(a) * 4.5 * k,
          c[1] + ty * r * 0.45 * k + Math.sin(a) * 4.5 * k,
          c[2] + r * k * 0.72,
        ],
        2.6 * k,
        { kind: 1 },
        6,
        8,
      );
    }
  }
  return o;
}

// ---- things that glow. Ropes that are bent again for every picture
export class Ropes {
  constructor(n, rings, seg, tones) {
    Object.assign(this, { n, rings, seg, tones });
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
          v[o + 8] = 7;
          v[o + 9] = this.tones[a];
          o += 12;
        }
      }
    }
    return v;
  }
}
export const bell = (tone) => {
  const o = pile();
  skin(
    o,
    (u, v) => {
      const a = v * TAU,
        k = u < 0.72 ? u / 0.72 : 1 - ((u - 0.72) / 0.28) * 0.45,
        r = Math.sin(Math.min(1, k) * Math.PI * 0.5) ** 0.8 * (1 + 0.05 * Math.cos(a * 8) * k * k * k),
        y = Math.cos(k * Math.PI * 0.5) * 1.05 - (u > 0.72 ? -0.05 : 0) - 0.22 * k * k * k;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    },
    30,
    48,
    { kind: 7, tone, flip: true, k: 1 },
  );
  return o;
};
export const fish = (tone) => {
  const o = pile();
  egg(o, [0, 0, 0], [1, 0.4, 0.22], { kind: 7, tone }, 14, 16);
  const t = tone === 3 ? 1 : 3;
  skin(
    o,
    (u, v) => {
      const a = v * TAU,
        x = -0.86 - u * 0.62,
        w = 0.06 + 0.46 * u * u + 0.03;
      return [x + 0.16 * Math.abs(Math.cos(a)) * -1 * u, Math.cos(a) * w, Math.sin(a) * 0.03];
    },
    8,
    12,
    { kind: 7, tone: t },
  );
  skin(
    o,
    (u, v) => {
      const a = v * TAU;
      return [0.25 - u * 0.62 + Math.cos(a) * 0.22 * (1 - u), 0.32 + u * 0.34, Math.sin(a) * 0.02];
    },
    6,
    10,
    { kind: 7, tone: t },
  );
  egg(o, [0.66, 0.08, 0.15], 0.07, { kind: 7, tone: 2 }, 6, 8);
  return o;
};

// ---- a snail: one tube wound on itself, and what lives in it
export const shell = (r) => {
  const o = pile(),
    turns = 3.35,
    g = 0.3;
  skin(
    o,
    (u, v) => {
      const p = u * turns * TAU,
        R = r * Math.exp(((p - turns * TAU) * g) / 2.2),
        a = v * TAU,
        tube = R * 0.44,
        x = Math.cos(a) * tube,
        z = Math.sin(a) * tube * 1.15,
        d = R * 0.62 + x,
        q = -p + turns * TAU - 0.95;
      return [Math.cos(q) * d, Math.sin(q) * d, z + (r - R) * 0.42];
    },
    230,
    22,
    { tone: 1.02, k: 1, flip: true },
  );
  return o;
};
export class Snail extends Ropes {
  constructor(k) {
    super(3, 34, 14, [0, 0, 0]);
    this.k = k;
    for (let i = 0; i < this.v.length; i += 12) this.v[i + 9] = 1;
  }
  crawl(t) {
    const k = this.k;
    this.step(
      (a, u) =>
        a === 0
          ? [
              (-104 + u * 226) * k,
              (6 + 9 * Math.sin(u * 7 - t * 3) * (1 - u) * 0.5 + 58 * smooth(0.66, 1, u)) * k,
              0,
            ]
          : [
              (120 + (a - 1) * 9 + u * (22 + a * 9)) * k,
              (62 + u * (34 - a * 4) + 3 * Math.sin(t * 1.7 + a)) * k,
              (a - 1.5) * 14 * k,
            ],
      (a, u) =>
        a === 0
          ? k * (2 + 21 * Math.pow(Math.sin(Math.PI * clamp(u * 0.93 + 0.02)), 0.75))
          : k * (2.7 + 3.4 * smooth(0.86, 1, u) * (u > 0.985 ? 0.5 : 1)),
    );
    for (let i = 8; i < this.v.length; i += 12) {
      this.v[i] = 0;
      this.v[i + 1] = 0.96;
    }
    return this.v;
  }
}

// ---- a star-wheel press, the kind that prints from cut copper
export function press() {
  const o = pile(),
    Z = [0, 0, 1],
    bar = (x0, y0, x1, y1, z, r) =>
      rope(
        o,
        [
          [x0, y0, z],
          [x1, y1, z],
        ],
        r,
        8,
        12,
        { tone: 0.9 },
      );
  for (const z of [-84, 84]) {
    for (const s of [-1, 1]) {
      box(o, [s * 84, -18, z], [30, 250, 22], { tone: 0.96 }, 5);
      box(o, [s * 104, -156, z], [74, 26, 30], { tone: 0.85 }, 5);
    }
    box(o, [0, 112, z], [214, 30, 26], { tone: 1 }, 6);
    box(o, [0, -138, z], [210, 22, 18], { tone: 0.9 }, 4);
    spin(
      o,
      [
        [0, 0],
        [0, 15],
        [22, 15],
        [22, 26],
        [30, 28],
        [38, 26],
        [38, 9],
        [66, 9],
        [66, 0],
      ],
      [0, 126, z],
      [0, 1, 0],
      { tone: 0.85 },
      22,
    );
    for (const a of [0, 1, 2, 3]) {
      const c = Math.cos((a * TAU) / 4 + 0.4) * 34,
        s = Math.sin((a * TAU) / 4 + 0.4) * 34;
      rope(
        o,
        [
          [0, 158, z],
          [c, 158, z + s],
        ],
        4,
        5,
        8,
        { tone: 0.9 },
      );
      egg(o, [c, 158, z + s], 7, { tone: 0.9 }, 8, 10);
    }
  }
  bar(-84, -40, 84, -40, -92, 8);
  return o;
}
export const roller = (r) => {
  const o = pile();
  spin(
    o,
    [
      [0, 0],
      [0, r * 0.4],
      [2, r * 0.42],
      [2, r * 0.9],
      [6, r],
      [142, r],
      [146, r * 0.9],
      [146, r * 0.42],
      [148, r * 0.4],
      [148, 0],
    ],
    [0, 0, -74],
    [0, 0, 1],
    { tone: 0.95, fine: 3 },
    44,
  );
  spin(
    o,
    [
      [0, 0],
      [0, 11],
      [30, 11],
      [30, 0],
    ],
    [0, 0, 72],
    [0, 0, 1],
    { tone: 0.8 },
    18,
  );
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    egg(o, [Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68, 74], r * 0.09, { tone: 0.6 }, 6, 10);
  }
  return o;
};
export const wheel = () => {
  const o = pile();
  spin(
    o,
    [
      [0, 0],
      [0, 24],
      [6, 28],
      [20, 28],
      [26, 20],
      [34, 18],
      [34, 0],
    ],
    [0, 0, 0],
    [0, 0, 1],
    { tone: 0.85 },
    26,
  );
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU,
      c = Math.cos(a),
      s = Math.sin(a);
    rope(
      o,
      [
        [c * 18, s * 18, 14],
        [c * 70, s * 70, 16],
        [c * 142, s * 142, 14],
      ],
      (t) => (t < 0.72 ? 6.4 : 6.4 + 6.6 * Math.sin(((t - 0.72) / 0.28) * Math.PI) ** 0.7 + 0.2),
      34,
      12,
      { tone: 1 },
    );
    egg(o, [c * 146, s * 146, 14], 7.5, { kind: 1, tone: 1 }, 8, 12);
  }
  return o;
};
export const bed = () => {
  const o = pile();
  box(o, [0, 0, 0], [470, 13, 124], { tone: 1.05 }, 4);
  box(o, [0, 10, 0], [250, 7, 104], { kind: 1, tone: 1 }, 3);
  return o;
};
export const sheetOut = () => {
  const o = pile();
  skin(
    o,
    (u, v) => {
      const x = -20 - u * 175,
        y = 4 + 70 * u * u + 6 * Math.sin(u * 6);
      const a = v * 2;
      return [x + (a > 1 ? 1 : 0) * 0.4, y + (a > 1 ? 1.6 : 0), a < 1 ? 48 - a * 96 : -48 + (a - 1) * 96];
    },
    26,
    8,
    { kind: 0, tone: 1.2 },
  );
  return o;
};

/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The workshop: plates with polished edges, turned pieces, gears with the right number of teeth. Millimetres; +z is the side with the dial.
import * as T from './kit/three.min.js';
import { TAU, clamp, mix } from './kit/shape.js';
import { geo } from './kit/geo.js';

const area = (L) => {
  let s = 0;
  for (let i = 0; i < L.length; i++) {
    const a = L[i],
      b = L[(i + 1) % L.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s / 2;
};
export const round = (r, n = 48, x = 0, y = 0) =>
  Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * TAU) * r, y + Math.sin((i / n) * TAU) * r]);
// an outline fit for its edge: no needless points, and no edge so short that taking the corner off would turn it inside out
function tidy(L, b) {
  const tol = Math.min(0.012, b * 0.08 + 0.002);
  L = L.filter((p, k) => {
    const q = L[(k + 1) % L.length];
    return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-4;
  });
  if (L.length > 24) {
    const keep = new Uint8Array(L.length),
      go = (a, z) => {
        if (z - a < 2) return;
        const [ax, ay] = L[a],
          [bx, by] = L[z % L.length],
          dx = bx - ax,
          dy = by - ay,
          l = Math.hypot(dx, dy) || 1;
        let m = tol,
          w = -1;
        for (let i = a + 1; i < z; i++) {
          const d = Math.abs((L[i][0] - ax) * dy - (L[i][1] - ay) * dx) / l;
          if (d > m) {
            m = d;
            w = i;
          }
        }
        if (w > 0) {
          keep[w] = 1;
          go(a, w);
          go(w, z);
        }
      };
    const h = L.length >> 1;
    keep[0] = keep[h] = 1;
    go(0, h);
    go(h, L.length);
    L = L.filter((_, i) => keep[i]);
  }
  if (b > 0)
    for (let pass = 0; pass < 400 && L.length > 4; pass++) {
      const n = L.length;
      let worst = -1e-4,
        at = -1;
      const dir = (i) => {
          const p = L[(i + n) % n],
            q = L[(i + 1 + n) % n];
          return Math.atan2(q[1] - p[1], q[0] - p[0]);
        },
        tan = (i) => {
          let t = dir(i) - dir(i - 1);
          t = Math.atan2(Math.sin(t), Math.cos(t));
          return Math.tan(clamp(t, -2.4, 2.4) / 2);
        };
      for (let i = 0; i < n; i++) {
        const p = L[i],
          q = L[(i + 1) % n],
          l = Math.hypot(q[0] - p[0], q[1] - p[1]),
          k = l - b * (tan(i) + tan(i + 1));
        if (k < worst) {
          worst = k;
          at = i;
        }
      }
      if (at < 0) break;
      const o = L[(at + n - 1) % n],
        p = L[at],
        q = L[(at + 1) % n],
        r = L[(at + 2) % n],
        ux = p[0] - o[0],
        uy = p[1] - o[1],
        vx = r[0] - q[0],
        vy = r[1] - q[1],
        d = ux * vy - uy * vx,
        mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      let x = mid;
      if (Math.abs(d) > 1e-9) {
        const t = ((q[0] - o[0]) * vy - (q[1] - o[1]) * vx) / d,
          z = [o[0] + ux * t, o[1] + uy * t];
        if (Math.hypot(z[0] - mid[0], z[1] - mid[1]) < b * 1.6) x = z;
      }
      L = L.map((e, i) => (i === at ? x : e)).filter((_, i) => i !== (at + 1) % n);
    }
  return L;
}
// a flat piece cut from sheet: outline, holes, and an edge taken off at 45 degrees that shines on its own
export function plate(outline, holes = [], z0 = 0, z1 = 1, b = 0.08, crease = 0.62) {
  const P = [],
    N = [],
    U = [],
    I = [],
    loops = [outline, ...holes].map((L, i) => tidy(area(L) > 0 === (i === 0) ? L : [...L].reverse(), b)),
    insets = [],
    push = (x, y, z, nx, ny, nz) => {
      P.push(x, y, z);
      N.push(nx, ny, nz);
      U.push(x / 40 + 0.5, y / 40 + 0.5);
      return P.length / 3 - 1;
    };
  for (const L of loops) {
    const n = L.length,
      e = L.map((p, i) => {
        const q = L[(i + 1) % n],
          dx = q[0] - p[0],
          dy = q[1] - p[1],
          l = Math.hypot(dx, dy) || 1;
        return [dy / l, -dx / l];
      }),
      C = L.map((p, i) => {
        const a = e[(i + n - 1) % n],
          c = e[i],
          dot = a[0] * c[0] + a[1] * c[1],
          mx = a[0] + c[0],
          my = a[1] + c[1],
          l = Math.hypot(mx, my) || 1,
          k = Math.min(2, 1 / Math.max(0.3, l / 2));
        return {
          split: dot < Math.cos(crease),
          a,
          c,
          m: [mx / l, my / l],
          q: [p[0] - (mx / l) * k * b, p[1] - (my / l) * k * b],
        };
      });
    insets.push(C.map((c) => c.q));
    const s = Math.SQRT1_2,
      rows =
        b > 0
          ? [
              [1, z0, 0, -1],
              [0, z0 + b, 0, -1],
              [0, z0 + b, 1, 0],
              [0, z1 - b, 1, 0],
              [0, z1 - b, 0, 1],
              [1, z1, 0, 1],
            ]
          : [
              [0, z0, 1, 0],
              [0, z1, 1, 0],
            ];
    for (let r = 0; r < rows.length; r += 2) {
      const at = [r, r + 1].map((k) => {
        const [inn, z, wall, up] = rows[k];
        return C.map((c, i) => {
          const p = inn ? c.q : L[i],
            f = (u) => push(p[0], p[1], z, wall ? u[0] : u[0] * s, wall ? u[1] : u[1] * s, wall ? 0 : up * s);
          if (c.split) return [f(c.a), f(c.c)];
          const v = f(c.m);
          return [v, v];
        });
      });
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n,
          a = at[0][i][1],
          q = at[0][j][0],
          c = at[1][j][0],
          d = at[1][i][1];
        I.push(a, q, c, a, c, d);
      }
    }
  }
  const V2 = (L) => L.map((p) => new T.Vector2(p[0], p[1])),
    cap = b > 0 ? insets : loops,
    F = T.ShapeUtils.triangulateShape(V2(cap[0]), cap.slice(1).map(V2)),
    all = cap.flat();
  for (const up of [1, -1]) {
    const o = P.length / 3;
    for (const p of all) push(p[0], p[1], up > 0 ? z1 : z0, 0, 0, up);
    for (const t of F) up > 0 ? I.push(o + t[0], o + t[1], o + t[2]) : I.push(o + t[0], o + t[2], o + t[1]);
  }
  return geo(P, N, I, U);
}
// turned on a lathe: a list of [radius, z], outside surface with z going up
export function spin(pr, n = 72, crease = 0.5) {
  const P = [],
    N = [],
    U = [],
    I = [],
    S = [];
  for (let i = 1; i < pr.length; i++) {
    const dr = pr[i][0] - pr[i - 1][0],
      dz = pr[i][1] - pr[i - 1][1],
      l = Math.hypot(dr, dz) || 1;
    S.push([dz / l, -dr / l]);
  }
  const av = (a, b) => {
    if (!a || !b || a[0] * b[0] + a[1] * b[1] < Math.cos(crease)) return null;
    const x = a[0] + b[0],
      y = a[1] + b[1],
      l = Math.hypot(x, y) || 1;
    return [x / l, y / l];
  };
  for (let s = 0; s < S.length; s++) {
    const na = av(S[s - 1], S[s]) || S[s],
      nb = av(S[s], S[s + 1]) || S[s],
      o = P.length / 3;
    for (let i = 0; i <= n; i++) {
      const c = Math.cos((i / n) * TAU),
        q = Math.sin((i / n) * TAU);
      for (const [p, m] of [
        [pr[s], na],
        [pr[s + 1], nb],
      ]) {
        P.push(c * p[0], q * p[0], p[1]);
        N.push(c * m[0], q * m[0], m[1]);
        U.push((c * p[0]) / 40 + 0.5, (q * p[0]) / 40 + 0.5);
      }
    }
    for (let i = 0; i < n; i++) {
      const a = o + i * 2;
      I.push(a, a + 2, a + 3, a, a + 3, a + 1);
    }
  }
  return geo(P, N, I, U);
}
// the outline of anything you can describe by distance (negative inside): outer loops and holes, ready for plate()
export function trace(f, x0, y0, x1, y1, cell) {
  const nx = Math.ceil((x1 - x0) / cell) + 1,
    ny = Math.ceil((y1 - y0) / cell) + 1,
    g = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) g[j * nx + i] = f(x0 + i * cell, y0 + j * cell) || 1e-6;
  const next = new Map(),
    pt = new Map();
  const H = (i, j) => {
      const k = 'h' + i + ',' + j;
      if (!pt.has(k)) {
        const a = g[j * nx + i],
          b = g[j * nx + i + 1];
        pt.set(k, [x0 + (i + a / (a - b)) * cell, y0 + j * cell]);
      }
      return k;
    },
    W = (i, j) => {
      const k = 'v' + i + ',' + j;
      if (!pt.has(k)) {
        const a = g[j * nx + i],
          b = g[(j + 1) * nx + i];
        pt.set(k, [x0 + i * cell, y0 + (j + a / (a - b)) * cell]);
      }
      return k;
    },
    link = (a, b) => next.set(a, b);
  for (let j = 0; j < ny - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const a = g[j * nx + i] < 0,
        b = g[j * nx + i + 1] < 0,
        c = g[(j + 1) * nx + i + 1] < 0,
        d = g[(j + 1) * nx + i] < 0,
        m = a | (b << 1) | (c << 2) | (d << 3);
      if (m === 0 || m === 15) continue;
      const B = () => H(i, j),
        T_ = () => H(i, j + 1),
        L = () => W(i, j),
        R = () => W(i + 1, j);
      if (m === 1) link(B(), L());
      else if (m === 2) link(R(), B());
      else if (m === 3) link(R(), L());
      else if (m === 4) link(T_(), R());
      else if (m === 5) {
        link(B(), L());
        link(T_(), R());
      } else if (m === 6) link(T_(), B());
      else if (m === 7) link(T_(), L());
      else if (m === 8) link(L(), T_());
      else if (m === 9) link(B(), T_());
      else if (m === 10) {
        link(R(), B());
        link(L(), T_());
      } else if (m === 11) link(R(), T_());
      else if (m === 12) link(L(), R());
      else if (m === 13) link(B(), R());
      else link(L(), B());
    }
  const loops = [];
  while (next.size) {
    const s = next.keys().next().value;
    let k = s;
    const L = [];
    while (next.has(k)) {
      const q = next.get(k);
      next.delete(k);
      const p = pt.get(k),
        z = L[L.length - 1];
      if (!z || Math.hypot(p[0] - z[0], p[1] - z[1]) > cell * 0.45) L.push(p);
      k = q;
    }
    if (L.length > 5) loops.push(L);
  }
  loops.forEach((L) => {
    L.area = area(L);
  });
  return {
    outer: loops.filter((L) => L.area > 0).sort((a, b) => b.area - a.area),
    holes: loops.filter((L) => L.area < 0),
  };
}
/* flat distances */
export const disc = (x, y, cx, cy, r) => Math.hypot(x - cx, y - cy) - r,
  rod = (x, y, ax, ay, bx, by, r, r2 = r) => {
    const dx = bx - ax,
      dy = by - ay,
      t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1));
    return Math.hypot(x - ax - dx * t, y - ay - dy * t) - mix(r, r2, t);
  };

/* gears. m is the module: pitch radius is m * teeth / 2, so two that share m run together */
export function teeth(n, m, deep = 1.15) {
  const r = (m * n) / 2,
    p = TAU / n,
    L = [];
  for (let i = 0; i < n; i++)
    for (const [R, a] of [
      [r - deep * m, -0.31],
      [r - 0.2 * m, -0.25],
      [r + 0.55 * m, -0.17],
      [r + 0.95 * m, -0.045],
      [r + 0.95 * m, 0.045],
      [r + 0.55 * m, 0.17],
      [r - 0.2 * m, 0.25],
      [r - deep * m, 0.31],
    ]) {
      const t = (i + a) * p;
      L.push([Math.cos(t) * R, Math.sin(t) * R]);
    }
  return L;
}
function arms(n, r0, r1, w, off = 0) {
  return Array.from({ length: n }, (_, k) => {
    const a = off + (k / n) * TAU,
      b = off + ((k + 1) / n) * TAU,
      L = [],
      o0 = Math.asin(w / 2 / r1),
      i0 = Math.asin(w / 2 / r0);
    for (let i = 0; i <= 16; i++) {
      const t = mix(a + o0, b - o0, i / 16);
      L.push([Math.cos(t) * r1, Math.sin(t) * r1]);
    }
    for (let i = 0; i <= 8; i++) {
      const t = mix(b - i0, a + i0, i / 8);
      L.push([Math.cos(t) * r0, Math.sin(t) * r0]);
    }
    return L;
  });
}
export const wheel = (
  n,
  m,
  z0,
  z1,
  { spokes = 5, hub = 0.9, rim = 0.7, w = 0.42, hole = 0.3, b = 0.035 } = {},
) =>
  plate(
    teeth(n, m),
    [
      ...(spokes ? arms(spokes, hub, (m * n) / 2 - m * 1.2 - rim, w) : []),
      ...(hole ? [round(hole, 24)] : []),
    ],
    z0,
    z1,
    b,
  );
export const pinion = (n, m, z0, z1, b = 0.05) => plate(teeth(n, m, 1.3), [], z0, z1, b);
// a flat spring, wound: ribbon of thickness t and height h, r0 to r1 in "turns"
export function coil(r0, r1, turns, t, h, per = 44, end = 0) {
  const P = [],
    N = [],
    I = [],
    n = Math.round(turns * per);
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      a = u * turns * TAU,
      r = mix(r0, r1, u) + (end ? (Math.max(0, u - 0.97) / 0.03) * end : 0),
      c = Math.cos(a),
      s = Math.sin(a),
      o = P.length / 3;
    const V = (R, z, nx, nz) => {
      P.push(c * R, s * R, z);
      N.push(c * nx, s * nx, nz);
    };
    V(r + t / 2, -h / 2, 1, 0);
    V(r + t / 2, h / 2, 1, 0);
    V(r + t / 2, h / 2, 0, 1);
    V(r - t / 2, h / 2, 0, 1);
    V(r - t / 2, h / 2, -1, 0);
    V(r - t / 2, -h / 2, -1, 0);
    V(r - t / 2, -h / 2, 0, -1);
    V(r + t / 2, -h / 2, 0, -1);
    if (i < n)
      for (let k = 0; k < 8; k += 2) {
        const a0 = o + k,
          b0 = o + k + 1;
        I.push(a0, a0 + 8, b0 + 8, a0, b0 + 8, b0);
      }
  }
  return geo(P, N, I);
}
export function screw(r = 0.75, h = 0.45, shank = 0.42, len = 1.5) {
  const w = r * 0.15,
    seg = (s) => {
      const L = [],
        a0 = Math.asin(w / r);
      for (let i = 0; i <= 18; i++) {
        const t = mix(a0, Math.PI - a0, i / 18);
        L.push([Math.cos(t) * r, s * Math.sin(t) * r]);
      }
      return L;
    };
  const k = Math.min(0.09, r * 0.14);
  return [
    plate(seg(1), [], h * 0.45, h, k),
    plate(seg(-1), [], h * 0.45, h, k),
    spin(
      [
        [0, 0],
        [r, 0],
        [r, h * 0.45],
        [0, h * 0.45],
      ],
      36,
    ),
    spin(
      [
        [0, -len],
        [shank * 0.7, -len],
        [shank, -len + shank * 0.4],
        ...Array.from({ length: Math.round(len / 0.16) }, (_, i) => [
          shank * (i % 2 ? 1 : 0.84),
          -len + shank * 0.4 + i * 0.13,
        ]).filter((p) => p[1] < -0.12),
        [shank * 0.8, 0],
      ],
      18,
    ),
  ];
}

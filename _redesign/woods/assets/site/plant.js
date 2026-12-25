// Where everything stands. The wood is the same every time; only what the eye can see from where it sits is planted closely.
import { mix, smooth, rng, noise, TAU } from './kit/shape.js';
import { write, ink, GLYPH } from './kit/strokes.js';
import { SOLID } from './stuff.js';
import { frame, norm, cross } from './see.js';
{
  const G = GLYPH.G[1][0];
  GLYPH.G = [
    0.87,
    [
      G.slice(0, -2),
      [
        [0.87, 0],
        [0.87, 0.46],
        [0.53, 0.46],
      ],
    ],
  ];
}
export const EYE = [0, 0.98, 0],
  RAD = Math.PI / 180;
const at = (yaw, r) => [Math.sin(yaw * RAD) * r, -Math.cos(yaw * RAD) * r];
// the trees: yaw seen from the eye, distance, radius, kind
export const TREES = [
  [-54, 2.55, 0.47, 'oak'],
  [-36, 5.8, 0.22, 'beech'],
  [34, 6.0, 0.27, 'beech'],
  [11, 9.6, 0.24, 'beech'],
  [-8, 12.5, 0.22, 'beech'],
  [-24, 10.2, 0.22, 'oak'],
  [41, 9.8, 0.3, 'oak'],
  [-103, 5.2, 0.24, 'beech'],
  [-133, 4.6, 0.2, 'beech'],
  [-160, 6.4, 0.3, 'oak'],
  [-196, 5.0, 0.26, 'beech'],
  [-232, 6.6, 0.28, 'oak'],
  [-268, 5.4, 0.22, 'beech'],
  [68, 5.8, 0.24, 'beech'],
  [-75, 8.2, 0.22, 'beech'],
  [-118, 9, 0.26, 'oak'],
  [-146, 9.4, 0.2, 'beech'],
  [-178, 10, 0.26, 'beech'],
  [-214, 10.5, 0.22, 'beech'],
  [-250, 10.2, 0.26, 'oak'],
];
{
  const r = rng(31);
  for (let i = 0; i < 90; i++) {
    const yaw = ((i * 137.5) % 360) - 180,
      d = 11 + r() * 16;
    if (
      TREES.some(
        (t) => Math.hypot(at(t[0], t[1])[0] - at(yaw, d)[0], at(t[0], t[1])[1] - at(yaw, d)[1]) < 1.5,
      )
    )
      continue;
    TREES.push([yaw, d, 0.12 + r() * 0.2, r() < 0.35 ? 'oak' : 'beech']);
  }
}
export const TR = TREES.map(([yaw, d, r, kind], i) => {
  const [x, z] = at(yaw, d);
  return { x, z, r, kind, i, yaw, d };
});
// the hollow: a bowl that rises round the place where you sit, with a stream on one side
let pool = 0;
export const stream = (x, z) => {
  if (x < 0.4) return 9;
  const p = pool * Math.exp(-(((z - 0.35) / 0.85) ** 2));
  return Math.max(
    0,
    Math.abs(
      x -
        2.35 -
        0.15 * Math.sin(z * 1.3 + 1) -
        1.1 * Math.max(0, -0.1 - z) ** 1.25 -
        0.5 * Math.max(0, z - 2.6) ** 1.3 -
        0.55 * p,
    ) -
      0.95 * p,
  );
};
export const WATER = -0.1;
export function high(x, z) {
  const r = Math.hypot(x, z);
  let h =
    0.2 * Math.max(0, r - 1.1) * smooth(9, 5, r) +
    (r > 5 ? 0.78 * smooth(4, 9, r) : 0) * 1.0 +
    (z < -0.8 && Math.abs(x) < -z * 1.1 ? 0.4 : 1) *
      (0.1 * noise(x * 0.42, 3.1, z * 0.42) + 0.035 * noise(x * 1.5, 7.7, z * 1.5)) +
    0.012 * noise(x * 4.3, 1.2, z * 4.3);
  for (const t of TR) {
    const q = (x - t.x) ** 2 + (z - t.z) ** 2,
      R = t.r * 2.2;
    if (q < R * R * 5) h += ((0.16 * t.r) / 0.3) * Math.exp(-q / (R * R));
  }
  const s = stream(x, z);
  if (s < 1.9) {
    const near = x < 2.35 ? smooth(1.9, 0.9, s) : 0;
    h = mix(-0.25, h * (1 - 0.8 * near) - 0.05 * near, smooth(0.34, x < 2.35 ? 1.0 : 1.5, s));
  }
  return h;
}
const quat = (n, yaw) => {
  const a = [n[2], 0, -n[0]],
    c = n[1],
    s = Math.sqrt(Math.max(0, (1 + c) / 2)) || 1e-4,
    q = [a[0] / (2 * s), 0, a[2] / (2 * s), s],
    y = [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)];
  return [
    q[3] * y[0] + q[0] * y[3] + q[1] * y[2] - q[2] * y[1],
    q[3] * y[1] - q[0] * y[2] + q[1] * y[3] + q[2] * y[0],
    q[3] * y[2] + q[0] * y[1] - q[1] * y[0] + q[2] * y[3],
    q[3] * y[3] - q[0] * y[0] - q[1] * y[1] - q[2] * y[2],
  ];
};
const slope = (x, z, e = 0.03) =>
  norm([high(x - e, z) - high(x + e, z), 2 * e, high(x, z - e) - high(x, z + e)]);
// a rotation that puts a frond's own up along n and lays it out along f
const basis = (n, f) => {
  const x = norm(f),
    z = norm(cross(x, n)),
    y = cross(z, x),
    m = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]],
    t = m[0] + m[4] + m[8];
  let q;
  if (t > 0) {
    const s = Math.sqrt(t + 1) * 2;
    q = [(m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s, s / 4];
  } else if (m[0] > m[4] && m[0] > m[8]) {
    const s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2;
    q = [s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[7] - m[5]) / s];
  } else if (m[4] > m[8]) {
    const s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2;
    q = [(m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s, (m[2] - m[6]) / s];
  } else {
    const s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2;
    q = [(m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4, (m[3] - m[1]) / s];
  }
  return q;
};
const frond = (s, el, b) => {
  const e = el - b * s;
  return {
    p: [(Math.sin(el) - Math.sin(e)) / b, (Math.cos(e) - Math.cos(el)) / b, 0],
    t: [Math.cos(e), Math.sin(e), 0],
    n: [-Math.sin(e), Math.cos(e), 0],
  };
};
const h11 = (p) => {
  const f = (x) => x - Math.floor(x);
  p = f(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return f(p);
};
// seeds of leaves by colour: red, orange, dark, pale, yellow
const HUES = [[], [], [], [], []];
for (let i = 1; i < 900; i++) {
  const s = i * 0.1077,
    c = h11(s * 3.1 + 0.7);
  HUES[
    c < 0.29
      ? 0
      : c < 0.31
        ? 9
        : c < 0.54
          ? 1
          : c < 0.56
            ? 9
            : c < 0.73
              ? 2
              : c < 0.75
                ? 9
                : c < 0.89
                  ? 3
                  : c < 0.91
                    ? 9
                    : 4
  ]?.push(s);
}
const tilt = (n, r, k) => norm([n[0] + (r() - 0.5) * k, n[1], n[2] + (r() - 0.5) * k]);

/* shapes */
const gridOf = (nu, nv, f, parts = 1) => {
  const A = Array.from({ length: parts }, () => []),
    I = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) f(i / nu, j / nv).forEach((v, k) => A[k].push(...v));
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i,
        b = a + 1,
        c = a + nu + 1,
        d = c + 1;
      I.push(a, b, c, b, d, c);
    }
  return [
    A.map((a) => new Float32Array(a)),
    I.length > 65000 || A[0].length / 4 > 65000 ? new Uint32Array(I) : new Uint16Array(I),
  ];
};
export function shapes(L) {
  const M = {},
    grid = gridOf;
  M.leaf = L.shape(
    ...grid(2, 7, (u, v) => [[u * 2 - 1, v < 0.1 ? (v / 0.1 - 1) * 0.25 : ((v - 1 / 7) * 7) / 6, 0, 0]]),
  );
  M.leaf2 = L.shape(...grid(2, 3, (u, v) => [[u * 2 - 1, v, 0, 0]]));
  const star = (n) => {
    const a = [],
      I = [];
    for (let k = 0; k < n; k++) {
      const b = a.length / 4;
      a.push(k, -1, 0, n, k, 1, 0, n, k, 0, 1, n);
      I.push(b, b + 1, b + 2);
    }
    return L.shape([new Float32Array(a)], new Uint16Array(I));
  };
  M.moss = star(22);
  M.moss2 = star(13);
  const fern = (np, m, leaf, seg) => {
    const a = [],
      b = [],
      I = [];
    if (leaf)
      for (const sd of [-1, 1])
        for (let i = 0; i < np; i++) {
          const s = 0.1 + (0.9 * i) / np;
          for (let j = 0; j < m; j++) {
            const x0 = (j + 0.02) / m,
              x1 = (j + 0.92) / m,
              xm = (j + 0.62) / m,
              xt = (j + 0.85) / m;
            for (const y of [-1, 1]) {
              const o = a.length / 4;
              for (const [x, t] of [
                [x0, 0],
                [x1, 0],
                [xm - 0.32 / m, 0.62],
                [xm + 0.36 / m, 0.62],
                [xt, 1],
              ]) {
                a.push(sd, s, x, y * t);
                b.push(0, 0, 0, 0);
              }
              I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4);
            }
          }
        }
    const o = a.length / 4,
      nk = seg > 6 ? 4 : 3;
    for (let i = 0; i <= seg; i++)
      for (let k = 0; k <= nk; k++) {
        a.push(0, i / seg, k / nk, 0);
        b.push(1, 0, 0, 0);
      }
    for (let i = 0; i < seg; i++)
      for (let k = 0; k < nk; k++) {
        const p = o + i * (nk + 1) + k;
        I.push(p, p + 1, p + nk + 1, p + 1, p + nk + 2, p + nk + 1);
      }
    return L.shape([new Float32Array(a), new Float32Array(b)], new Uint16Array(I));
  };
  M.fern = fern(30, 9, true, 14);
  M.fern2 = fern(13, 4, true, 5);
  M.stalk = fern(0, 0, false, 14);
  const lathe = (nu, prof, k) => {
    const n = prof.length - 1;
    return grid(
      nu,
      n,
      (u, v) => {
        const j = Math.round(v * n),
          [r, y, mat = k, c = 0] = prof[j],
          q = prof[Math.min(j + 1, n)],
          p = prof[Math.max(j - 1, 0)],
          a = u * TAU,
          dy = q[1] - p[1],
          dr = q[0] - p[0],
          l = Math.hypot(dy, dr) || 1;
        return [
          [Math.cos(a) * r, y, Math.sin(a) * r, u],
          [(Math.cos(a) * dy) / l, -dr / l, (Math.sin(a) * dy) / l, r],
          [mat, c, 0, 0],
        ];
      },
      3,
    );
  };
  {
    const cap = [],
      N = 12;
    cap.push([0.035, 0, SOLID.stem, 0], [0.03, 0.3, SOLID.stem, 0.1], [0.027, 0.74, SOLID.stem, 0.2]);
    for (let i = 0; i <= 3; i++)
      cap.push([mix(0.03, 0.235, i / 3), 0.74 - 0.06 * Math.sin((i / 3) * 1.5), SOLID.stem, 1]);
    for (let i = 0; i <= N; i++) {
      const a = ((i / N) * Math.PI) / 2;
      cap.push([0.25 * Math.cos(a) ** 0.75, 0.69 + 0.3 * Math.sin(a) ** 1.15, SOLID.cap, 0]);
    }
    cap.forEach((c) => {
      if (c[2] === SOLID.cap) c[3] = 0;
    });
    const g = lathe(18, cap, 0);
    for (let i = 0; i < g[0][1].length / 4; i++)
      if (g[0][2][i * 4] === SOLID.cap)
        g[0][1][i * 4 + 3] = Math.hypot(g[0][0][i * 4], g[0][0][i * 4 + 2]) / 0.25;
    M.shroom = L.shape(...g);
  }
  {
    const g = grid(
      28,
      18,
      (u, v) => {
        const a = u * TAU,
          b = (v - 0.5) * Math.PI,
          d = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)];
        let s =
          1 +
          0.2 * noise(d[0] * 1.4, d[1] * 1.4 + 4, d[2] * 1.4) +
          0.07 * noise(d[0] * 3.4, d[1] * 3.4, d[2] * 3.4);
        return [
          [...d.map((x) => x * s), u * 2],
          [...d, v],
          [SOLID.stone, 0, 1, 0.5],
        ];
      },
      3,
    );
    M.stone = L.shape(...g);
  }
  {
    const g = grid(
      24,
      24,
      (u, w) => {
        const a = u * TAU,
          b = (w - 0.5) * Math.PI,
          sg = Math.sign,
          e = 0.32,
          c = Math.cos(b),
          d = [
            sg(Math.cos(a)) * Math.abs(Math.cos(a)) ** e * c ** e,
            sg(Math.sin(b)) * Math.abs(Math.sin(b)) ** e,
            sg(Math.sin(a)) * Math.abs(Math.sin(a)) ** e * c ** e,
          ],
          n = norm([
            sg(Math.cos(a)) * Math.abs(Math.cos(a)) ** (2 - e) * c ** (2 - e),
            sg(Math.sin(b)) * Math.abs(Math.sin(b)) ** (2 - e),
            sg(Math.sin(a)) * Math.abs(Math.sin(a)) ** (2 - e) * c ** (2 - e),
          ]);
        return [
          [d[0] * 0.5, d[1] * 0.22, d[2] * 0.5, d[0]],
          [...n, d[2]],
          [SOLID.tile, 0, 0, 0],
        ];
      },
      3,
    );
    M.tile = L.shape(...g);
  }
  return M;
}
// a tube through points: [x, y, z, radius]; the surface keeps its own length and height
export function tube(pts, nu, mat, { amp = 1, moss = 0, flare = null, tag = 0 } = {}) {
  const n = pts.length,
    P = [],
    N = [],
    X = [],
    I = [];
  let len = 0,
    a0 = [0, 0, 1];
  for (let j = 0; j < n; j++) {
    const p = pts[j],
      q = pts[Math.min(j + 1, n - 1)],
      o = pts[Math.max(j - 1, 0)],
      T = norm([q[0] - o[0], q[1] - o[1], q[2] - o[2]]);
    if (j) len += Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]) * (j < n - 1 ? 0.5 : 1);
    const A = norm(cross(a0, T)),
      B = cross(T, A);
    a0 = norm(cross(T, A).map((v, i) => v));
    for (let i = 0; i <= nu; i++) {
      const a = (i / nu) * TAU,
        c = Math.cos(a),
        s = Math.sin(a),
        r = p[3] * (flare ? flare(a, p[1]) : 1),
        d = [0, 1, 2].map((k) => A[k] * c + B[k] * s);
      P.push(p[0] + d[0] * r, p[1] + d[1] * r, p[2] + d[2] * r, (i / nu) * TAU * pts[0][3]);
      N.push(...d, p[1]);
      X.push(mat, amp, moss, tag);
    }
  }
  for (let j = 0; j < n - 1; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      I.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1);
    }
  return [[P, N, X], I];
}
export function weld(list) {
  const A = [[], [], []],
    I = [];
  let o = 0;
  for (const [p, i] of list) {
    for (let k = 0; k < 3; k++) for (const v of p[k]) A[k].push(v);
    for (const v of i) I.push(v + o);
    o += p[0].length / 4;
  }
  return [A.map((a) => new Float32Array(a)), new Uint32Array(I)];
}
export const egg = (c, r, col, { rot = 0, lean = 0, mat = SOLID.paint, nu = 20, nv = 14, cut = null } = {}) =>
  gridOf(
    nu,
    nv,
    (u, w) => {
      const a = u * TAU,
        b = (w - 0.5) * Math.PI,
        d = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)];
      let p = d.map((v, i) => v * r[i]),
        n = norm(d.map((v, i) => v / r[i]));
      for (const q of [p, n]) {
        const [x, y, z] = q,
          X = x * Math.cos(lean) - y * Math.sin(lean),
          Y = x * Math.sin(lean) + y * Math.cos(lean);
        q[0] = X * Math.cos(rot) + z * Math.sin(rot);
        q[2] = z * Math.cos(rot) - X * Math.sin(rot);
        q[1] = Y;
      }
      if (cut) col = cut(d);
      return [
        [p[0] + c[0], p[1] + c[1], p[2] + c[2], u * 2],
        [...n, w],
        [mat, ...col],
      ];
    },
    3,
  );
// Fizz, who is simply standing there
const fizz = () => {
  const B = [0.045, 0.3, 0.72],
    D = [0.018, 0.13, 0.42],
    W = [0.86, 0.9, 0.9],
    O = [0.9, 0.36, 0.03],
    K = [0.006, 0.008, 0.02];
  return weld(
    [
      egg([0, 0.46, 0], [0.27, 0.4, 0.25], B, {
        nu: 32,
        nv: 24,
        cut: (d) => (d[2] > 0.42 + 0.55 * Math.max(0, d[1] - 0.15) - 0.1 * Math.abs(d[0]) ? W : B),
      }),
      egg([0, 0.84, 0], [0.225, 0.2, 0.21], B, {
        nu: 32,
        nv: 24,
        cut: (d) => (d[2] > 0.55 && Math.abs(d[0]) < 0.62 && d[1] < 0.42 && d[1] > -0.8 ? W : B),
      }),
      egg([-0.27, 0.48, 0.02], [0.055, 0.22, 0.11], D, { lean: -0.32 }),
      egg([0.27, 0.48, 0.02], [0.055, 0.22, 0.11], D, { lean: 0.32 }),
      egg([-0.1, 0.05, 0.12], [0.11, 0.04, 0.15], O),
      egg([0.1, 0.05, 0.12], [0.11, 0.04, 0.15], O),
      egg([0, 0.8, 0.22], [0.06, 0.038, 0.075], O),
      egg([-0.085, 0.885, 0.172], [0.03, 0.04, 0.022], K),
      egg([0.085, 0.885, 0.172], [0.03, 0.04, 0.022], K),
      egg([-0.078, 0.9, 0.192], [0.009, 0.011, 0.006], [2, 2, 2]),
      egg([0.092, 0.9, 0.192], [0.009, 0.011, 0.006], [2, 2, 2]),
    ].map(([a, i]) => [a.map((x) => Array.from(x)), Array.from(i)]),
  );
};
export const PUFF = { yaw: -109, d: 1.62, r: 0.155 },
  FIZZ = { yaw: -99, d: 1.72, s: 0.27 },
  LOG = { yaw: -176, d: 2.12, r: 0.5, y: 0.47 };
export const STONES = [];
const puff = () => {
  const [x, z] = at(PUFF.yaw, PUFF.d),
    R = PUFF.r,
    y = high(x, z) + R * 0.8,
    f = PUFF.yaw * RAD,
    fx = [Math.cos(f), 0, Math.sin(f)],
    tw = [-Math.sin(f), 0, Math.cos(f)];
  const g = gridOf(
    72,
    48,
    (u, w) => {
      const a = u * TAU,
        b = (w - 0.5) * Math.PI,
        d = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)],
        s = 1 + 0.012 * noise(d[0] * 5, d[1] * 5, d[2] * 5) - 0.1 * Math.max(0, -d[1] - 0.5);
      const fr = d[0] * tw[0] + d[2] * tw[2],
        sx = d[0] * fx[0] + d[2] * fx[2];
      return [
        [x + d[0] * R * s, y + d[1] * R * s * 0.96, z + d[2] * R * s, sx],
        [...d, d[1]],
        [SOLID.puff, fr, 0, 0],
      ];
    },
    3,
  );
  const q = (a, b, c) => [x + fx[0] * a * R + tw[0] * c * R, y + b * R, z + fx[2] * a * R + tw[2] * c * R];
  const neck = tube(
      [
        [...q(0.4, 0.78, 0.05), 0.04],
        [...q(0.5, 0.97, 0.06), 0.042],
        [...q(0.515, 1.0, 0.06), 0.034],
        [...q(0.52, 1.01, 0.06), 0.004],
      ],
      20,
      SOLID.puff,
      { amp: -1 },
    ),
    st = tube(
      Array.from({ length: 16 }, (_, i) => {
        const t = i / 15;
        return [
          ...q(0.52 + 0.55 * t + 0.1 * Math.sin(t * 5), 1.0 + 0.62 * t - 0.3 * t * t, 0.06 + 0.12 * t),
          0.0105 * (1 - 0.35 * t),
        ];
      }),
      9,
      SOLID.twig,
    ),
    tip = q(1.07 - 0.096, 1.32, 0.18);
  PUFF.tip = tip;
  PUFF.at = [x, y, z];
  return weld([g, neck, st].map(([a, i]) => [a.map((v) => Array.from(v)), Array.from(i)]));
};
export const puffAt = () => {
  const [x, z] = at(PUFF.yaw, PUFF.d),
    R = PUFF.r,
    y = high(x, z) + R * 0.8,
    f = PUFF.yaw * RAD,
    fx = [Math.cos(f), 0, Math.sin(f)],
    tw = [-Math.sin(f), 0, Math.cos(f)];
  return {
    at: [x, y, z],
    r: R,
    tip: [x + fx[0] * 0.974 * R + tw[0] * 0.18 * R, y + 1.32 * R, z + fx[2] * 0.974 * R + tw[2] * 0.18 * R],
  };
};
export const logAt = () => {
  const [x, z] = at(LOG.yaw, LOG.d);
  return { at: [x, high(x, z) + LOG.y - 0.1, z], r: LOG.r, yaw: LOG.yaw * RAD };
};
const log = () => {
  const {
      at: [x, y, z],
      r,
    } = logAt(),
    f = LOG.yaw * RAD,
    fx = [Math.cos(f), 0, Math.sin(f)],
    bk = [Math.sin(f + 0.1), 0.02, -Math.cos(f + 0.1)],
    wob = (a) =>
      1 +
      0.03 * Math.sin(a * 2 + 1) +
      0.014 * Math.sin(a * 5) +
      0.01 * noise(Math.cos(a) * 9, Math.sin(a) * 9, 3) +
      0.012 * noise(Math.cos(a) * 24, Math.sin(a) * 24, 8);
  const face = gridOf(
    256,
    40,
    (u, w) => {
      const a = u * TAU,
        q = Math.min(1, w) * r * wob(a),
        X = Math.cos(a) * q,
        Y = Math.sin(a) * q;
      return [
        [x + fx[0] * X, y + Y, z + fx[2] * X, X],
        [-Math.sin(f), 0, Math.cos(f), Y],
        [SOLID.rings, w, 0, 0],
      ];
    },
    3,
  );
  const side = gridOf(
    380,
    80,
    (u, w) => {
      const a = u * TAU,
        l = w * w * 3.4 - 0.004,
        k = (1 + 0.02 * smooth(0, 0.1, w)) * r * wob(a),
        X = Math.cos(a) * k,
        Y = Math.sin(a) * k;
      return [
        [x + fx[0] * X + bk[0] * l, y + Y + bk[1] * l, z + fx[2] * X + bk[2] * l, a * r],
        [Math.cos(a) * fx[0], Math.sin(a), Math.cos(a) * fx[2], l + 0.9],
        [SOLID.oak, 0.55 * smooth(0, 0.12, w), 1.4 * Math.max(0, Math.sin(a)), 0],
      ];
    },
    3,
  );
  return weld([face, side].map(([a, i]) => [a.map((v) => Array.from(v)), Array.from(i)]));
};
const ordered = (x, z) => {
  const [cx, cz] = at(LOG.yaw, LOG.d + 0.1),
    R = Math.hypot(x - cx, z - cz);
  return smooth(1.75, 1.6, R + 0.55 * noise(x * 1.7, 5, z * 1.7));
};
export const stoneAt = (i) => {
  const [yaw, d, w, h] = STONES[i],
    [x, z] = at(yaw, d);
  return [x, WATER + h * 0.28, z, w, h, yaw];
};
const slab = (x, y, z, w, h, yaw, i) =>
  gridOf(
    56,
    36,
    (u, s) => {
      const a = u * TAU,
        b = (s - 0.5) * Math.PI,
        e = 0.62,
        sg = Math.sign,
        c = Math.cos(b);
      let d = [
        sg(Math.cos(a)) * Math.abs(Math.cos(a)) ** e * c ** e,
        sg(Math.sin(b)) * Math.abs(Math.sin(b)) ** e,
        sg(Math.sin(a)) * Math.abs(Math.sin(a)) ** e * c ** e,
      ];
      const k =
          1 +
          0.1 * noise(d[0] * 1.3 + i * 7, d[1] * 1.3, d[2] * 1.3) +
          0.025 * noise(d[0] * 4 + i * 7, d[1] * 4, d[2] * 4),
        n = norm([Math.cos(a) * c, Math.sin(b) * 1.8, Math.sin(a) * c]),
        f = yaw * RAD,
        X = d[0] * w * k,
        Z = d[2] * w * 0.66 * k,
        Y = d[1] * h * k - Z * 0.62 * Math.max(0, d[1]);
      return [
        [x + X * Math.cos(f) - Z * Math.sin(f), y + Y, z + X * Math.sin(f) + Z * Math.cos(f), u * 2],
        [n[0] * Math.cos(f) - n[2] * Math.sin(f), n[1], n[0] * Math.sin(f) + n[2] * Math.cos(f), s],
        [SOLID.stone, 0.1 * (d[1] < 0 ? 1 : 0), d[1] < 0.1 ? 0.8 : 0.12, 1],
      ];
    },
    3,
  );
export const EYES = [
  [0, 0.54, 0.086, -0.4],
  [0, 0.505, 0.078, 0.36],
  [10, 0.8, 0.085, 0],
  [14, 0.9, 0.08, 0],
  [7, 0.9, 0.08, 0],
].map(([i, y, s, turn]) => {
  const t = TR[i],
    a = (Math.atan2(-t.z / t.d, t.x / t.d) + turn + TAU) % TAU;
  return {
    p: [a * t.r * (1 + 0.038 * 0.25), y, s, i + 1],
    at: [t.x - Math.cos(a) * t.r, high(t.x, t.z) + y, t.z + Math.sin(a) * t.r],
  };
});
// a tall narrow window sees the stones one behind the other
const ACROSS = [
    [87, 2.42, 0.3, 0.17],
    [99.5, 3.05, 0.34, 0.19],
    [102.5, 2.12, 0.29, 0.16],
    [117, 2.62, 0.33, 0.18],
    [121, 1.92, 0.26, 0.15],
  ],
  ALONG = [
    [93.5, 3.75, 0.4, 0.3],
    [105.5, 3.05, 0.345, 0.22],
    [93, 2.55, 0.285, 0.17],
    [106, 2.12, 0.245, 0.15],
    [94.5, 1.76, 0.205, 0.125],
  ];
export const settle = (tall) => {
  pool = tall ? 1 : 0;
  STONES.length = 0;
  STONES.push(...(tall ? ALONG : ACROSS));
};
export const ONE = new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0.5, 0, 0, 0]);

/* the name, as seen from the first place you look */
export function nameField(asp, tall) {
  const W = 640,
    H = Math.round(W / asp),
    c = new OffscreenCanvas(W, H);
  const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#000';
  x.fillRect(0, 0, W, H);
  x.strokeStyle = '#fff';
  const L = tall
    ? [
        ['PRANAV', 0.342, 0.165, 0.885, 0.46, 0.0375],
        ['GARG', 0.553, 0.172, 0.84, 0.4, 0.054],
      ]
    : [
        ['PRANAV', 0.375, 0.185, 0.8, 0.3, 0.046],
        ['GARG', 0.635, 0.205, 0.8, 0.3, 0.046],
      ];
  for (const [s, y, h, wide, gap, pen] of L) {
    const t = write(s, { gap }),
      sx = (W * wide) / t.box.w;
    ink(x, t, W / 2, H * y, Math.min(sx, H * h * 1.25), H * h, tall ? Math.min(W * pen, H * 0.036) : H * pen);
  }
  const a = x.getImageData(0, 0, W, H).data,
    INF = 1e9,
    ed = (inside) => {
      const f = new Float32Array(W * H);
      for (let i = 0; i < W * H; i++) f[i] = a[i * 4] > 127 === inside ? 0 : INF;
      const line = (n, get, put) => {
        const v = new Int32Array(n),
          z = new Float32Array(n + 1),
          g = new Float32Array(n);
        for (let q = 0; q < n; q++) g[q] = get(q);
        let k = 0;
        v[0] = 0;
        z[0] = -INF;
        z[1] = INF;
        for (let q = 1; q < n; q++) {
          let s;
          do {
            const p = v[k];
            s = (g[q] + q * q - g[p] - p * p) / (2 * q - 2 * p);
          } while (s <= z[k] && --k > -1);
          k++;
          v[k] = q;
          z[k] = s;
          z[k + 1] = INF;
        }
        k = 0;
        for (let q = 0; q < n; q++) {
          while (z[k + 1] < q) k++;
          put(q, (q - v[k]) ** 2 + g[v[k]]);
        }
      };
      for (let i = 0; i < W; i++)
        line(
          H,
          (q) => f[q * W + i],
          (q, v) => (f[q * W + i] = v),
        );
      for (let j = 0; j < H; j++)
        line(
          W,
          (q) => f[j * W + q],
          (q, v) => (f[j * W + q] = v),
        );
      return f;
    };
  const I = ed(false),
    O = ed(true);
  return {
    W,
    H,
    d(nx, ny) {
      const X = (nx * 0.5 + 0.5) * W,
        Y = (0.5 - ny * 0.5) * H;
      if (X < 0 || Y < 0 || X >= W || Y >= H) return -0.2;
      const i = (Y | 0) * W + (X | 0);
      return (Math.sqrt(I[i]) - Math.sqrt(O[i])) / H;
    },
  };
}
export const project = (v, x, y, z) => {
  const { F, R, U } = v.fr,
    a = x - v.eye[0],
    b = y - v.eye[1],
    c = z - v.eye[2],
    w = a * F[0] + b * F[1] + c * F[2],
    ty = Math.tan(v.fov / 2);
  return [
    (a * R[0] + b * R[1] + c * R[2]) / (w * ty * v.asp),
    (a * U[0] + b * U[1] + c * U[2]) / (w * ty),
    w,
  ];
};

export const FERNS = [
  [-53, 2.2, 0.75],
  [44, 2.5, 0.8],
  [-38, 4.6, 0.8],
  [36, 4.4, 0.75],
  [-15, 6.6, 0.8],
  [19, 6.9, 0.9],
  [3, 7.6, 0.8],
  [-29, 6.4, 0.8],
  [50, 1.5, 0.6],
  [-84, 2.7, 0.8],
  [-70, 4.6, 0.85],
  [-37, 2.7, 0.6],
  [-79, 4.2, 0.8],
  [-107, 2.75, 0.85],
  [-119, 2.6, 0.8],
  [-131, 2.2, 0.7],
  [-124, 3.6, 0.9],
  [-98, 3.4, 0.9],
  [-142, 1.6, 0.45],
  [-152, 2.7, 0.8],
  [-203, 2.5, 0.75],
  [-160, 3.6, 0.8],
  [-194, 3.9, 0.85],
  [72, 3.1, 0.75],
  [128, 3.1, 0.8],
  [90, 4.1, 0.85],
  [92, 4.75, 0.8],
  [95.5, 4.9, 0.75],
  [108, 4.3, 0.8],
  [62, 2.0, 0.6],
  [140, 2.1, 0.6],
];
export const CAPS = [
  [-34, 1.7, 7, 0.1, 0.085],
  [31, 1.9, 6, 0.1, 0.078],
  [38, 3.4, 9, 0.2, 0.093],
  [-57, 1.75, 12, 0.16, 0.116],
  [-67, 2.0, 8, 0.12, 0.093],
  [-44, 1.8, 7, 0.1, 0.093],
  [-60, 1.35, 4, 0.08, 0.078],
  [-117, 1.75, 6, 0.09, 0.078],
  [-124, 1.45, 5, 0.07, 0.062],
  [-163, 1.62, 7, 0.1, 0.078],
  [-190, 1.6, 9, 0.1, 0.078],
  [-200, 1.5, 4, 0.07, 0.07],
];
/* one view of it, ready to be photographed */
export function plant(v, home, much = 1) {
  settle(home.asp < 0.8);
  v.fr = frame(v.yaw, v.pitch);
  home.fr = frame(home.yaw, home.pitch);
  const tall = home.asp < 0.8,
    field = v.named ? nameField(home.asp, tall) : null;
  const r = rng(1000 + v.id * 77),
    out = [],
    half = Math.atan(Math.tan(v.fov / 2) * v.asp) + 0.1,
    wide = Math.min(
      Math.PI,
      half / Math.max(0.35, Math.cos(Math.max(0, Math.abs(v.pitch) - (v.fov / 2) * 0.2))),
    ),
    y0 = v.yaw,
    lift = (x, z) => {
      if (!field || !home) return 0;
      const h = high(x, z),
        q = project(home, x, h, z);
      if (q[2] < 0.3) return 0;
      const d = field.d(q[0], q[1]);
      return d > 0 ? smooth(0, 0.013, d) * (0.02 + 0.008 * q[2]) : 0;
    };
  const pol = (a, d) => [Math.sin(a) * d, -Math.cos(a) * d],
    shadowOf = (d) => 0.75 + 0.25 * Math.min(1, d);
  // the ground
  {
    const nu = v.rough ? 160 : 300,
      nv = v.rough ? 90 : 260,
      d0 = 0.45,
      d1 = 30,
      g = gridOf(
        nu,
        nv,
        (u, w) => {
          const a = y0 + (u - 0.5) * 2 * wide,
            d = d0 * (d1 / d0) ** w,
            [x, z] = pol(a, d),
            up = lift(x, z),
            h = high(x, z) + up,
            n = slope(x, z, 0.02 + d * 0.01);
          return [
            [x, h, z, x],
            [...n, z],
            [stream(x, z) < 0.62 ? SOLID.bed : SOLID.ground, up > 0 ? 0.75 : 0, up > 0.004 ? 1 : 0, 0],
          ];
        },
        3,
      );
    out.push({ kind: 'solid', geo: g, data: ONE });
  }
  // trees
  {
    const near = [],
      far = [];
    for (const t of TR) {
      const a = Math.atan2(t.x, -t.z),
        da = Math.abs(((((a - y0) % TAU) + TAU * 1.5) % TAU) - Math.PI);
      if (t.d > 6 && da > wide + 0.2 && !v.up) continue;
      const big = t.d < 7 && !(v.rough && t.d > 3.4),
        R = rng(50 + t.i),
        n = big ? (t.d < 3.4 ? (v.rough ? 120 : 260) : 150) : 26,
        top = v.up || v.rough ? 13 : t.d < 3.4 ? 5.5 : 8.5,
        lean = (R() - 0.5) * 0.9,
        lz = (R() - 0.5) * 0.9,
        b = high(t.x, t.z),
        pts = [];
      for (let j = 0; j <= n; j++) {
        const s = j / n,
          y = -0.25 + (top + 0.25) * s ** 1.25;
        pts.push([
          t.x + lean * (y / 9) ** 2 * 1.5 + 0.03 * Math.sin(y * 1.3 + t.i),
          b + y,
          t.z + lz * (y / 9) ** 2 * 1.5,
          t.r * (1 - 0.038 * y),
        ]);
      }
      const k = 3 + Math.floor(R() * 3),
        ph = R() * 6;
      const [p, i] = tube(pts, big ? (t.d < 3.4 ? (v.rough ? 100 : 200) : 110) : 18, SOLID[t.kind], {
        amp: t.r > 0.4 ? 1 : 0.7,
        moss: R(),
        tag: t.i + 1,
        flare: (a, y) => {
          const h = Math.max(0, y - b + 0.05);
          return (
            1 +
            0.75 *
              Math.exp((-h * 3.6) / (t.r / 0.3)) *
              (0.55 + 0.45 * Math.sin(a * k + ph) + 0.25 * Math.sin(a * (k + 2) + ph * 2))
          );
        },
      });
      for (let q = 3; q < p[1].length; q += 4) p[1][q] -= b;
      (big ? near : far).push([p, i]);
    }
    if (near.length) out.push({ kind: 'solid', geo: weld(near), data: ONE });
    if (far.length) out.push({ kind: 'solid', geo: weld(far), data: ONE });
  }
  // leaf litter
  {
    const A = [],
      B = [],
      N = v.up ? 0 : Math.round((31000 * much * wide) / 0.9);
    for (let i = 0; i < N; i++) {
      const d = 0.5 * (13 / 0.5) ** (r() ** 0.72),
        a = y0 + (r() - 0.5) * 2 * wide,
        [x, z] = pol(a, d),
        s = stream(x, z);
      if (s < 0.5 && r() < (pool && high(x, z) > -0.05 ? 0.1 : 0.93)) continue;
      if (v.order && ordered(x, z) > 0.5) continue;
      let up = 0,
        dim = 0.45 + 0.55 * r();
      if (field) {
        const h = high(x, z),
          q = project(home, x, h, z),
          f = field.d(q[0], q[1]);
        if (q[2] > 0.3 && f > -0.01) {
          if (r() < (f > 0.004 ? 0.9965 : 0.85)) continue;
          up = lift(x, z) + 0.012;
          dim = 1;
        } else if (tall && q[2] > 0.3) dim *= mix(0.3, 1, smooth(0.008, 0.05, -f));
      }
      const t = TR.find((t) => (x - t.x) ** 2 + (z - t.z) ** 2 < (t.r * 1.12) ** 2);
      if (t) continue;
      const pile = r() ** 2.2,
        n = tilt(slope(x, z), r, 0.9),
        sz = (0.055 + 0.042 * r()) * mix(1, 1.45, smooth(3, 10, d));
      (d < 3.2 ? A : B).push(
        x,
        high(x, z) + 0.006 + pile * 0.03 + up,
        z,
        sz,
        ...quat(n, r() * TAU),
        r() * 97,
        0,
        dim,
        r() < 0.3 ? r() : 0,
      );
    }
    if (pool && v.brook && !v.rough)
      for (let i = 0, k = 0; i < 90000 && k < 5200; i++) {
        const d = 1.4 + 4.6 * r(),
          a = y0 + (r() - 0.5) * 2 * wide,
          [x, z] = pol(a, d),
          h = high(x, z);
        if (h < -0.05 || stream(x, z) > 1.6) continue;
        const n = slope(x, z);
        if (r() > (1 / Math.max(0.12, n[1]) - 1.05) * 0.5) continue;
        k++;
        const y = h + 0.012 + 0.02 * r(),
          e = 0.012 + 0.02 * r();
        (d < 3.2 ? A : B).push(
          x + n[0] * e,
          y,
          z + n[2] * e,
          0.062 + 0.045 * r(),
          ...quat(tilt(n, r, 0.7), r() * TAU),
          r() * 97,
          0,
          0.6 + 0.4 * r(),
          r() < 0.3 ? r() : 0,
        );
      }
    if (A.length) out.push({ kind: 'leaf', mesh: 'leaf', data: new Float32Array(A) });
    if (B.length) out.push({ kind: 'leaf', mesh: 'leaf2', data: new Float32Array(B) });
  }
  if (v.order) {
    const A = [],
      [cx, cz] = at(LOG.yaw, LOG.d + 0.1),
      hue = [4, 4, 3, 1, 1, 0, 0, 2, 0, 1, 3];
    for (let j = 0; j < 44; j++) {
      const R = 0.3 + j * 0.056,
        n = Math.round((TAU * R) / 0.043),
        off = j * 0.5;
      for (let i = 0; i < n; i++) {
        const a = ((i + off) / n) * TAU,
          x = cx + Math.cos(a) * R + (r() - 0.5) * 0.006,
          z = cz + Math.sin(a) * R + (r() - 0.5) * 0.006,
          d = Math.hypot(x, z);
        if (d < 0.7 || ordered(x, z) < 0.5) continue;
        const b = Math.atan2(x, -z),
          da = Math.abs(((((b - y0) % TAU) + TAU * 1.5) % TAU) - Math.PI);
        if (da > wide + 0.1) continue;
        const H = HUES[hue[j % hue.length]],
          n0 = slope(x, z),
          o = [Math.cos(a), 0, Math.sin(a)],
          up = norm([n0[0] - o[0] * 0.16, n0[1], n0[2] - o[2] * 0.16]);
        A.push(
          x,
          high(x, z) + 0.016 + 0.004 * r(),
          z,
          0.092 + 0.006 * r(),
          ...basis(up, norm(cross(o, up).map((v) => -v))),
          H[Math.floor(r() * H.length)],
          0.33,
          1,
          0.1 + 0.3 * r(),
        );
      }
    }
    {
      const f = LOG.yaw * RAD,
        n0 = [-Math.sin(f), 0, Math.cos(f)],
        H = [...HUES[4], ...HUES[3], ...HUES[1]];
      for (let i = 0; i < 190; i++) {
        const s = (r() * 2 - 1) * 0.52,
          o = 0.015 + 0.13 * r(),
          l = logAt().at,
          x = l[0] + Math.cos(f) * s + n0[0] * o,
          z = l[2] + Math.sin(f) * s + n0[2] * o;
        A.push(
          x,
          high(x, z) + 0.035 + 0.055 * (1 - o / 0.15) * r(),
          z,
          0.085 + 0.02 * r(),
          ...quat(
            norm([n0[0] * 0.8 + (r() - 0.5) * 0.9, 0.35 + 0.6 * r(), n0[2] * 0.8 + (r() - 0.5) * 0.5]),
            r() * TAU,
          ),
          H[Math.floor(r() * H.length)],
          0,
          1,
          0.1 + 0.3 * r(),
        );
      }
    }
    out.push({ kind: 'leaf', mesh: 'leaf', data: new Float32Array(A) });
  }
  // moss: the letters, and cushions of it wherever it likes to be
  {
    const A = [],
      B = [],
      put = (x, y, z, n, d, sz, tone, rust = 0) =>
        (d < 2.6 ? A : B).push(x, y, z, sz, ...quat(tilt(n, r, 0.55), r() * TAU), r() * 97, 0, rust, tone);
    if (field) {
      let d = 0.7;
      while (d < 7.5) {
        const st =
            Math.max(v.rough ? 0.02 : 0.0088, d * (v.rough ? 0.012 : 0.0046)) / Math.sqrt(v.rough ? 1 : much),
          na = Math.round((2 * half * d) / st);
        for (let i = 0; i < na; i++) {
          const a = y0 + ((i + r()) / na - 0.5) * 2 * half,
            dd = d + (r() - 0.5) * st * 1.6,
            [x, z] = pol(a, dd),
            h = high(x, z),
            q = project(home, x, h, z),
            f = field.d(q[0], q[1]);
          if (f < 0.0005) continue;
          const e = smooth(0, 0.016, f),
            n = slope(x, z),
            patch = noise(x * 5, 2, z * 5),
            up = lift(x, z);
          put(
            x,
            h + up - 0.006,
            z,
            n,
            dd,
            st * mix(1.5, 2.25, e) * (1 + 0.25 * patch),
            (0.8 + 0.35 * noise(x * 2.1, 9, z * 2.1) + 0.15 * r()) * (tall ? 1.32 : 1),
            Math.max(0, noise(x * 3.1, 4, z * 3.1) - 0.35),
          );
        }
        d += st * 0.85;
      }
    }
    if (!v.up) {
      const cush = [];
      for (let i = 0; i < 90; i++) {
        const d = 0.8 + 6.5 * r(),
          a = y0 + (r() - 0.5) * 2 * wide;
        const [x, z] = pol(a, d);
        cush.push([x, z, 0.08 + 0.2 * r() * r()]);
      }
      for (const t of TR)
        if (t.d < 7)
          for (let k = 0; k < 9; k++) {
            const a = r() * TAU;
            cush.push([t.x + Math.cos(a) * t.r * 1.5, t.z + Math.sin(a) * t.r * 1.5, 0.1 + 0.16 * r()]);
          }
      for (const [x0, z0, R] of cush) {
        const d0 = Math.hypot(x0, z0),
          a = Math.atan2(x0, -z0),
          da = Math.abs(((((a - y0) % TAU) + TAU * 1.5) % TAU) - Math.PI);
        if (da > wide || d0 < 0.6 || stream(x0, z0) < 0.5 || (v.order && ordered(x0, z0) > 0.5)) continue;
        if (field) {
          let near = false;
          for (let k = 0; k < 9 && !near; k++) {
            const x = x0 + Math.cos(k * 0.8) * R * (k ? 1.2 : 0),
              z = z0 + Math.sin(k * 0.8) * R * (k ? 1.2 : 0),
              q = project(home, x, high(x, z), z);
            near = q[2] > 0.3 && field.d(q[0], q[1]) > -0.05;
          }
          if (near) continue;
        }
        const st =
            Math.max(v.rough ? 0.024 : 0.0092, d0 * (v.rough ? 0.014 : 0.0055)) /
            Math.sqrt(v.rough ? 1 : much),
          N = Math.round((3.14 * R * R) / st / st);
        for (let i = 0; i < N; i++) {
          const q = Math.sqrt(r()),
            b = r() * TAU,
            x = x0 + Math.cos(b) * R * q,
            z = z0 + Math.sin(b) * R * q * 0.8,
            h = R * 0.3 * (1 - q * q);
          if (noise(x * 9, 1, z * 9) < -0.25 - 0.5 * (1 - q)) continue;
          put(
            x,
            high(x, z) + h,
            z,
            norm([Math.cos(b) * q * 0.8, 1, Math.sin(b) * q * 0.8]),
            d0,
            st * 2.1,
            0.7 + 0.4 * r(),
          );
        }
      }
    }
    if (A.length) out.push({ kind: 'moss', mesh: 'moss', data: new Float32Array(A) });
    if (B.length) out.push({ kind: 'moss', mesh: 'moss2', data: new Float32Array(B) });
  }
  // ferns
  {
    const A = [],
      B = [];
    if (!v.up)
      FERNS.forEach(([yaw, d, s], k) => {
        const da = Math.abs(((((yaw * RAD - y0) % TAU) + TAU * 1.5) % TAU) - Math.PI);
        if (da > wide + 0.5) return;
        const [x, z] = at(yaw, d),
          y = high(x, z),
          R = rng(300 + k),
          n = 9;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + R() * 0.4,
            sz = s * (0.62 + 0.5 * R()),
            q = quat(tilt([0, 1, 0], R, 0.25), a),
            seed = R() * 97,
            el = 0.95 + 0.5 * R(),
            bend = 1.15 + 1.0 * R();
          (v.deep && d < 3.4 ? B : A).push(x, y, z, sz, ...q, seed, el, bend, 0);
        }
      });
    if (A.length) out.push({ kind: 'fern', mesh: v.rough ? 'fern2' : 'fern', data: new Float32Array(A) });
    // further in, each leaflet of a fern is a fern
    if (B.length) {
      const C = [],
        rot = (q, p) => {
          const [a, b, c, w] = q,
            t = [2 * (b * p[2] - c * p[1]), 2 * (c * p[0] - a * p[2]), 2 * (a * p[1] - b * p[0])];
          return [
            p[0] + w * t[0] + b * t[2] - c * t[1],
            p[1] + w * t[1] + c * t[0] - a * t[2],
            p[2] + w * t[2] + a * t[1] - b * t[0],
          ];
        };
      for (let i = 0; i < B.length; i += 12) {
        const o = B.slice(i, i + 3),
          sz = B[i + 3],
          q = B.slice(i + 4, i + 8),
          [seed, el, bend] = B.slice(i + 8, i + 11),
          R = rng((seed * 100) | 0),
          np = 17;
        for (let k = 2; k < np; k++) {
          const s = 0.1 + (0.88 * k) / np,
            L = 0.27 * smooth(0.1, 0.24, s) * (1 - s) ** 0.72 * (1 + 0.5 * s) * (0.85 + 0.3 * R()) * sz;
          if (L < 0.01) continue;
          const c = frond(s, el, bend);
          for (const sd of [-1, 1]) {
            const p = rot(
                q,
                c.p.map((v) => v * sz),
              ),
              up = rot(q, c.n),
              out_ = rot(q, [c.t[0] * 0.36, c.t[1] * 0.36, sd * 0.93]);
            C.push(
              o[0] + p[0],
              o[1] + p[1],
              o[2] + p[2],
              L,
              ...basis(up, out_),
              R() * 97,
              0.1 + 0.1 * R(),
              0.35 + 0.4 * R(),
              0,
            );
          }
        }
      }
      out.push({ kind: 'fern', mesh: 'fern2', data: new Float32Array(C) });
      out.push({ kind: 'fern', mesh: 'stalk', data: new Float32Array(B) });
    }
  }
  // leaves still on their twigs, out at the edge and hanging in from above
  {
    const A = [];
    for (let i = 0; i < (v.up ? 0 : 150); i++) {
      const d = 5.5 + 9 * r(),
        a = y0 + (r() - 0.5) * 2 * wide,
        [x, z] = pol(a, d);
      if (Math.abs(a - y0) < 0.16 && d < 9) continue;
      const y = high(x, z) + 0.3 + 2.6 * r() * r(),
        len = 0.5 + 0.7 * r(),
        dir = r() * TAU,
        n = 26;
      for (let k = 0; k < n; k++) {
        const s = (k / n) * len,
          side = k & 1 ? 1 : -1;
        A.push(
          x + Math.cos(dir) * s + (r() - 0.5) * 0.16,
          y + s * 0.15 - s * s * 0.4 + (r() - 0.5) * 0.1,
          z + Math.sin(dir) * s + (r() - 0.5) * 0.16,
          0.075 + 0.05 * r(),
          ...quat(tilt([0, 1, 0], r, 0.9), -dir + side * 0.9),
          r() * 97,
          1,
          1,
          0,
        );
      }
    }
    if (A.length) out.push({ kind: 'leaf', mesh: 'leaf2', data: new Float32Array(A) });
  }
  if (v.puff) {
    out.push({ kind: 'solid', geo: puff(), data: ONE });
    const [x, z] = at(FIZZ.yaw, FIZZ.d);
    out.push({
      kind: 'solid',
      geo: fizz(),
      data: new Float32Array([
        x,
        high(x, z) + 0.012,
        z,
        FIZZ.s,
        ...quat([0, 1, 0], -FIZZ.yaw * RAD - 0.25),
        0.5,
        0,
        0,
        0,
      ]),
    });
  }
  if (v.log) out.push({ kind: 'solid', geo: log(), data: ONE });
  if (v.brook) {
    const A = [],
      R = rng(9);
    for (let i = 0; i < 5; i++) {
      const [x, y, z, w, h, yaw] = stoneAt(i);
      out.push({ kind: 'solid', geo: slab(x, y, z, w, h, yaw, i), data: ONE });
    }
    for (let i = 0; i < 420; i++) {
      const a = y0 + (R() - 0.5) * 2 * wide,
        d = 0.9 + 4.4 * R(),
        [x, z] = pol(a, d),
        s = stream(x, z);
      if (s > 0.74 || (s > 0.5 && R() < 0.6)) continue;
      if (
        STONES.some((_, k) => {
          const q = stoneAt(k);
          return Math.hypot(x - q[0], z - q[2]) < q[3] * 1.25;
        })
      )
        continue;
      A.push(
        x,
        high(x, z) - 0.01,
        z,
        0.02 + 0.065 * R() ** 2.4,
        ...quat(tilt([0, 1, 0], R, 0.8), R() * TAU),
        R() * 97,
        0,
        0,
        0,
      );
    }
    out.push({ kind: 'solid', mesh: 'stone', data: new Float32Array(A) });
  }
  if (v.up) {
    const T = [],
      A = [];
    for (const t of TR) {
      if (t.d > 13) continue;
      const R = rng(900 + t.i),
        b = high(t.x, t.z),
        lx = Math.sin(t.i * 2.1),
        lz = Math.cos(t.i * 2.1);
      const grow = (p, dir, l, rad, k) => {
        const n = k > 1 ? 7 : 4,
          pts = [[...p, rad]];
        let q = [...p],
          u = [...dir];
        for (let i = 1; i <= n; i++) {
          u = norm([u[0] + (R() - 0.5) * 0.42, u[1] + (R() - 0.42) * 0.3, u[2] + (R() - 0.5) * 0.42]);
          q = q.map((c, j) => c + (u[j] * l) / n);
          pts.push([...q, rad * (1 - (0.55 * i) / n)]);
          if (k > 0 && i > 1 && R() < (k > 1 ? 0.85 : 0.75)) {
            const a = R() * TAU,
              s = norm([u[0] + Math.cos(a) * 0.95, u[1] * 0.6 + 0.15, u[2] + Math.sin(a) * 0.95]);
            grow([...q], s, l * (0.5 + 0.2 * R()), rad * 0.48, k - 1);
          }
        }
        T.push(tube(pts, k > 1 ? 9 : k ? 6 : 4, SOLID.twig));
        if (k < 2)
          for (let i = 0; i < (k ? 13 : 20); i++) {
            const o = pts[1 + Math.floor(R() * n)],
              g = 0.62;
            A.push(
              o[0] + (R() - 0.5) * g,
              o[1] + (R() - 0.5) * g * 0.5,
              o[2] + (R() - 0.5) * g,
              0.17 + 0.11 * R(),
              ...quat(tilt([0, 1, 0], R, 0.7), R() * TAU),
              R() * 97,
              1,
              1,
              0,
            );
          }
      };
      for (let i = 0; i < 9; i++) {
        const y = 6.2 + i * 0.75,
          a = i * 2.4 + t.i;
        grow(
          [t.x + lx * 0, b + y, t.z + lz * 0],
          norm([Math.cos(a), 0.55 + 0.06 * i, Math.sin(a)]),
          3.3 - i * 0.13,
          t.r * 0.3,
          2,
        );
      }
    }
    out.push({ kind: 'solid', geo: weld(T), data: ONE });
    out.push({ kind: 'leaf', mesh: 'leaf2', data: new Float32Array(A) });
  }
  // twigs and small brown mushrooms
  {
    const T = [],
      c = [];
    for (let i = 0; i < (v.up ? 0 : 46); i++) {
      const d = 0.8 + 5 * r() ** 1.3,
        a = y0 + (r() - 0.5) * 2 * wide,
        [x, z] = pol(a, d),
        b = r() * TAU,
        l = 0.1 + 0.35 * r(),
        k = (r() - 0.5) * 1.6;
      if (field) {
        const q = project(home, x, high(x, z), z);
        if (q[2] > 0.3 && field.d(q[0], q[1]) > -0.06) continue;
      }
      T.push(
        tube(
          Array.from({ length: 9 }, (_, j) => {
            const s = j / 8 - 0.5,
              w = b + s * k,
              X = x + Math.cos(w) * l * s,
              Z = z + Math.sin(w) * l * s;
            return [
              X,
              high(X, Z) + 0.03 + 0.02 * Math.sin(j * 1.7 + i),
              Z,
              0.0042 * (1.25 - j / 12) * (0.7 + r() * 0.6),
            ];
          }),
          6,
          SOLID.twig,
        ),
      );
    }
    if (T.length) out.push({ kind: 'solid', geo: weld(T), data: ONE });
    if (!v.up)
      CAPS.forEach(([yaw, d, n, sp, sz], k) => {
        const r = rng(700 + k);
        for (let i = 0; i < n; i++) {
          const a = r() * TAU,
            q = sp * Math.sqrt(r()),
            [x0, z0] = at(yaw, d),
            x = x0 + Math.cos(a) * q,
            z = z0 + Math.sin(a) * q;
          c.push(
            x,
            high(x, z) + 0.004,
            z,
            sz * (0.5 + 0.7 * r()),
            ...quat(tilt([0, 1, 0], r, 0.5), r() * TAU),
            r() * 97,
            0,
            0,
            0,
          );
        }
      });
    if (c.length) out.push({ kind: 'solid', mesh: 'shroom', data: new Float32Array(c) });
  }
  return out;
}

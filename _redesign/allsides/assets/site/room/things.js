// Everything in the room, as distance functions and planed boxes. One unit is ten centimetres; the room is six metres by five.
import { clamp, mix, smooth, smin, smax, ball, egg, bone, noise, nets, rng } from '../kit/shape.js';
import { GLYPH } from '../kit/strokes.js';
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
const C = {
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
const outline = (x, y, H, lo, up, wa) => {
  // the plan of a violin: distance to its edge, foot of the body at y = 0
  const m = Math.abs(x);
  let d = Math.hypot(m / 1.0, (y - H * 0.245) * 1.02) - lo;
  d = smin(d, Math.hypot(m, y - H * 0.8) - up, 0.25 * lo);
  d = smin(d, Math.max(m - wa, Math.abs(y - H * 0.53) - H * 0.26), 0.28 * lo);
  const c = Math.hypot((m - lo * 1.02) * 1.05, (y - H * 0.555) * 0.82) - (lo * 1.02 - wa * 0.97);
  return smax(d, -c, 0.1 * lo);
};
const curl = (x, y) => {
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
function viol(
  name,
  stop,
  { H = 7.5, lo = 2.2, up = 1.72, wa = 1.18, T = 0.56, neck = 6.4, col = C.cello, base = 1.0, cell = 0.15 },
) {
  const o = new Thing(name, stop),
    y0 = base,
    sh = lo / 2.2,
    hole = (x, y) => {
      const X = (Math.abs(x) - wa * 0.74) / sh,
        Y = (y - H * 0.5) / sh,
        s = X + 0.16 * Math.sin(Y * 1.9);
      return Math.min(
        smax(Math.abs(s) - 0.055, Math.abs(Y) - 0.85, 0.02),
        Math.hypot(X - 0.02, Y - 0.92) - 0.125,
        Math.hypot(X + 0.05, Y + 0.92) - 0.15,
      );
    };
  o.shape(
    (x, y, z) => {
      y -= y0;
      const d = outline(x, y, H, lo, up, wa),
        arch = 0.3 * sh * smooth(0, 1.1 * sh, -d);
      return smax(d, Math.abs(z) - T * sh - arch, 0.12) * 0.9;
    },
    [-lo - 0.3, y0 - 0.3, -1.3 * sh],
    [lo + 0.3, y0 + H + 0.4, 1.3 * sh],
    cell * sh,
    (x, y, z) => {
      const v = y - y0,
        d = outline(x, v, H, lo, up, wa),
        front = z > T * sh * 0.75,
        back = z < -T * sh * 0.75,
        sun = Math.exp(-((x / (lo * 0.8)) ** 2 + ((v - H * 0.45) / (H * 0.42)) ** 2));
      let c = mix3(col, [col[0] * 1.45, col[1] * 1.65, col[2] * 1.6], (front || back ? 0.85 : 0.2) * sun);
      if (front || back) {
        if (Math.abs(d + 0.16 * sh) < 0.055) c = C.black;
      } else c = c.map((w) => w * (0.86 + 0.2 * Math.sin((v * 21) / sh)));
      if (front && hole(x, v) < 0.03) return [0.02, 0.012, 0.01, 0];
      return [...c, S.varnish];
    },
  );
  const top = y0 + H,
    z1 = T * sh + 0.3 * sh;
  o.shape(
    (x, y, z) => {
      let d = bone(x, y, z, 0, top - 0.4, z1 * 0.55, 0, top + neck - 1.1, z1 * 0.72, 0.3 * sh, 0.2 * sh);
      const w = mix(0.36, 0.22, clamp((y - top + 2.4) / (neck + 1.4))) * sh;
      d = Math.min(
        d,
        smax(
          Math.abs(x) - w,
          smax(Math.abs(y - (top + neck / 2 - 1.7)) - (neck / 2 + 1.0), Math.abs(z - z1 - 0.12) - 0.1, 0.03),
          0.06,
        ),
      );
      const hy = top + neck - 0.3;
      d = Math.min(
        d,
        smax(
          Math.abs(x) - 0.2 * sh,
          smax(Math.abs(y - hy) - 0.9, Math.abs(z - z1 * 0.55) - 0.24 * sh, 0.1),
          0.08,
        ),
      );
      const sy = (y - hy - 1.15) / sh,
        sz = (z - z1 * 0.5) / sh,
        q = Math.hypot(sy, sz);
      d = Math.min(
        d,
        smax(
          q - 0.42 + 0.05 * smooth(0.1, 0, curl(sz, sy)),
          Math.abs(x) - (0.18 + 0.2 * smooth(0.42, 0.1, q)) * sh,
          0.05,
        ) * sh,
      );
      return d;
    },
    [-0.9, top - 1, -0.4],
    [0.9, top + neck + 1.6 * sh, z1 + 0.6],
    0.085 * sh,
    (x, y, z) =>
      z > z1 + 0.03 && y < top + neck - 1.1
        ? [...C.black, S.ebony]
        : [...col.map((v) => v * 1.08), S.varnish],
  );
  for (const s of [-1, 1])
    for (let k = 0; k < 2; k++) {
      const y = top + neck - 0.55 + k * 0.55,
        z = z1 * 0.6;
      o.tube(
        [
          [s * 0.15, y, z],
          [s * 0.75 * sh, y + 0.05, z],
        ],
        [0.05, 0.075],
        C.black,
        S.ebony,
        6,
      );
      o.shape(
        (a, b, c) => egg(a, b, c, s * 0.82 * sh, y + 0.05, z, 0.12, 0.19, 0.09),
        [s * 0.82 * sh - 0.25, y - 0.3, z - 0.25],
        [s * 0.82 * sh + 0.25, y + 0.4, z + 0.25],
        0.07,
        () => [...C.black, S.ebony],
      );
    }
  const by = y0 + H * 0.43,
    bz = z1 + 0.6 * sh;
  o.shape(
    (x, y, z) => {
      const X = Math.abs(x) / sh,
        Y = (y - by) / 1,
        d = smax(smax(X - 0.42, Math.abs(z - z1 - 0.28 * sh) - 0.36 * sh, 0.05), Math.abs(Y) - 0.06, 0.02);
      return smax(d, -(Math.hypot(X - 0.0, (z - z1 - 0.02) / sh) - 0.16), 0.03);
    },
    [-0.6 * sh, by - 0.15, z1 - 0.2],
    [0.6 * sh, by + 0.15, z1 + 0.8 * sh],
    0.06,
    () => [...C.pale, S.wood],
  );
  o.shape(
    (x, y, z) => {
      const v = (y - y0 - 0.15 * sh) / (H * 0.3),
        w = mix(0.13, 0.34, clamp(v)) * sh;
      return smax(
        smax(Math.abs(x) - w, Math.abs(v - 0.5) * H * 0.3 - H * 0.15, 0.05),
        Math.abs(z - z1 - 0.2 * sh - v * 0.15) - 0.07,
        0.03,
      );
    },
    [-0.5 * sh, y0, z1 - 0.1],
    [0.5 * sh, y0 + H * 0.34, z1 + 0.6],
    0.07,
    () => [...C.black, S.ebony],
  );
  for (let k = 0; k < 4; k++) {
    const x = (k - 1.5) * 0.17 * sh;
    o.tube(
      [
        [x * 0.9, y0 + H * 0.3, z1 + 0.33 * sh],
        [x * 1.25, by, bz + 0.08 * (1 - Math.abs(k - 1.5) / 1.5)],
        [x * 0.7, top + neck - 0.9, z1 + 0.27],
      ],
      0.018 * sh,
      [0.85, 0.8, 0.7],
      S.brass,
      4,
    );
  }
  o.tube(
    [
      [0, y0 + 0.1, 0],
      [0, 0, 0],
    ],
    [0.05, 0.03],
    [0.6, 0.6, 0.6],
    S.brass,
    6,
  );
  return o;
}
const mix3 = (a, b, k) => a.map((v, i) => mix(v, b[i], clamp(k)));
function bow(name, stop, L = 7.2) {
  const o = new Thing(name, stop, 2);
  o.tube(
    Array.from({ length: 9 }, (_, i) => [(i / 8) * L, 0.16 - 0.13 * Math.sin((i / 8) * 3.14), 0]),
    0.055,
    C.bass,
    S.varnish,
    6,
  ).tube(
    [
      [0.35, -0.13, 0],
      [L - 0.1, -0.1, 0],
    ],
    0.035,
    C.cream,
    S.cloth,
    4,
  );
  o.board(0.38, -0.02, 0, 0.3, 0.13, 0.09, C.black, S.ebony).board(
    L - 0.05,
    0.05,
    0,
    0.07,
    0.19,
    0.06,
    C.cream,
    S.paint,
  );
  return o;
}
function guitar(stop) {
  const o = new Thing('guitar', stop),
    f = (x, y) => {
      const m = Math.abs(x);
      let d = smin(Math.hypot(m, (y - 2.0) * 1.1) - 2.0, Math.hypot(m, (y - 4.45) * 1.05) - 1.45, 0.9);
      return d;
    };
  o.shape(
    (x, y, z) => {
      const d = smax(f(x, y), Math.abs(z) - 0.5, 0.06);
      return smax(d, -Math.max(Math.hypot(x, y - 3.35) - 0.46, 0.35 - z), 0.02);
    },
    [-2.3, -0.2, -0.8],
    [2.3, 6.3, 0.8],
    0.115,
    (x, y, z) => {
      const r = Math.hypot(x, y - 3.35),
        d = f(x, y);
      if ((z > 0.42 && r < 0.47) || (r < 0.5 && z < 0.4 && z > 0.2)) return [0.03, 0.02, 0.015, 0];
      if (Math.abs(z) < 0.44) return [...C.bass, S.varnish];
      if (z > 0 && r < 0.72 && r > 0.52)
        return [...(Math.sin(Math.atan2(y - 3.35, x) * 18) > 0 ? C.black : C.red), S.varnish];
      if (Math.abs(d + 0.07) < 0.05) return [...C.black, S.varnish];
      return [...(z > 0 ? C.pale : C.bass), S.varnish];
    },
  );
  o.board(0, 7.0, 0.52, 0.27, 3.6, 0.09, C.black, S.ebony)
    .board(0, 8.2, 0.26, 0.24, 2.3, 0.2, C.wood, S.varnish)
    .board(0, 11.2, 0.3, 0.38, 0.75, 0.11, C.bass, S.varnish)
    .board(0, 1.55, 0.56, 0.62, 0.1, 0.08, C.black, S.ebony);
  for (let i = 0; i < 12; i++)
    o.board(0, 10.45 - 5.6 * (1 - 0.944 ** i) * 1.5, 0.62, 0.26, 0.018, 0.02, C.brass, S.brass);
  for (let k = 0; k < 6; k++)
    o.tube(
      [
        [(k - 2.5) * 0.1, 1.55, 0.68],
        [(k - 2.5) * 0.075, 11.0, 0.7],
      ],
      0.012,
      [0.9, 0.85, 0.7],
      S.brass,
      4,
    );
  for (const s of [-1, 1])
    for (let k = 0; k < 3; k++)
      o.tube(
        [
          [s * 0.38, 10.75 + k * 0.42, 0.3],
          [s * 0.62, 10.75 + k * 0.42, 0.3],
        ],
        [0.05, 0.09],
        C.bone,
        S.paint,
        6,
      );
  return o;
}
/* ---- things on the furniture ---- */
const turned = (o, prof, cell, col, s) => {
  let R = 0,
    Y = 0;
  for (const [r, y] of prof) {
    R = Math.max(R, r);
    Y = Math.max(Y, y);
  }
  const rad = (y) => {
    for (let i = 1; i < prof.length; i++)
      if (y <= prof[i][1]) {
        const [r0, y0] = prof[i - 1],
          [r1, y1] = prof[i],
          t = smooth(0, 1, (y - y0) / (y1 - y0 || 1));
        return mix(r0, r1, t);
      }
    return prof.at(-1)[0];
  };
  return [rad, R, Y];
};
function jug(stop, at, col, h = 4) {
  const o = new Thing('jug', stop),
    P = [
      [0.95, 0],
      [1.45, 0.28],
      [1.62, 0.42],
      [0.8, 0.74],
      [0.98, 1],
    ].map(([r, y]) => [(r * h) / 4, y * h]),
    [rad, R, Y] = turned(o, P);
  o.shape(
    (x, y, z) => {
      const r = Math.hypot(x, z),
        lip = y > Y * 0.8 ? 0.35 * smooth(0.8, 1, y / Y) * smooth(0.3, 1, x / (r || 1)) : 0,
        w = rad(clamp(y, 0, Y)) + lip;
      let d = Math.max(r - w, -y, y - Y) * 0.85;
      d = smax(d, -Math.max(r - w + 0.24, 0.26 - y), 0.04);
      const hx = x + R * 0.72,
        hy = y - Y * 0.6;
      return Math.min(
        d,
        smax(Math.hypot(Math.hypot(hx, hy * 0.8) - Y * 0.25, z) - 0.13, x + rad(clamp(y, 0, Y)) * 0.8, 0.1),
      );
    },
    [-R - Y * 0.22, -0.1, -R - 0.1],
    [R + 0.3, Y + 0.1, R + 0.1],
    0.135,
    (x, y, z) => {
      const r = Math.hypot(x, z);
      return r < rad(clamp(y, 0, Y)) - 0.13 && y > 0.3
        ? [...C.deep, S.glaze]
        : Math.abs(y - Y * 0.56) < 0.14
          ? [...C.ochre, S.glaze]
          : [...(y < Y * 0.1 ? C.pale : col), y < Y * 0.1 ? S.crust : S.glaze];
    },
  );
  return o.turn(at, 2.6);
}
function cup(stop, at, col, yaw = 0) {
  const o = new Thing('cup', stop);
  o.shape(
    (x, y, z) => {
      const r = Math.hypot(x, z),
        w = 0.52 + 0.1 * smooth(0, 0.4, y);
      let d = smax(Math.max(r - w, -y), y - 1.05, 0.05);
      d = smax(d, -Math.max(r - w + 0.13, 0.16 - y), 0.03);
      return Math.min(
        d,
        smax(Math.hypot(Math.hypot(x - 0.68, y - 0.52) - 0.28, z) - 0.065, -(r - w + 0.04), 0.04),
      );
    },
    [-0.75, -0.08, -0.75],
    [1.1, 1.15, 0.75],
    0.065,
    (x, y, z) =>
      Math.hypot(x, z) < 0.46 && y > 0.17
        ? y < 0.8
          ? [0.1, 0.05, 0.03, S.glaze]
          : [...C.cream, S.glaze]
        : [...col, S.glaze],
  );
  return o.turn(at, yaw);
}
function loaf(stop, at, yaw) {
  const o = new Thing('bread', stop),
    cut = (x, z) => {
      let m = 9;
      for (let i = -2; i <= 2; i++) m = Math.min(m, Math.abs(x - i * 0.85 - z * 0.55));
      return m;
    };
  o.board(0, 0.12, 0, 3.0, 0.12, 1.25, C.pale, S.wood);
  o.shape(
    (x, y, z) => {
      const t = 1 - (x / 2.5) ** 2 * 0.55;
      return (
        Math.max(egg(x, y, z, 0, 0.72, 0, 2.45, 0.7 * Math.max(0.4, t), 0.86), 0.22 - y) -
        0.1 * smooth(0.26, 0.05, cut(x, z)) * smooth(0.8, 1.3, y) +
        0.02 * noise(x * 6, y * 6, z * 6)
      );
    },
    [-2.7, 0.15, -1.1],
    [2.7, 1.7, 1.1],
    0.095,
    (x, y, z) => {
      const c = cut(x, z),
        k = smooth(0.8, 1.2, y) * smooth(0.24, 0.08, c),
        n = noise(x * 3, y * 3, z * 3);
      return [
        ...mix3(mix3([0.55, 0.28, 0.1], [0.72, 0.43, 0.17], 0.5 + n), [0.93, 0.8, 0.56], k * 0.9),
        S.crust,
      ];
    },
  );
  return o.turn(at, yaw);
}
function metronome(stop, at, yaw) {
  const o = new Thing('metronome', stop),
    arm = new Thing('arm', stop, 1);
  o.shape(
    (x, y, z) => {
      const w = mix(1.05, 0.42, clamp(y / 3.4));
      let d =
        smax(smax(Math.abs(x) - w, Math.abs(z) - w * 0.82, 0.05), Math.abs(y - 1.75) - 1.72, 0.06) * 0.95;
      return smax(
        d,
        -smax(smax(Math.abs(x) - w * 0.66, w * 0.82 - 0.34 - z, 0.04), Math.abs(y - 1.85) - 1.15, 0.04),
        0.03,
      );
    },
    [-1.2, -0.05, -1.0],
    [1.2, 3.6, 1.0],
    0.085,
    (x, y, z) => {
      const w = mix(1.05, 0.42, clamp(y / 3.4));
      return Math.abs(x) < w * 0.64 && z < w * 0.82 - 0.25 && z > 0 && y > 0.75 && y < 2.95
        ? Math.abs(x) < 0.1 && Math.sin(y * 24) > 0.2
          ? [...C.black, 0]
          : [...C.brass, S.brass]
        : [...C.bass, S.varnish];
    },
  );
  o.board(0, -0.0, 0, 1.18, 0.1, 1.0, C.bass, S.varnish);
  o.turn(at, yaw);
  arm.tube(
    [
      [0, 0.2, 0],
      [0, 3.0, 0],
    ],
    0.035,
    [0.85, 0.85, 0.85],
    S.brass,
    6,
  );
  arm.shape(
    (x, y, z) =>
      smax(
        smax(Math.abs(x) - mix(0.24, 0.14, clamp((y - 1.95) / 0.5)), Math.abs(y - 2.2) - 0.25, 0.04),
        Math.abs(z) - 0.08,
        0.03,
      ),
    [-0.3, 1.85, -0.15],
    [0.3, 2.55, 0.15],
    0.05,
    () => [...C.brass, S.brass],
  );
  arm.turn(o.world([0, 0.75, 0.62]), yaw);
  return [o, arm];
}
function letter(l, stop, at, h, face, side, sx = 1, yaw = 0, deep = 1.05, fat = 0.125) {
  const G = GLYPH[l],
    o = new Thing('letter ' + l, stop),
    w = G[0],
    seg = [],
    W = h * fat;
  for (const s of G[1])
    for (let i = 1; i < s.length; i++)
      seg.push([
        (s[i - 1][0] - w / 2) * h * sx,
        s[i - 1][1] * (h - 2 * W) + W,
        (s[i][0] - w / 2) * h * sx,
        s[i][1] * (h - 2 * W) + W,
      ]);
  const line = (x, y) => {
      let m = 9;
      for (const [ax, ay, bx, by] of seg) {
        const dx = bx - ax,
          dy = by - ay,
          t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1));
        const u = Math.hypot(x - ax - dx * t, y - ay - dy * t);
        if (u < m) m = u;
      }
      return m;
    },
    X = (w / 2) * h * sx + W;
  o.shape(
    (x, y, z) => smax(line(x, y) - W, Math.abs(z) - deep, 0.07),
    [-X - 0.1, -0.15, -deep - 0.12],
    [X + 0.1, h + 0.15, deep + 0.12],
    h * (fat < 0.1 ? 0.0215 : 0.031),
    (x, y, z, nx, ny, nz) => [
      ...(Math.abs(nz) > 0.74 ? face : side),
      S.old,
      1 + Math.max((line(x, y) - W) / (W * 0.7), (Math.abs(z) - deep) / 0.5 - (Math.abs(nz) > 0.74 ? 9 : 0)),
    ],
  );
  o.wide = X * 2;
  return o.turn(at, yaw);
}
function book(stop, at, yaw, [a, b, c], col) {
  const o = new Thing('book', stop);
  o.board(0, b, 0, a, b * 0.16, c, col, S.cloth).board(
    0,
    b * 2 - b * 0.16 + b,
    0,
    a,
    b * 0.16,
    c,
    col,
    S.cloth,
  );
  o.pos.length = 0;
  o.nor.length = 0;
  o.col.length = 0;
  o.prt.length = 0;
  o.idx.length = 0;
  o.F.length = 0;
  o.board(0, b * 0.12, 0, a, b * 0.12, c, col, S.cloth)
    .board(0, b * 1.88, 0, a, b * 0.12, c, col, S.cloth)
    .board(0.05, b, 0, a - 0.1, b * 0.77, c - 0.1, C.cream, S.paper)
    .board(-a + 0.05, b, 0, 0.05, b, c, col, S.cloth)
    .board(-a - 0.005, b, c * 0.4, 0.012, b * 0.5, c * 0.3, C.brass, S.brass);
  return o.turn(at, yaw);
}
function lamp(stop, at, col = C.red, cord = 6) {
  const o = new Thing('lamp', stop);
  o.shape(
    (x, y, z) => {
      const r = Math.hypot(x, z),
        w = mix(2.0, 0.38, smooth(0, 1.7, y) ** 0.8);
      let d = Math.max(Math.abs(r - w) - 0.11, Math.abs(y - 0.85) - 0.85);
      return Math.min(d * 0.7, ball(x, y, z, 0, 0.55, 0, 0.48));
    },
    [-2.3, -0.15, -2.3],
    [2.3, 1.9, 2.3],
    0.115,
    (x, y, z) => {
      const r = Math.hypot(x, z),
        w = mix(2.0, 0.38, smooth(0, 1.7, y) ** 0.8);
      return r < 0.56 && y < 1.1
        ? [1, 0.8, 0.48, S.light]
        : r < w
          ? [1, 0.84, 0.58, S.glaze]
          : [...col, S.glaze];
    },
  );
  o.tube(
    [
      [0, 1.7, 0],
      [0, 1.7 + cord, 0],
    ],
    0.04,
    C.black,
    0,
    5,
  );
  return o.turn(at);
}
function chair(stop, at, yaw, col = C.wood) {
  const o = new Thing('chair', stop);
  o.board(0, 4.4, 0, 2.05, 0.16, 2.0, C.ochre, S.cloth, 0.12);
  for (const [x, z] of [
    [-1.8, 1.75],
    [1.8, 1.75],
  ])
    o.board(x, 2.15, z, 0.15, 2.15, 0.15, col, S.varnish);
  for (const x of [-1.8, 1.8]) o.board(x, 4.7, -1.85, 0.16, 4.7, 0.15, col, S.varnish);
  for (const y of [6.3, 7.7, 9.0]) o.board(0, y, -1.85, 1.75, y > 8.5 ? 0.42 : 0.2, 0.11, col, S.varnish);
  o.board(0, 1.7, 1.75, 1.7, 0.11, 0.08, col, S.varnish).board(
    0,
    1.7,
    -1.85,
    1.7,
    0.11,
    0.08,
    col,
    S.varnish,
  );
  return o.turn(at, yaw);
}
function stand(stop, at, yaw, seed) {
  const o = new Thing('stand', stop);
  o.tube(
    [
      [0, 0.9, 0],
      [0, 9.0, 0],
    ],
    0.09,
    C.black,
    S.brass,
    7,
  );
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094 + 0.5;
    o.tube(
      [
        [0, 1.6, 0],
        [Math.cos(a) * 1.9, 0.05, Math.sin(a) * 1.9],
      ],
      0.06,
      C.black,
      S.brass,
      5,
    );
  }
  o.board(0, 10.0, 0.12, 2.5, 1.6, 0.05, C.black, S.brass).board(
    0,
    8.45,
    0.42,
    2.5,
    0.05,
    0.32,
    C.black,
    S.brass,
  );
  o.sheet(
    (u, v) => [
      mix(-2.25, 2.25, u),
      mix(8.55, 11.6, v),
      0.24 +
        0.1 * Math.sin(u * 6.28 + seed) * 0.5 +
        0.12 * Math.abs(u - 0.5) +
        0.25 * smooth(0.8, 1, v) * smooth(0.6, 1, u),
    ],
    10,
    6,
    C.cream,
    S.music,
  );
  o.F.push([
    (x, y, z) => Math.max(Math.abs(x) - 2.3, Math.abs(y - 10) - 1.6, Math.abs(z - 0.25) - 0.1),
    [-2.3, 8.4, 0.1],
    [2.3, 11.6, 0.4],
  ]);
  return o.turn(at, yaw, -0.22);
}
function score(stop, at, yaw, seed, w = 1.7, h = 2.3) {
  const o = new Thing('score', stop);
  o.sheet(
    (u, v) => [
      mix(-w, w, u),
      0.03 + 0.1 * Math.sin(u * 3 + seed) ** 2 + 0.16 * smooth(0.75, 1, u) * smooth(0.7, 1, v),
      mix(h, -h, v),
    ],
    10,
    8,
    C.cream,
    S.music,
  );
  return o.turn(at, yaw);
}
function cards(stop, at, yaw, n = 5) {
  const o = new Thing('cards', stop);
  for (let i = 0; i < n; i++) {
    const a = (i - (n - 1) / 2) * 0.26,
      c = Math.cos(a),
      s = Math.sin(a),
      y = 0.02 + i * 0.018,
      P = (u, v) => {
        const x = u * 0.62,
          z = v * 0.92 - 2.2;
        return [x * c - z * s, y, x * s + z * c];
      };
    o.sheet((u, v) => P(u * 2 - 1, 1 - v * 2), 1, 1, C.cream, S.paper);
    const red = i % 2 ? C.black : C.red;
    for (const [u, v, k] of i % 3
      ? [
          [-0.4, -0.5, 0.2],
          [0.4, 0.5, 0.2],
          [-0.4, 0.5, 0.2],
          [0.4, -0.5, 0.2],
          [0, 0, 0.26],
        ]
      : [
          [0, -0.45, 0.24],
          [0, 0.45, 0.24],
          [0, 0, 0.24],
        ]) {
      const b = o.pos.length / 3;
      for (const [du, dv] of [
        [-1, 0],
        [0, 1],
        [1, 0],
        [0, -1],
      ]) {
        const p = P(u + du * k, v + dv * k * 0.9);
        p[1] += 0.008;
        o.put(p, [0, 1, 0], red, S.paper);
      }
      o.idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
  }
  return o.turn(at, yaw);
}
/* ---- the studio's own ---- */
function bomb(at, s, yaw) {
  const o = new Thing('bomb', 1, 5),
    cx = [0.55, 0.83],
    st = [1.42, 1.8];
  o.shape(
    (x, y, z) => {
      let d = ball(x, y, z, 0, 0, 0, 1);
      const a = x * cx[0] + y * cx[1],
        r = Math.hypot(x - a * cx[0], y - a * cx[1], z);
      d = Math.min(d, smax(r - 0.36, Math.abs(a - 1.08) - 0.2, 0.05));
      return Math.min(
        d,
        bone(x, y, z, 0.68, 1.03, 0, 0.94, 1.44, 0, 0.1, 0.085),
        bone(x, y, z, 0.94, 1.44, 0, 1.24, 1.6, 0, 0.085, 0.08),
        bone(x, y, z, 1.24, 1.6, 0, st[0], st[1], 0, 0.08, 0.07),
      );
    },
    [-1.1, -1.1, -1.1],
    [1.6, 1.95, 1.1],
    0.047,
    (x, y, z) => {
      if (x * cx[0] + y * cx[1] > 1.34) return [0.72, 0.6, 0.42, 0];
      const k = [
        [0.62, 0.5],
        [0.5, 0.36],
        [0.66, 0.3],
        [0.52, 0.12],
        [0.6, 0.06],
        [0.44, -0.1],
      ].map(([u, v]) => [Math.sin(u * 1.1) * Math.cos(v), Math.sin(v), Math.cos(u * 1.1) * Math.cos(v)]);
      for (let i = 0; i < 5; i++)
        if (bone(x, y, z, ...k[i], ...k[i + 1], 0.035, 0.035) < 0.01) return [0.96, 0.94, 0.9, 0];
      return [0.045, 0.048, 0.058, S.ebony];
    },
  );
  o.shape(
    (x, y, z) => {
      x -= st[0];
      y -= st[1];
      let d = 9;
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3;
        d = Math.min(
          d,
          bone(
            x,
            y,
            z,
            -Math.cos(a) * 0.3,
            -Math.sin(a) * 0.3,
            0,
            Math.cos(a) * 0.3,
            Math.sin(a) * 0.3,
            0,
            0.075,
            0.075,
          ),
        );
      }
      return d;
    },
    [st[0] - 0.45, st[1] - 0.45, -0.15],
    [st[0] + 0.45, st[1] + 0.45, 0.15],
    0.05,
    () => [1, 0.5, 0.16, S.light],
  );
  return o.turn(at, yaw, 0, 0, s);
}
// Something put together from pieces: each one a distance and a colour. A spot on it has the colour of the piece it is nearest to
const slab = (x, y, z, a, b, c, r) => {
  const X = Math.abs(x) - a + r,
    Y = Math.abs(y) - b + r,
    Z = Math.abs(z) - c + r;
  return Math.hypot(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(Math.max(X, Y, Z), 0) - r;
};
function pieces(name, list, [lo, hi], cell) {
  const o = new Thing(name, 1, 4);
  o.shape(
    (x, y, z) => {
      let d = 9;
      for (const [f] of list) d = Math.min(d, f(x, y, z, Math.abs(x)));
      return d;
    },
    lo,
    hi,
    cell,
    (x, y, z) => {
      let d = 9,
        c = null;
      for (const [f, q] of list) {
        const e = f(x, y, z, Math.abs(x));
        if (e < d) {
          d = e;
          c = q;
        }
      }
      return typeof c === 'function' ? c(x, y, z) : c;
    },
  );
  return o;
}
// a face: a pale edge, a dark screen, two bars of light
const face = (shell, pale, w, h, y0) => (x, y, z) => {
  const Y = y - y0,
    m = Math.abs(x);
  if (z < 0.08 || m > w || Math.abs(Y) > h) return shell;
  if (m > w * 0.88 || Math.abs(Y) > h * 0.84) return pale;
  return Math.abs(m - w * 0.42) < w * 0.12 && Math.abs(Y) < h * 0.46
    ? [0.75, 1, 0.8, S.light]
    : [0.02, 0.025, 0.04, S.ebony];
};
function botch(at, s, yaw) {
  const shell = [0.9, 0.44, 0.13, 0],
    pale = [1, 0.7, 0.36, 0],
    dark = [0.5, 0.22, 0.09, 0],
    lamp = [0.75, 1, 0.8, S.light];
  return pieces(
    'crew',
    [
      [
        (x, y, z) => slab(x, y - 0.31, z, 0.21, 0.165, 0.165, 0.085),
        (x, y, z) => (z > 0.1 && Math.hypot(x / 0.12, (y - 0.31) / 0.12) < 1 ? [1, 0.82, 0.52, 0] : shell),
      ],
      [(x, y, z) => slab(x, y - 0.75, z - 0.01, 0.37, 0.28, 0.27, 0.11), face(shell, pale, 0.29, 0.2, 0.75)],
      [(x, y, z, m) => egg(m, y, z, 0.39, 0.74, 0, 0.055, 0.11, 0.11), dark],
      [(x, y, z, m) => bone(m, y, z, 0.11, 0.07, 0, 0.11, 0.2, 0, 0.055, 0.055), dark],
      [(x, y, z, m) => slab(m - 0.12, y - 0.05, z - 0.04, 0.095, 0.055, 0.135, 0.045), shell],
      [(x, y, z) => bone(x, y, z, 0.21, 0.42, 0, 0.4, 0.56, 0.04, 0.052, 0.05), dark],
      [(x, y, z) => bone(x, y, z, -0.21, 0.42, 0, -0.31, 0.22, 0.03, 0.052, 0.05), dark],
      [(x, y, z) => Math.hypot(x - 0.45, y - 0.61, z - 0.05) - 0.078, pale],
      [(x, y, z) => Math.hypot(x + 0.33, y - 0.18, z - 0.04) - 0.078, pale],
      [(x, y, z) => bone(x, y, z, -0.12, 1.0, 0, -0.17, 1.13, 0, 0.024, 0.022), dark],
      [(x, y, z) => slab(x + 0.175, y - 1.17, z, 0.052, 0.052, 0.052, 0.014), lamp],
    ],
    [
      [-0.55, -0.06, -0.36],
      [0.58, 1.28, 0.38],
    ],
    0.0235,
  ).turn(at, yaw, 0, 0, s);
}
function dog(at, s, yaw) {
  const shell = [0.76, 0.77, 0.66, 0],
    pale = [0.96, 0.93, 0.8, 0],
    coat = [0.1, 0.32, 0.34, 0],
    red = [0.9, 0.42, 0.12, 0];
  return pieces(
    'crew',
    [
      [
        (x, y, z) =>
          smin(
            egg(x, y, z, 0, 0.24, -0.1, 0.17, 0.2, 0.2),
            bone(x, y, z, 0, 0.28, -0.02, 0, 0.5, 0.08, 0.115, 0.115),
            0.1,
          ),
        coat,
      ],
      [(x, y, z, m) => bone(m, y, z, 0.09, 0.44, 0.12, 0.1, 0.05, 0.2, 0.048, 0.048), shell],
      [(x, y, z, m) => slab(m - 0.1, y - 0.035, z - 0.24, 0.06, 0.04, 0.09, 0.03), pale],
      [(x, y, z, m) => bone(m, y, z, 0.15, 0.05, -0.16, 0.16, 0.05, 0.06, 0.055, 0.055), shell],
      [(x, y, z) => Math.max(Math.hypot(x, z - 0.09) - 0.14, Math.abs(y - 0.575) - 0.036), red],
      [(x, y, z) => slab(x, y - 0.8, z - 0.1, 0.2, 0.165, 0.18, 0.07), face(shell, pale, 0.15, 0.1, 0.815)],
      [(x, y, z) => slab(x, y - 0.725, z - 0.32, 0.085, 0.058, 0.1, 0.04), pale],
      [(x, y, z) => egg(x, y, z, 0, 0.765, 0.42, 0.04, 0.032, 0.032), coat],
      [(x, y, z, m) => slab(m - 0.215, y - 0.75, z - 0.03, 0.034, 0.13, 0.07, 0.025), coat],
      [(x, y, z) => bone(x, y, z, 0, 0.14, -0.26, 0.05, 0.3, -0.42, 0.03, 0.028), coat],
      [(x, y, z) => bone(x, y, z, 0.05, 0.3, -0.42, 0.1, 0.52, -0.4, 0.028, 0.045), [0.75, 1, 0.8, 0]],
    ],
    [
      [-0.32, -0.06, -0.54],
      [0.32, 1.05, 0.5],
    ],
    0.0225,
  ).turn(at, yaw, 0, 0, s);
}
function tile(l, at, c, s, yaw) {
  const G = GLYPH[l],
    w = G[0],
    seg = [];
  for (const q of G[1]) for (let i = 1; i < q.length; i++) seg.push([q[i - 1], q[i]]);
  const line = (x, y) => {
      let m = 9;
      for (const [a, b] of seg) {
        const ax = (a[0] - w / 2) * 0.56,
          ay = (a[1] - 0.5) * 0.56,
          dx = (b[0] - a[0]) * 0.56,
          dy = (b[1] - a[1]) * 0.56,
          t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1));
        m = Math.min(m, Math.hypot(x - ax - dx * t, y - ay - dy * t));
      }
      return m;
    },
    o = new Thing('tile', 1, 6),
    bx = (x, y, z) => {
      const X = Math.abs(x) - 0.4,
        Y = Math.abs(y) - 0.4,
        Z = Math.abs(z) - 0.08;
      return (
        Math.hypot(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(Math.max(X, Y, Z), 0) - 0.1
      );
    };
  o.shape(
    (x, y, z) => Math.min(bx(x, y, z), smax(line(x, y) - 0.065, Math.abs(z - 0.17) - 0.035, 0.02)),
    [-0.56, -0.56, -0.24],
    [0.56, 0.56, 0.28],
    0.036,
    (x, y, z) => [...c, S.tile, z > 0.06 ? line(x, y) * 3 : 1],
  );
  return o.turn(at, yaw, 0, 0, s);
}

/* ---- the room, put together. name: two rows of letters ---- */
const TYPE = (n) =>
    n
      ? { sx: 0.455, H: [7.7, 7.3], gap: 0.12, fat: 0.074, base: 17.34 }
      : { sx: 0.92, H: [5.9, 5.5], gap: 0.72, fat: 0.125, base: 15.44 },
  wideOf = (l, h, T) => GLYPH[l][0] * h * T.sx + h * T.fat * 2;
export const rowWide = (rows, narrow) => {
  const T = TYPE(narrow);
  return Math.max(
    ...rows.map(
      (row, k) => [...row].reduce((a, l) => a + wideOf(l, T.H[k] ?? T.H[1], T), 0) + T.gap * (row.length - 1),
    ),
  );
};
export function furnish(rows, word, narrow) {
  const L = [],
    add = (...o) => {
      for (const x of o.flat()) L.push(x);
      return o[0];
    },
    r = rng(31);
  // 0: a dresser with the name on its two shelves
  {
    const o = add(new Thing('dresser', 0)),
      g = C.deep,
      w = narrow ? 11.6 : 17.2,
      y1 = narrow ? 17.05 : 15.15,
      y2 = narrow ? 25.9 : 22.2;
    o.axis = 0;
    o.board(0, 8.6, -21.6, w, 0.32, 3.2, C.wood, S.varnish)
      .board(0, 4.4, -21.6, w - 0.5, 4.0, 2.8, g, S.paint)
      .board(0, y1, -22.7, w - 0.5, 0.28, 2.0, C.wood, S.varnish)
      .board(0, (8.9 + y1) / 2, -24.6, w - 0.4, (y1 - 8.9) / 2, 0.15, g, S.paint)
      .board(0, (y1 + y2) / 2, -24.7, w - 0.4, (y2 - y1) / 2, 0.1, g, S.paint)
      .board(0, y2, -23.2, w, 0.3, 1.5, g, S.paint);
    o.axis = 1;
    for (const s of [-1, 1])
      o.board(s * (w - 0.45), (8.9 + y2) / 2, -23.1, 0.26, (y2 - 8.9) / 2, 1.55, g, S.paint);
    o.board(0, 0.35, -21.6, w - 0.8, 0.35, 2.6, C.black, S.paint);
    const n = narrow ? 2 : 4;
    for (let i = 0; i < n; i++) {
      const x = mix(-w + 0.5, w - 0.5, (i + 0.5) / n),
        h = (w - 0.5) / n - 0.22;
      o.board(x, 4.5, -18.75, h, 3.4, 0.12, g, S.paint).board(
        x,
        4.5,
        -18.62,
        h - 0.6,
        2.8,
        0.05,
        [0.17, 0.37, 0.295],
        S.paint,
      );
      o.shape(
        (a, b, c) => ball(a, b, c, x + (i % 2 ? -1 : 1) * (h - 0.35), 4.9, -18.4, 0.2),
        [x - h - 0.3, 4.6, -18.7],
        [x + h + 0.3, 5.2, -18.1],
        0.08,
        () => [...C.brass, S.brass],
      );
    }
    o.turn([0, 0, 0]);
  }
  const T0 = TYPE(narrow),
    { sx, H, gap, base, fat } = T0,
    sides = [C.red, C.ochre, C.blue, C.red, C.ochre, C.red];
  rows.forEach((row, k) => {
    const h = H[k],
      wide = [...row].map((l) => wideOf(l, h, T0)),
      all = wide.reduce((a, b) => a + b, 0) + gap * (row.length - 1);
    let x = -all / 2;
    [...row].forEach((l, i) => {
      add(
        letter(
          l,
          0,
          [x + wide[i] / 2, k ? 8.93 : base, k ? -20.4 : -22.1],
          h,
          C.bone,
          sides[(i + k * 2) % 6],
          sx,
          (r() - 0.5) * 0.1,
          1.05,
          fat,
        ),
      );
      x += wide[i] + gap;
    });
    void all;
  });
  if (!narrow) {
    add(
      jug(0, [-14.0, 8.93, -21.6], C.green, 4.6),
      cup(0, [-11.2, 8.93, -19.9], C.red, -0.6),
      loaf(0, [13.4, 8.93, -20.2], 0.32),
    );
    add(...metronome(0, [11.5, 8.93, -22.9], -0.25));
    add(cards(0, [-11.6, 8.94, -19.2], 0.2));
  }
  add(
    viol('cello', 0, {}).turn(
      narrow ? [-12.8, 0, -17.2] : [-19.8, 0, -17.6],
      0.24,
      -0.13,
      narrow ? 0.05 : 0.09,
      narrow ? 0.95 : 1.12,
    ),
  );
  add(
    viol('bass', 0, {
      H: 10.6,
      lo: 3.25,
      up: 2.4,
      wa: 1.75,
      T: 0.52,
      neck: 8.0,
      col: C.bass,
      base: 1.6,
      cell: 0.15,
    }).turn(narrow ? [13.6, 0, -18.4] : [20.4, 0, -18.0], -0.28, -0.12, -0.07, narrow ? 0.95 : 1.04),
  );
  {
    const b = bow('bow', 0, 8);
    b.turn(narrow ? [-15.5, 6.2, -14.9] : [-23.2, 6.9, -14.7], 0.2, 0, -0.06, 1);
    add(b);
  }
  add(guitar(0).turn(narrow ? [0, 1.0, -16.6] : [6.2, 0.2, -16.2], 0.12, -0.17, 0.1, 0.98));
  add(chair(0, [-7.6, 0, -13.0], 2.6), score(0, [-7.6, 4.62, -13.0], 2.3, 1));
  add(lamp(0, [narrow ? 0 : 2, 25.2, -15.5], C.red, 3));
  // 1: a round table by the window: the studio
  {
    const o = add(new Thing('table', 1));
    o.shape(
      (x, y, z) => smax(Math.hypot(x, z) - 5.6, Math.abs(y - 7.2) - 0.24, 0.12),
      [-5.8, 6.8, -5.8],
      [5.8, 7.6, 5.8],
      0.21,
      () => [...C.wood, S.varnish],
    );
    o.shape(
      (x, y, z) => {
        const R = Math.hypot(x, z);
        let d = R - 0.5 - 0.35 * smooth(0.3, 0, Math.abs(y - 4.4)) - 0.25 * Math.sin(y * 1.4) ** 2;
        d = smax(d, Math.abs(y - 3.9) - 3.1, 0.1);
        return Math.min(d * 0.7, smax(R - 2.9 + y * 1.6, Math.abs(y - 0.5) - 0.5, 0.12) * 0.6);
      },
      [-3.1, -0.05, -3.1],
      [3.1, 7.05, 3.1],
      0.16,
      () => [...C.wood, S.varnish],
    );
    o.sheet(
      (u, v) => {
        const a = u * 6.2832,
          q = v * 6.9,
          d = Math.max(0, q - 5.62),
          w = 0.22 * Math.sin(a * 11) * clamp(d);
        return [
          Math.cos(a) * (Math.min(q, 5.68) + w),
          7.5 - d * 1.35 + 0.012 * (1 - v),
          Math.sin(a) * (Math.min(q, 5.68) + w),
        ];
      },
      110,
      12,
      C.cream,
      S.check,
    );
    o.turn([-20, 0, 4]);
  }
  add(
    bomb(narrow ? [-21.8, 9.45, 1.9] : [-21.4, 9.45, 2.2], 1.85, 1.35),
    botch(narrow ? [-21.9, 7.5, 6.9] : [-19.0, 7.5, 7.9], 2.45, narrow ? 1.5 : 1.75),
    dog(narrow ? [-20.9, 7.5, 9.1] : [-18.2, 7.5, 10.2], 2.2, narrow ? 1.9 : 2.1),
  );
  const apart = Math.min(1, 5 / Math.max(1, word.length)); // five blocks at full size, or more of them smaller
  [...word].forEach((l, i) =>
    add(
      tile(
        l,
        [-16.9 - Math.abs(i * apart - 2) * 0.12, 7.57 + 0.64 * apart, 5.75 - i * 1.46 * apart],
        [C.cream, C.red, [0.55, 0.7, 0.5], C.ochre, C.cream][i % 5],
        1.28 * apart,
        1.5708 + (r() - 0.5) * 0.16,
      ),
    ),
  );
  add(
    jug(1, [-23.4, 7.5, -0.2], C.blue, 3.6),
    chair(1, [-23.6, 0, 11.4], 2.4),
    cup(1, [-17.7, 7.5, -1.2], C.green, 1),
    lamp(1, [-20, 22.6, 4], C.ochre, 6),
  );
  // the window it stands at, and its curtains
  {
    const o = add(new Thing('window', 1));
    const { z0, z1, y0, y1 } = WIN,
      zc = (z0 + z1) / 2,
      yc = (y0 + y1) / 2,
      a = (z1 - z0) / 2,
      b = (y1 - y0) / 2,
      X = -30;
    for (const z of [z0, z1]) o.board(X, yc, z, 0.5, b + 0.35, 0.35, C.cream, S.paint);
    for (const y of [y0, y1]) o.board(X, y, zc, 0.5, 0.35, a + 0.35, C.cream, S.paint);
    for (const z of [zc - a / 3, zc + a / 3]) o.board(X, yc, z, 0.22, b, 0.16, C.cream, S.paint);
    for (const y of [yc - b * 0.05]) o.board(X, y, zc, 0.24, 0.17, a, C.cream, S.paint);
    o.board(X + 0.9, y0 - 0.45, zc, 1.3, 0.16, a + 1, C.cream, S.paint);
    o.turn([0, 0, 0]);
    for (const s of [-1, 1]) {
      const c = add(new Thing('curtain', 1, 3));
      c.sheet(
        (u, v) => {
          const k = (s > 0 ? z1 : z0) + s * mix(-1.6, 3.2, u);
          return [X + 1.5 + 0.42 * Math.sin(u * 27) * mix(0.5, 1, 1 - v), mix(0.8, 26.6, v), k];
        },
        56,
        10,
        C.red,
        S.cloth,
      );
      c.F.push([
        (x, y, z) =>
          Math.max(Math.abs(x - X - 1.5) - 0.4, Math.abs(z - (s > 0 ? z1 + 0.8 : z0 - 0.8)) - 2.4, 0),
        [X + 1, 0.8, s > 0 ? z1 - 1.6 : z0 - 3.2],
        [X + 2, 26.6, s > 0 ? z1 + 3.2 : z0 + 1.6],
      ]);
      c.pivot = [0, 26.6, 0];
      c.turn([0, 0, 0]);
      const rail = o;
      void rail;
    }
    add(
      new Thing('rail', 1)
        .tube(
          [
            [X + 1.5, 26.8, z0 - 4],
            [X + 1.5, 26.8, z1 + 4],
          ],
          0.16,
          C.brass,
          S.brass,
          8,
        )
        .turn([0, 0, 0]),
    );
  }
  add(
    new Thing('sky', 1)
      .sheet((u, v) => [-58, mix(-30, 70, v), mix(70, -70, u)], 2, 2, C.bone, 15)
      .turn([0, 0, 0]),
  );
  // 2: three music stands and a microphone: talks
  add(
    stand(2, [15.2, 0, -8.6], -1.15, 1),
    stand(2, [16.6, 0, -2.2], -1.45, 2.4),
    stand(2, [15.4, 0, 4.4], -1.85, 4),
    chair(2, [21.5, 0, -7.4], -1.2),
    chair(2, [22.4, 0, 0.4], -1.5),
    chair(2, [21.6, 0, 7.6], -1.9),
  );
  {
    const o = add(new Thing('microphone', 2));
    o.tube(
      [
        [0, 0.2, 0],
        [0, 12.4, 0],
      ],
      0.1,
      C.brass,
      S.brass,
      8,
    );
    o.shape(
      (x, y, z) => smax(Math.hypot(x, z) - 1.5 + y * 0.9, Math.abs(y - 0.2) - 0.22, 0.08),
      [-1.6, -0.05, -1.6],
      [1.6, 0.5, 1.6],
      0.1,
      () => [...C.black, S.ebony],
    );
    o.shape(
      (x, y, z) => smax(smax(Math.abs(x) - 0.72, Math.abs(z) - 0.42, 0.28), Math.abs(y - 13.5) - 1.15, 0.4),
      [-0.85, 12.2, -0.55],
      [0.85, 14.8, 0.55],
      0.075,
      (x, y, z) =>
        Math.abs(x) < 0.5 && Math.abs(z) > 0.3 && Math.sin(y * 17) > 0.1
          ? [0.04, 0.04, 0.04, 0]
          : Math.abs(y - 13.4) < 0.12
            ? [...C.red, 0]
            : [0.78, 0.74, 0.66, S.brass],
    );
    o.turn([9.4, 0, -4.6], -1.2);
  }
  add(viol('cello', 2, {}).turn([25.4, 0, -3.4], -1.5, -0.16, 0.04, 1.1));
  add(lamp(2, [17, 21.4, -2], C.green, 7));
  {
    const o = add(new Thing('picture', 2));
    o.board(29.6, 17.6, -2, 0.22, 4.4, 5.6, C.black, S.varnish)
      .board(29.42, 17.6, -2, 0.12, 3.9, 5.1, C.bone, S.paper)
      .board(29.28, 17.0, -3.2, 0.06, 2.1, 1.5, C.red, S.paint)
      .board(29.26, 18.2, -0.6, 0.06, 1.2, 2.2, C.black, S.paint)
      .board(29.24, 16.4, 0.9, 0.06, 1.6, 0.5, C.ochre, S.paint);
    o.turn([0, 0, 0]);
  }
  // 3: a desk against the near wall: the day job
  {
    const o = add(new Thing('desk', 3));
    o.axis = 0;
    o.board(10, 7.2, 21.6, 8.4, 0.28, 3.2, C.wood, S.varnish);
    o.axis = 1;
    for (const x of [2.2, 17.8])
      for (const z of [18.9, 24.2]) o.board(x, 3.5, z, 0.22, 3.5, 0.22, C.wood, S.varnish);
    o.board(15.2, 5.2, 21.6, 2.4, 1.7, 2.7, C.deep, S.paint).board(
      15.2,
      5.2,
      18.86,
      2.2,
      1.5,
      0.06,
      [0.17, 0.37, 0.295],
      S.paint,
    );
    o.turn([0, 0, 0]);
    const p = add(new Thing('laptop', 3));
    p.board(0, 0.12, 0, 2.5, 0.11, 1.7, [0.55, 0.55, 0.55], S.brass);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 11; i++)
        p.board(-2.0 + i * 0.4, 0.25, 0.75 - j * 0.38 + -0.6 + 0.6, 0.16, 0.03, 0.14, C.black, 0, 0.02);
    p.board(0, 1.85, 1.95, 2.5, 1.62, 0.07, [0.5, 0.5, 0.5], S.brass).board(
      0,
      1.88,
      1.87,
      2.32,
      1.44,
      0.02,
      [0.93, 0.96, 0.9],
      S.print,
    );
    p.turn([8.2, 7.5, 21.2], -0.12);
    const a = add(new Thing('desk lamp', 3));
    a.shape(
      (x, y, z) => smax(Math.hypot(x, z) - 1.15, Math.abs(y - 0.14) - 0.14, 0.06),
      [-1.3, -0.05, -1.3],
      [1.3, 0.4, 1.3],
      0.09,
      () => [...C.black, S.ebony],
    );
    a.tube(
      [
        [0, 0.2, 0],
        [-0.9, 3.4, 0.2],
        [1.2, 6.0, 0],
      ],
      0.09,
      C.brass,
      S.brass,
      7,
    );
    a.shape(
      (x, y, z) => {
        const u = x - 1.7,
          v = y - 5.6,
          k = u * 0.82 - v * 0.57,
          q = Math.hypot(u * 0.57 + v * 0.82, z),
          w = mix(0.35, 1.25, smooth(-0.5, 1.0, k));
        return Math.min(
          Math.max(Math.abs(q - w) - 0.1, Math.abs(k - 0.25) - 0.85) * 0.7,
          ball(k, q, 0, 0.45, 0, 0, 0.36),
        );
      },
      [0.2, 3.9, -1.5],
      [3.6, 7.3, 1.5],
      0.1,
      (x, y, z) => {
        const u = x - 1.7,
          v = y - 5.6,
          k = u * 0.82 - v * 0.57,
          q = Math.hypot(u * 0.57 + v * 0.82, z);
        return Math.hypot(k - 0.45, q) < 0.42
          ? [1, 0.8, 0.48, S.light]
          : q < mix(0.35, 1.25, smooth(-0.5, 1, k))
            ? [1, 0.84, 0.58, S.glaze]
            : [...C.red, S.glaze];
      },
    );
    a.turn([3.4, 7.48, 23.2], 0.5);
    add(
      cup(3, [13.0, 7.48, 20.2], C.ochre, 0.8),
      book(3, [15.6, 7.48, 22.4], 0.3, [1.9, 0.32, 1.4], C.red),
      book(3, [15.5, 8.12, 22.3], -0.15, [1.7, 0.28, 1.3], C.green),
      score(3, [11.9, 7.5, 22.2], 0.5, 3, 1.3, 1.7),
      chair(3, [8.6, 0, 15.8], 0.2),
    );
    {
      const g = add(new Thing('glass', 3));
      g.shape(
        (x, y, z) =>
          Math.min(
            Math.max(Math.abs(Math.hypot(x, y - 1.1) - 1.05) - 0.1, Math.abs(z) - 0.13),
            bone(x, y, z, 0.75, 0.35, 0, 2.3, -1.2, 0, 0.13, 0.17),
          ),
        [-1.3, -1.5, -0.3],
        [2.6, 2.4, 0.3],
        0.075,
        (x, y) => (Math.hypot(x, y - 1.1) < 1.3 ? [...C.brass, S.brass] : [...C.black, S.ebony]),
      );
      g.turn([14.7, 8.88, 20.9], 0.4, -1.35);
    }
  }
  // 4: an upright piano with books and papers: writing
  {
    const o = add(new Thing('piano', 4));
    const X = 26.6,
      z = 14.6;
    o.board(X + 1.4, 6.2, z, 1.9, 6.2, 7.4, [0.44, 0.2, 0.09], S.varnish, 0.12)
      .board(X - 1.4, 6.35, z, 1.9, 0.35, 7.4, [0.44, 0.2, 0.09], S.varnish, 0.1)
      .board(X + 1.2, 12.6, z, 2.3, 0.22, 7.7, [0.44, 0.2, 0.09], S.varnish, 0.08);
    for (const s of [-1, 1])
      o.board(X - 1.4, 7.1, z + s * 7.05, 1.9, 0.6, 0.35, [0.44, 0.2, 0.09], S.varnish, 0.1).board(
        X - 2.7,
        3.0,
        z + s * 6.8,
        0.35,
        3.0,
        0.35,
        [0.44, 0.2, 0.09],
        S.varnish,
        0.1,
      );
    for (let i = 0; i < 36; i++)
      o.board(X - 1.65, 6.92, z - 6.55 + i * 0.374, 1.35, 0.22, 0.178, C.cream, S.glaze, 0.03);
    for (let i = 0; i < 35; i++)
      if (![2, 6].includes(i % 7))
        o.board(X - 1.15, 7.22, z - 6.36 + i * 0.374, 0.85, 0.2, 0.1, C.black, S.ebony, 0.03);
    o.board(X - 0.7, 9.4, z, 0.1, 1.5, 3.6, [0.44, 0.2, 0.09], S.varnish, 0.05).board(
      X - 0.95,
      7.95,
      z,
      0.35,
      0.06,
      3.6,
      [0.44, 0.2, 0.09],
      S.varnish,
      0.03,
    );
    o.turn([0, 0, 0]);
    const pg = add(new Thing('music', 4));
    for (const s of [-1, 1])
      pg.sheet(
        (u, v) => [
          X - 1.12 + 0.1 * v - 0.14 * Math.sin(u * 3.1),
          mix(8.05, 11.4, v),
          z + s * mix(0.02, 2.5, s > 0 ? 1 - u : u),
        ],
        8,
        5,
        C.cream,
        S.music,
      );
    pg.turn([0, 0, 0]);
    const cs = [C.red, C.ochre, C.green, C.bone, C.blue];
    let y = 12.82;
    for (let i = 0; i < 5; i++) {
      const h = 0.3 + 0.1 * (i % 3) * 0.5;
      add(
        book(
          4,
          [27.4, y, 10.4 + (r() - 0.5) * 0.3],
          1.5 + (r() - 0.5) * 0.5,
          [1.75 - i * 0.1, h, 1.25 - i * 0.06],
          cs[i],
        ),
      );
      y += h * 2;
    }
    add(
      cup(4, [27.0, 12.82, 13.4], C.red, 2),
      jug(4, [27.8, 12.82, 18.6], C.ochre, 3.3),
      score(4, [27.2, 12.84, 15.8], 1.2, 5, 1.3, 1.8),
    );
    add(...metronome(4, [27.6, 12.92, 21.0], -1.5));
    {
      const s = add(new Thing('stool', 4));
      s.shape(
        (x, y, z) => smax(Math.hypot(x, z) - 1.9, Math.abs(y - 4.9) - 0.42, 0.25),
        [-2.1, 4.3, -2.1],
        [2.1, 5.5, 2.1],
        0.14,
        (x, y) => (y > 4.7 ? [...C.green, S.cloth] : [...C.black, S.ebony]),
      );
      s.tube(
        [
          [0, 4.6, 0],
          [0, 1.2, 0],
        ],
        0.22,
        C.black,
        S.ebony,
        8,
      );
      for (let i = 0; i < 4; i++) {
        const a = i * 1.571 + 0.4;
        s.tube(
          [
            [0, 1.6, 0],
            [Math.cos(a) * 1.6, 0.12, Math.sin(a) * 1.6],
          ],
          0.15,
          C.black,
          S.ebony,
          6,
        );
      }
      s.turn([20.6, 0, 14.4]);
    }
    add(lamp(4, [23, 20.6, 15], C.red, 7));
  }
  // 5: the door, coats, and the light on the stairs: elsewhere
  {
    const X = -12,
      Z = 25,
      o = add(new Thing('door frame', 5));
    o.board(X - 4.6, 10.4, Z, 0.5, 10.4, 0.5, C.cream, S.paint)
      .board(X + 4.6, 10.4, Z, 0.5, 10.4, 0.5, C.cream, S.paint)
      .board(X, 21.2, Z, 5.1, 0.5, 0.5, C.cream, S.paint);
    o.turn([0, 0, 0]);
    const d = add(new Thing('door', 5, 7));
    d.board(4.1, 10.3, 0, 4.1, 10.3, 0.22, C.red, S.paint);
    for (const y of [4.6, 11.6, 17.4])
      for (const x of [2.2, 6.0]) {
        const h = y > 15 ? 1.9 : y > 9 ? 3.4 : 2.7;
        d.board(x, y, 0.2, 1.45, h, 0.06, [0.68, 0.11, 0.07], S.paint).board(
          x,
          y,
          -0.2,
          1.45,
          h,
          0.06,
          [0.68, 0.11, 0.07],
          S.paint,
        );
      }
    d.shape(
      (x, y, z) =>
        Math.min(
          ball(x, y, z, 7.5, 9.4, 0.55, 0.3),
          ball(x, y, z, 7.5, 9.4, -0.55, 0.3),
          bone(x, y, z, 7.5, 9.4, -0.5, 7.5, 9.4, 0.5, 0.1, 0.1),
        ),
      [7.1, 9.0, -0.9],
      [7.9, 9.8, 0.9],
      0.08,
      () => [...C.brass, S.brass],
    );
    d.turn([X - 4.1, 0.1, Z - 0.2], 0.95);
    const c = add(new Thing('coats', 5));
    c.axis = 0;
    c.board(1.6, 15.2, 24.6, 5.0, 0.4, 0.22, C.wood, S.varnish);
    c.axis = 1;
    [
      [-1.8, C.ochre, 8.6],
      [1.4, C.green, 10.0],
      [4.6, C.black, 7.4],
    ].forEach(([x, col, len], i) => {
      c.tube(
        [
          [x, 15.2, 24.4],
          [x, 15.0, 23.6],
          [x, 15.5, 23.3],
        ],
        0.09,
        C.brass,
        S.brass,
        6,
      );
      c.shape(
        (a, b, q) => {
          const v = (15.1 - b) / len,
            w = mix(0.5, 1.45, smooth(0, 0.22, v)) * mix(1, 1.25, v),
            k = Math.sin((a - x) * 4.2 + i * 2 + v * 1.5) * 0.13 * smooth(0.1, 0.8, v),
            arm = bone(Math.abs(a - x), b, q, 1.15, 13.6, 23.7, 1.62, 15.1 - len * 0.72, 23.5, 0.42, 0.34);
          return (
            smin(
              smax(
                smax(Math.abs(a - x) - w, Math.abs(q - 23.75) - 0.52 - k, 0.35),
                Math.abs(b - 15.1 + len / 2) - len / 2,
                0.2,
              ),
              arm,
              0.2,
            ) * 0.85
          );
        },
        [x - 2.2, 14.9 - len, 22.8],
        [x + 2.2, 15.4, 24.6],
        0.15,
        (a, b) => (Math.abs(a - x) < 0.05 ? [...col.map((v) => v * 0.4), S.cloth] : [...col, S.cloth]),
      );
    });
    c.shape(
      (a, b, q) =>
        Math.min(
          smax(Math.hypot(a - 4.6, q - 23.3) - 1.6, Math.abs(b - 15.9) - 0.07, 0.05),
          smax(Math.hypot(a - 4.6, q - 23.3) - 0.95 + 0.12 * (b - 16), Math.abs(b - 16.6) - 0.75, 0.2),
        ),
      [2.8, 15.7, 21.6],
      [6.4, 17.5, 25],
      0.11,
      (a, b) => (b > 16 && b < 16.35 ? [...C.red, S.cloth] : [...C.black, S.cloth]),
    );
    c.turn([0, 0, 0]);
    const s = add(new Thing('stairs', 5));
    for (let i = 0; i < 9; i++)
      s.board(X - 1, 0.5 + i * 1.7, 30 + i * 2.2, 7, 0.85, 1.3, i % 1 ? C.wood : C.pale, S.wood);
    s.board(X, 12, 52, 12, 14, 0.3, C.bone, S.wall)
      .board(X - 8, 12, 39, 0.3, 14, 14, C.ochre, S.wall)
      .board(X + 8, 12, 39, 0.3, 14, 14, C.ochre, S.wall);
    s.turn([0, 0, 0]);
    {
      const u = add(new Thing('umbrella', 5));
      u.shape(
        (x, y, z) => {
          const r = Math.hypot(x, z),
            a = Math.atan2(z, x);
          return (
            Math.max(
              r -
                mix(0.12, 0.52, smooth(0, 5.4, y)) * (1 - 0.16 * Math.cos(a * 8)) * smooth(7.0, 5.2, y) -
                0.06,
              -y,
              y - 7,
            ) * 0.7
          );
        },
        [-0.7, -0.05, -0.7],
        [0.7, 7.1, 0.7],
        0.09,
        () => [...C.red, S.cloth],
      );
      u.tube(
        [
          [0, 6.6, 0],
          [0, 8.8, 0],
          [0.2, 9.3, 0],
          [0.6, 9.4, 0],
          [0.85, 9.0, 0],
        ],
        0.13,
        C.wood,
        S.varnish,
        7,
      );
      u.turn([-3.6, 0.1, 23.6], 0.3, -0.1, 0.06);
    }
    add(
      chair(5, [2.4, 0, 20.4], 2.9),
      score(5, [2.4, 4.62, 20.4], 0.4, 7),
      lamp(5, [-4, 21.5, 18], C.green, 6),
    );
    {
      const p = new Thing('case', 5);
      p.board(0, 2.0, 0, 3.4, 2.0, 1.1, C.black, S.cloth, 0.2)
        .board(0, 2.0, 0, 3.45, 0.08, 1.14, C.brass, S.brass)
        .board(-1.4, 3.2, 1.14, 0.25, 0.3, 0.06, C.brass, S.brass)
        .board(1.4, 3.2, 1.14, 0.25, 0.3, 0.06, C.brass, S.brass);
      p.tube(
        [
          [-0.8, 4.0, 0],
          [-0.7, 4.45, 0],
          [0.7, 4.45, 0],
          [0.8, 4.0, 0],
        ],
        0.11,
        C.wood,
        S.varnish,
        6,
      );
      p.turn([7.2, 0, 22.6], 0.25);
      add(p);
    }
  }
  // the rug they all stand round, and the room itself
  {
    const o = add(new Thing('rug', -1));
    o.sheet(
      (u, v) => [mix(-13, 13, u), 0.06 + 0.03 * noise(u * 9, 1, v * 7), mix(9, -9, v)],
      24,
      16,
      C.red,
      S.cloth,
    );
    o.turn([-1, 0, 1], 0.06);
  }
  return L;
}
// the shell: walls that can only be seen from the inside, with a hole for the window and one for the door
export function shell() {
  const o = new Thing('shell', -1),
    { x: X, y: Y, z: Z } = ROOM,
    wall = (P, n, col, s, holes = []) => {
      const N = 40,
        b = o.pos.length / 3;
      for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) o.put(P(i / N, j / N), n, col, s);
      for (let j = 0; j < N; j++)
        for (let i = 0; i < N; i++) {
          const p = P((i + 0.5) / N, (j + 0.5) / N);
          void holes;
          const q = b + j * (N + 1) + i;
          o.idx.push(q, q + 1, q + N + 2, q, q + N + 2, q + N + 1);
          void p;
        }
    },
    quad = (a, b, c, d, n, col, s) => {
      const N = 14,
        k = o.pos.length / 3;
      for (let j = 0; j <= N; j++)
        for (let i = 0; i <= N; i++) {
          const u = i / N,
            v = j / N;
          o.put(
            [0, 1, 2].map((q) => mix(mix(a[q], b[q], u), mix(d[q], c[q], u), v)),
            n,
            col,
            s,
          );
          if (i && j) {
            const w = k + j * (N + 1) + i;
            o.idx.push(w - N - 2, w - N - 1, w, w - N - 2, w, w - 1);
          }
        }
    };
  void wall;
  quad([-X, 0, Z], [X, 0, Z], [X, 0, -Z], [-X, 0, -Z], [0, 1, 0], C.wood, S.floor);
  quad([-X, Y, -Z], [X, Y, -Z], [X, Y, Z], [-X, Y, Z], [0, -1, 0], C.bone, S.paint);
  quad([-X, 0, -Z], [X, 0, -Z], [X, Y, -Z], [-X, Y, -Z], [0, 0, 1], C.ochre, S.wall);
  quad([X, 0, -Z], [X, 0, Z], [X, Y, Z], [X, Y, -Z], [-1, 0, 0], C.ochre, S.wall);
  const { z0, z1, y0, y1 } = WIN;
  for (const [a, b, c, d] of [
    [-Z, z0, 0, Y],
    [z1, Z, 0, Y],
    [z0, z1, 0, y0],
    [z0, z1, y1, Y],
  ])
    quad([-X, c, b], [-X, c, a], [-X, d, a], [-X, d, b], [1, 0, 0], C.ochre, S.wall);
  for (const [a, b, c, d] of [
    [-7.4, X, 0, Y],
    [-X, -16.6, 0, Y],
    [-16.6, -7.4, 21, Y],
  ])
    quad([b, c, Z], [a, c, Z], [a, d, Z], [b, d, Z], [0, 0, -1], C.ochre, S.wall);
  return o.turn([0, 0, 0]);
}
// how open each point is to the room: near things darken it
export function shade(some, all = some) {
  const room = (x, y, z, near) => {
    let d = Math.min(
      ROOM.x - Math.abs(x),
      y,
      ROOM.y - y,
      ROOM.z - Math.abs(z) + (z > 24 && x < -7 && x > -17 ? 30 : 0),
    );
    for (const o of near) {
      const e = Math.hypot(x - o.mid[0], y - o.mid[1], z - o.mid[2]) - o.rad;
      if (e < d) d = Math.min(d, e > 0.5 ? e : o.dist(x, y, z));
    }
    return d;
  };
  for (const o of some) {
    if (o.name === 'stairs') continue;
    const near = all.filter(
        (q) =>
          q.F.length &&
          q.name !== 'shell' &&
          Math.hypot(q.mid[0] - o.mid[0], q.mid[1] - o.mid[1], q.mid[2] - o.mid[2]) < q.rad + o.rad + 3.5,
      ),
      R = o.R;
    for (let i = 0; i < o.pos.length; i += 3) {
      const j = (i / 3) * 4,
        w = o.world([o.pos[i], o.pos[i + 1], o.pos[i + 2]]),
        nx = o.nor[j] / 127,
        ny = o.nor[j + 1] / 127,
        nz = o.nor[j + 2] / 127,
        n = [
          R[0] * nx + R[3] * ny + R[6] * nz,
          R[1] * nx + R[4] * ny + R[7] * nz,
          R[2] * nx + R[5] * ny + R[8] * nz,
        ];
      let a = 1;
      for (const [h, k] of [
        [0.35, 0.28],
        [1.1, 0.34],
        [3.2, 0.38],
      ])
        a -= k * (1 - clamp(room(w[0] + n[0] * h, w[1] + n[1] * h, w[2] + n[2] * h, near) / h));
      o.col[j + 3] = 255 * clamp(a, 0.06, 1);
    }
  }
}
export function measure(o) {
  const lo = [1e9, 1e9, 1e9],
    hi = [-1e9, -1e9, -1e9],
    take = (p) => {
      const w = o.world(p);
      for (let k = 0; k < 3; k++) {
        lo[k] = Math.min(lo[k], w[k]);
        hi[k] = Math.max(hi[k], w[k]);
      }
    };
  for (let i = 0; i < o.pos.length; i += 3) take([o.pos[i], o.pos[i + 1], o.pos[i + 2]]);
  for (const [, a, b] of o.todo)
    for (let i = 0; i < 8; i++) take([i & 1 ? a[0] : b[0], i & 2 ? a[1] : b[1], i & 4 ? a[2] : b[2]]);
  o.mid = lo.map((v, k) => (v + hi[k]) / 2);
  o.rad = Math.hypot(...hi.map((v, k) => v - lo[k])) / 2;
  return o;
}

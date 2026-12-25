// The animals, as distance functions: how far any point is from the skin. The same functions carve the mesh,
// shade the folds, comb the hair, and tell the page where you are touching.
import { clamp, mix, smooth, noise } from './kit/shape.js';
import { smin, smax, len, egg, bone, lin, lay } from './sdf.js';
import { leopard, HEAD, CAT } from './leopard.js';
import { zebra, ZEYE } from './zebra.js';

const { sqrt, abs, min, max, sin, cos, atan2, PI } = Math;
export { HEAD, CAT, ZEYE };

/* ---------- the studio's bomb, if it were a pufferfish ---------- */
const puffer = {
  lo: [-1.9, -1.8, -2.3],
  hi: [1.9, 1.8, 1.9],
  cell: 0.034,
  wave: 0.33,
  ao: 0.4,
  hairs: 0,
  grows: 3,
  f(x, y, z) {
    const X = abs(x);
    let d = egg(X, y, z, 1.3, 1.24, 1.3);
    d = smin(d, bone(X, y, z, 0, 0.05, -0.9, 0, 0.1, -1.75, 0.55, 0.16), 0.4); // body and tail root
    d = smin(d, egg(X - 0.55, y + 0.16, z - 0.86, 0.42, 0.36, 0.4), 0.2);
    d = smin(d, egg(X, y + 0.12, z - 1.2, 0.27, 0.2, 0.24), 0.14); // cheeks and mouth
    {
      const m = sqrt(X * X + ((y + 0.1) * 1.35) ** 2),
        t = sqrt((m - 0.145) ** 2 + (z - 1.44) ** 2) - 0.062;
      d = smin(d, t, 0.05);
      d = smax(d, -egg(X, y + 0.1, z - 1.5, 0.12, 0.07, 0.2), 0.03);
    }
    d = smin(d, egg(X - 0.56, y - 0.42, z - 0.92, 0.33, 0.33, 0.28), 0.1);
    d = smax(d, -(len(X - 0.6, y - 0.44, z - 1.02) - 0.275), 0.04);
    return d;
  },
  paint(x, y, z, nx, ny, nz, o) {
    const X = abs(x),
      c = o.c,
      K = lin('#111215');
    c[0] = K[0];
    c[1] = K[1];
    c[2] = K[2];
    const m = sqrt(X * X + ((y + 0.1) * 1.35) ** 2),
      lips = smooth(0.24, 0.19, m) * smooth(1.2, 1.36, z);
    lay(c, lin('#3b3e47'), lips);
    o.rough = mix(0.5, 0.32, lips);
    const e = len(X - 0.6, y - 0.44, z - 1.02);
    o.mask = (1 - lips) * smooth(0.3, 0.42, e);
    o.scale = 1;
    o.w[0] = smooth(-1.1, -1.7, z);
    o.w[1] = smooth(0.55, 0.3, e);
    o.w[2] = smooth(0.7, 0.3, len(X, y + 0.1, z - 1.4));
    o.w[3] = 1;
    const g = o.comb;
    g[0] = 0;
    g[1] = 0;
    g[2] = -1;
    o.hair = 0;
  },
  grain: () => 0,
};

/* ---------- boxfish: five in one go, side by side, a letter on each ---------- */
export const GAP = 3;
const box = {
  lo: [-7.4, -1.15, -0.95],
  hi: [7.4, 1.15, 0.95],
  cell: 0.034,
  wave: 0.3,
  ao: 0.3,
  hairs: 0,
  grows: 2.6,
  keep: (x, y, z) => z > -0.75,
  words: [0, 1, 2, 3, 4].map((i) => ({
    at: [(i - 2) * GAP + 0.14, -0.02],
    z: 0.2,
    height: 0.74,
    weight: 0.25,
    sx: 1,
    gap: 0.2,
    halo: 0.3,
    lines: ['CATER'[i]],
  })),
  f(x, y, z) {
    const i = clamp(Math.round(x / GAP), -2, 2);
    x -= i * GAP;
    const tz = 1 - 0.1 * smooth(0, 1, x),
      q0 = abs(x - 0.04) - 0.52,
      q1 = abs(y) / tz - 0.42,
      q2 = abs(z) / tz - 0.36,
      r = 0.3;
    let d = len(max(q0, 0), max(q1, 0), max(q2, 0)) + min(max(q0, q1, q2), 0) - r;
    d *= 0.95;
    d = smin(d, bone(x, y, z, -0.72, -0.12, 0, -0.98, -0.14, 0, 0.3, 0.12), 0.2);
    {
      const m = sqrt((y + 0.14) ** 2 + z * z),
        t = sqrt((m - 0.085) ** 2 + (x + 1.08) ** 2) - 0.045;
      d = smin(d, t, 0.05);
    } // snout and lips
    d = smin(d, bone(x, y, z, 0.75, 0.02, 0, 1.12, 0.03, 0, 0.2, 0.1), 0.16);
    d = smin(d, egg(x + 0.5, y - 0.3, abs(z) - 0.56, 0.2, 0.2, 0.16), 0.08);
    d = smax(d, -(len(x + 0.52, y - 0.3, abs(z) - 0.66) - 0.165), 0.03);
    return d;
  },
  paint(x, y, z, nx, ny, nz, o) {
    const i = clamp(Math.round(x / GAP), -2, 2),
      c = o.c;
    x -= i * GAP;
    const K = lin(i === 0 || i === -2 || i === 2 ? '#ffbe1a' : '#fff8ea');
    c[0] = K[0];
    c[1] = K[1];
    c[2] = K[2];
    lay(c, lin('#ff9a1a'), smooth(-0.3, -0.8, y) * (i & 1 ? 0.25 : 0.6));
    const m = len(x + 1.08, y + 0.14, z);
    lay(c, lin('#ff7f50'), smooth(0.2, 0.12, m));
    const e = len(x + 0.52, y - 0.3, abs(z) - 0.62);
    o.mask = smooth(0.22, 0.3, e) * smooth(0.2, 0.32, m);
    o.rough = 0.34;
    o.scale = 1;
    o.hair = 0;
    o.w[0] = (i + 2) / 4;
    o.w[1] = smooth(0.7, 1.1, x);
    o.w[2] = smooth(-0.8, -1.1, x);
    o.w[3] = 1;
    const g = o.comb;
    g[0] = 1;
    g[1] = g[2] = 0;
  },
  grain: () => 0,
};

/* ---------- chameleon, facing left, on a branch ---------- */
export const CHAM = { eye: [-1.93, 0.47, 0.3], r: 0.235 };
const BR = (x) => [-1.5 + 0.1 * sin(x * 0.9 + 0.6) + 0.03 * x, -0.05 + 0.1 * sin(x * 0.7)]; // where the branch is
const spiral = (x, y, z) => {
  const X = x - 2.72,
    Y = y + 0.98,
    rho = sqrt(X * X + Y * Y),
    th = atan2(Y, X);
  let m = 1e9,
    at = 0;
  for (let k = 0; k < 4; k++) {
    const a = 2.15 - th + k * 2 * PI,
      t = a < 0 ? a + 2 * PI : a;
    if (t > 15) continue;
    const r = 0.98 - 0.062 * t,
      w = max(0.045, 0.2 - 0.0115 * t),
      d = sqrt((rho - r) ** 2 + z * z) - w;
    if (d < m) {
      m = d;
      at = t;
    }
  }
  const ex = X - (0.98 - 0.93) * cos(2.15 - 15),
    ey = Y - 0.05 * sin(2.15 - 15);
  return [max(m, 0) === 0 ? m : m * 0.95, at];
};
const cham = {
  lo: [-4.2, -2.15, -0.95],
  hi: [6.2, 1.75, 0.95],
  cell: 0.033,
  wave: 0.36,
  ao: 0.35,
  hairs: 0,
  grows: 3.4,
  keep: (x, y, z) => z > -0.72,
  f(x, y, z) {
    const X = -x,
      Z = abs(z),
      side = z < 0 ? 0.42 : 0;
    let d = egg(X + 0.02, y + 0.03 + 0.03 * X * X, z, 1.5, 0.84, 0.42);
    d = smin(d, egg(X + 0.12, y + 0.42, z, 1.05, 0.56, 0.46), 0.3); // ribs, and a belly that hangs between the legs
    d = smin(d, egg(X - 0.98, y + 0.12, Z - 0.2, 0.4, 0.5, 0.26), 0.16);
    d = smin(d, egg(X + 1.02, y + 0.12, Z - 0.16, 0.42, 0.42, 0.26), 0.16);
    d +=
      0.011 *
      sin(X * 19 + y * 3) *
      smooth(1.0, 0.5, abs(X + 0.05)) *
      smooth(-0.75, -0.2, y) *
      smooth(0.6, 0.2, y); // shoulder and hip
    d = smin(d, egg(X - 0.1, y - 0.42, z, 1.15, 0.42, 0.2), 0.3);
    d = smin(d, bone(X, y, z, 1.0, 0.1, 0, 1.65, 0.25, 0, 0.4, 0.36), 0.25);
    d = smin(d, egg(X - 1.8, y - 0.3, z, 0.56, 0.4, 0.34), 0.16);
    d = smin(d, bone(X, y, z * 1.05, 1.95, 0.28, 0, 2.52, 0.14, 0, 0.3, 0.15), 0.14);
    d = smin(d, bone(X, y, z, 1.5, -0.02, 0, 2.44, 0.0, 0, 0.26, 0.12), 0.1);
    d = smin(d, egg(X - 1.72, y + 0.12, z, 0.48, 0.3, 0.2), 0.16); // head, snout, jaw, and the loose skin of the throat
    d = smin(d, bone(X, y, z * 1.7, 1.74, 0.55, 0, 1.12, 1.16, 0, 0.35, 0.06), 0.14);
    d = smin(d, bone(X, y, Z, 2.45, 0.3, 0.1, 1.7, 0.72, 0.24, 0.06, 0.07), 0.07); // the helmet and its ridge
    if (X > 0.5) {
      d = smax(d, -bone(X, y, Z, 2.72, 0.07, 0.0, 2.3, 0.055, 0.24, 0.012, 0.012), 0.03);
      d = smax(d, -bone(X, y, Z, 2.3, 0.055, 0.24, 1.62, 0.13, 0.36, 0.012, 0.01), 0.03);
      d = smax(d, -(len(X + CHAM.eye[0], y - CHAM.eye[1], Z - CHAM.eye[2]) - CHAM.r * 0.93), 0.05);
    }
    {
      const t = X * 9.5,
        k = abs(t - Math.round(t)) * 2,
        top = -1.55 < X && X < 1.3 ? 1 : 0;
      if (top && y > 0.3) {
        const ridge = y - (0.02 + 0.93 * sqrt(max(0, 1 - ((X + 0.02) / 1.62) ** 2)));
        const e = smooth(1.42, 0.8, abs(X + 0.1));
        d = smin(
          d,
          max(
            ridge + (0.06 * k - 0.07) * e + (1 - e) * 0.05,
            Z - 0.045 * (1.1 - k * 0.8),
            abs(X + 0.1) - 1.4,
          ),
          0.05,
        );
      }
    } // small spines
    const leg = (hx, hy, kx, ky, kz, fx) => {
      const [by, bz] = BR(-fx);
      let l = bone(X, y, Z, hx, hy, 0.2, kx, ky, kz, 0.3, 0.165);
      l = smin(l, bone(X, y, Z, kx, ky, kz, fx, by + 0.22, 0.2, 0.165, 0.11), 0.07);
      l = smin(l, bone(X, y, Z, fx - 0.06, by + 0.2, 0.17, fx - 0.19, by - 0.1, 0.2, 0.115, 0.08), 0.05);
      return smin(l, bone(X, y, Z, fx + 0.06, by + 0.2, 0.17, fx + 0.19, by - 0.08, 0.21, 0.115, 0.08), 0.05);
    };
    d = smin(d, leg(0.95 - side, -0.3, 1.42 - side, -0.84, 0.56, 1.0 - side), 0.14);
    d = smin(d, leg(-1.0 - side, -0.3, -0.62 - side, -0.9, 0.6, -1.02 - side), 0.14);
    if (x > 1.1) d = smin(d, bone(X, y, z, -1.25, 0.0, 0, -2.16, -0.16, 0, 0.3, 0.19), 0.12);
    if (x > 1.5) {
      const [s, t] = spiral(x, y, z);
      d = smin(d, s, 0.06);
    }
    const [by, bz] = BR(x),
      b =
        sqrt((y - by) ** 2 + (z - bz) ** 2) -
        0.17 * smooth(-3.95, -2.6, x) -
        0.02 * noise(x * 3, y * 6, z * 6);
    return min(d, b * 0.85);
  },
  paint(x, y, z, nx, ny, nz, o) {
    const X = -x,
      [by, bz] = BR(x),
      b = sqrt((y - by) ** 2 + (z - bz) ** 2) - 0.17 * smooth(-3.95, -2.6, x),
      bark = smooth(0.045, 0.025, b),
      c = o.c;
    c[0] = c[1] = c[2] = 0.5;
    const e = len(X + CHAM.eye[0], y - CHAM.eye[1], abs(z) - CHAM.eye[2]);
    if (bark > 0.5) {
      const K = lin('#6b4630');
      c[0] = K[0];
      c[1] = K[1];
      c[2] = K[2];
      lay(c, lin('#2e1c12'), 0.5 + 0.5 * noise(x * 2.2, y * 14, z * 14));
    }
    const lip = min(
      bone(X, y, abs(z), 2.72, 0.07, 0, 2.3, 0.055, 0.24, 0.012, 0.012),
      bone(X, y, abs(z), 2.3, 0.055, 0.24, 1.62, 0.13, 0.36, 0.012, 0.01),
    );
    o.mask = (1 - bark) * smooth(0.24, 0.34, e) * smooth(0.01, 0.06, lip);
    if (bark < 0.5) {
      const k = 1 - 0.75 * smooth(0.035, 0.0, lip);
      c[0] *= k;
      c[1] *= k;
      c[2] *= k;
    }
    o.w[3] = bark;
    o.w[0] = smooth(1.15, 1.75, X) * (1 - bark);
    o.w[1] =
      (1 - bark) *
      max(
        smooth(0.25, -0.5, y) * smooth(1.0, 0.35, abs(X + 0.1)) * smooth(-1.3, -1.0, y + abs(z) * 0.2),
        smooth(0.05, -0.12, y) * smooth(0.5, 0.2, abs(X - 1.75)),
      );
    o.w[2] = bark ? 0 : clamp((x + 2.7) / 6.6);
    o.rough = mix(0.5, 0.85, bark);
    o.scale = mix(1, 0.5, o.w[0]) * mix(1, 0.45, smooth(1.9, 2.3, x));
    o.hair = 0;
    const g = o.comb;
    g[0] = 1;
    g[1] = g[2] = 0;
  },
  phase: (x, y, z) => ((x + 0.35 * y * sin(x)) * 2 * PI) / 0.42,
  grain: () => 0,
};

/* ---------- a python. Its skin is worked out on a straight tube; the page lays the tube along a winding line ---------- */
const along = (A) => (d) => {
    for (let i = 1; i < A.length; i++)
      if (d < A[i][0]) return mix(A[i - 1][1], A[i][1], smooth(A[i - 1][0], A[i][0], d));
    return A[A.length - 1][1];
  },
  wide = along([
    [0, 0.02],
    [0.03, 0.14],
    [0.12, 0.215],
    [0.36, 0.31],
    [0.72, 0.5],
    [1.0, 0.56],
    [1.32, 0.42],
    [1.65, 0.33],
  ]),
  high = along([
    [0, 0.02],
    [0.03, 0.1],
    [0.12, 0.16],
    [0.36, 0.23],
    [0.72, 0.33],
    [1.0, 0.34],
    [1.32, 0.3],
    [1.65, 0.3],
  ]),
  bell = (x, w) => Math.exp(-((x / w) ** 2));
export const PY = {
  L: 31,
  n: 740,
  m: 72,
  w: (d) => (d < 1.65 ? wide(d) : mix(0.33, 0.5, smooth(1.65, 6, d)) * smooth(31.2, 20, d) + 0.012),
  h: (d) => (d < 1.65 ? high(d) : mix(0.3, 0.43, smooth(1.65, 6, d)) * smooth(31.2, 20, d) + 0.012),
  bump: (s, t) => {
    if (s > 1.6) return 1;
    const a = Math.abs(Math.atan2(cos(t), sin(t)));
    return (
      1 +
      0.2 * bell(s - 0.56, 0.16) * bell(a - 0.72, 0.26) -
      0.12 * bell(s - 0.36, 0.16) * bell(a - 0.95, 0.25) -
      0.07 * bell(s - 0.8, 0.4) * bell(a, 0.3) +
      0.07 * bell(s - 1.02, 0.22) * bell(a - 1.0, 0.4) +
      0.05 * bell(s - 0.1, 0.07) * bell(a - 0.5, 0.3)
    );
  },
}; // a brow, a dip before the eye, a groove down the crown, the jaw muscles
const python = {
  wave: 0.62,
  ao: 0.3,
  hairs: 0,
  grows: 3.6,
  cell: 0.045,
  tube: PY,
  paint(x, y, z, nx, ny, nz, o) {
    const c = o.c,
      K = lin('#fff3cf');
    c[0] = K[0];
    c[1] = K[1];
    c[2] = K[2];
    const belly = smooth(-0.2, -0.8, nz);
    lay(c, lin('#ffffff'), belly);
    o.mask =
      (1 - belly * 0.8) * smooth(0.12, 0.5, x) * smooth(0.15, 0.24, len(x - 0.5, abs(y) - 0.3, z - 0.2));
    o.rough = 0.34;
    o.scale = x < 1.4 ? 0.5 : 1;
    o.hair = 0;
    o.w[0] = smooth(1.5, 0.9, x);
    o.w[1] = o.w[2] = 0;
    o.w[3] = 1;
    const g = o.comb;
    g[0] = -1;
    g[1] = g[2] = 0;
  },
  phase: (x) => (x * 2 * PI) / 0.7,
  grain: () => 0,
};
export const FORMS = { leopard, zebra, puffer, box, cham, python };

/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The leopard, lying along the edge of a wall. Built from the inside out: spine, ribs, hips, shoulder blades, then the
// muscles over them. It lies on its elbows and one hip; whatever hangs over the edge hangs from a joint.
import { mix, smooth, noise } from '../kit/shape.js';
import { smin, smax, len, egg, bone, lin, lay, chain, curve, inside, frame, eyeOf } from '../sdf.js';

const { abs, min, max, sqrt, sin, cos } = Math;
export const HEAD = { x: 3.3, y: 1.02, z: 0.5, k: 1.16 }; // where the head sits, and how much bigger than one it is
export const LEYE = { at: [0.375, 0.2, 0.6], r: 0.2, lid: 1.07, yaw: 0.3, tilt: 0.2, open: [0.9, 0.3, 0.46] };
const eye = eyeOf(LEYE);

/* ---------- the head, looking along +z, about 1.9 wide ---------- */
function head(x, y, z) {
  const X = abs(x);
  let d = egg(X, y - 0.22, z + 0.34, 0.76, 0.64, 0.84); // the skull, long and low
  d = smin(d, egg(X - 0.2, y - 0.4, z - 0.16, 0.44, 0.3, 0.5), 0.3); // forehead, nearly flat
  d = smin(d, egg(X - 0.55, y + 0.06, z + 0.02, 0.36, 0.34, 0.5), 0.28); // cheekbones
  d = smin(d, egg(X - 0.5, y + 0.42, z + 0.3, 0.43, 0.44, 0.5), 0.34); // the heavy jaw muscle behind them
  d = smin(d, bone(X, y, z, 0, 0.36, 0.46, 0, 0.02, 1.12, 0.3, 0.2), 0.2); // a long straight nose
  d = smin(d, egg(X - 0.13, y - 0.02, z - 1.0, 0.16, 0.14, 0.34), 0.12);
  d = smin(d, egg(X, y + 0.28, z - 0.8, 0.43, 0.3, 0.5), 0.2); // muzzle
  d = smin(d, egg(X - 0.2, y + 0.27, z - 1.06, 0.25, 0.215, 0.28), 0.09); // whisker pads
  d = smin(d, egg(X, y + 0.55, z - 0.86, 0.23, 0.15, 0.3), 0.1); // chin
  d = smin(d, egg(X, y + 0.055, z - 1.3, 0.185, 0.1, 0.12), 0.055); // nose leather
  {
    const e = eye(X, y, z),
      r = LEYE.r * LEYE.lid;
    if (e[0] < r * 3) {
      d = smax(d, -(e[0] - r * 1.18), 0.16);
      d = smin(d, e[0] - r, 0.045);
    }
  } // a socket, and the lid stretched over the ball in it
  d = smin(d, bone(X, y, z, 0.2, 0.43, 0.8, 0.62, 0.4, 0.46, 0.09, 0.1), 0.17); // the ridge over the eye: this is where the opinion is
  if (y < 0.2 && z > 0.4) {
    d = smax(d, -egg(X - 0.1, y + 0.1, z - 1.41, 0.05, 0.032, 0.07), 0.03);
    d = smax(d, -bone(X, y, z, 0.14, -0.075, 1.38, 0.19, -0.02, 1.25, 0.012, 0.018), 0.03); // nostrils
    d = smax(d, -bone(X, y, z, 0, -0.15, 1.42, 0, -0.36, 1.36, 0.008, 0.014), 0.04);
    d = smax(
      d,
      -min(
        bone(X, y, z, 0, -0.37, 1.35, 0.2, -0.47, 1.22, 0.012, 0.016),
        bone(X, y, z, 0.2, -0.47, 1.22, 0.5, -0.35, 0.74, 0.016, 0.008),
      ),
      0.05,
    );
  } // a mouth that goes up at the ends, only just
  {
    const ex = X - 0.66,
      ey = y - 0.72,
      ez = z + 0.42,
      c = cos(0.5),
      s = sin(0.5),
      a = ex * c - ez * s,
      b = ex * s + ez * c,
      t = cos(0.72),
      w = sin(0.72),
      p = a * t - ey * w,
      q = a * w + ey * t;
    let ear = egg(p, q, b, 0.27, 0.31, 0.15);
    ear = smax(ear, -egg(p, q - 0.05, b - 0.13, 0.2, 0.25, 0.15), 0.045);
    d = smin(d, ear, 0.17);
  }
  return d;
}
/* a paw: forward, up, and to the side of the wrist */
function paw(p, spread = 1, k = 1) {
  const f = p[0] / k,
    u = p[1] / k,
    s = p[2] / k;
  let d = egg(f - 0.18, u, s, 0.5, 0.24, 0.36);
  for (let i = 0; i < 4; i++) {
    const a = i - 1.5,
      o = abs(a) > 1 ? 1 : 0;
    d = smin(d, egg(f - 0.62 + o * 0.12, u + 0.015, s - a * 0.185 * spread, 0.2, 0.165, 0.115), 0.045);
  }
  return d * k;
}

const LEDGE = -3, // it lies on this
  FL = [
    [2.5, -1.55, -0.25, 0.6],
    [2.2, -2.66, 0.66, 0.47],
    [2.42, -3.4, 0.98, 0.43],
    [2.66, -4.4, 1.16, 0.31],
  ],
  FP = frame([0.12, -1, 0.1], [0, 0.1, 1]), // near front leg: shoulder, elbow on the edge, wrist
  RL = [
    [3.0, -2.2, -0.75, 0.56],
    [3.7, -2.6, 0.1, 0.42],
    [4.25, -2.68, 0.6, 0.31],
  ],
  RP = frame([0.85, -0.06, 0.62], [0, 1, 0]), // far front leg lies on the wall
  HP = frame([1, -0.02, 0.3], [0, 1, 0]),
  TAIL = curve(
    [
      [-5.1, -1.35, -1.25, 0.42],
      [-5.75, -1.95, -0.85, 0.33],
      [-6.12, -2.72, -0.2, 0.29],
      [-6.2, -3.6, 0.18, 0.275],
      [-6.12, -4.6, 0.25, 0.265],
      [-6.1, -5.5, 0.25, 0.26],
      [-6.42, -6.12, 0.3, 0.25],
      [-6.98, -6.2, 0.35, 0.21],
    ],
    4,
  );

function bodyOf(x, y, z) {
  let b = egg(x - 0.55, y + 1.55, z + 1.2, 2.45, 1.4, 1.2); // ribs
  b = smin(b, egg(x + 1.9, y + 1.68, z + 1.2, 2.3, 1.2, 1.06), 0.7); // belly, resting
  b = smin(
    b,
    chain(x, y, z, [
      [1.5, -0.5, -1.25, 0.52],
      [-0.9, -0.78, -1.25, 0.5],
      [-2.7, -0.62, -1.25, 0.56],
      [-4.0, -0.5, -1.25, 0.62],
    ]),
    0.5,
  ); // spine
  b = smin(b, egg(x + 4.25, y + 1.35, z + 1.15, 1.25, 1.35, 1.12), 0.5); // hips
  b = smin(b, bone(x, y, z, -4.15, -1.5, -0.66, -2.7, -2.3, -0.05, 1.16, 0.56), 0.42); // thigh, down to the knee
  b = smin(b, egg(x - 2.65, y + 1.5, z + 0.9, 1.1, 1.35, 1.05), 0.5); // chest
  b = smin(b, bone(x, y, z, 1.7, -0.75, -1.15, 3.0, 0.5, -0.3, 1.05, 0.84), 0.55); // neck
  b = smin(b, bone(x, y, z, 0.72, 0.0, -1.05, 1.5, -0.1, -0.72, 0.3, 0.46), 0.42);
  b = smin(b, bone(x, y, z, 1.3, -0.3, -0.66, 2.45, -1.55, -0.3, 0.5, 0.62), 0.24); // shoulder blade: its top edge stands above the spine
  b = smin(b, egg(x - 1.6, y + 1.95, z + 0.3, 0.78, 0.72, 0.52), 0.3); // the back of the upper arm
  b = smax(b, -(y - LEDGE), 0.28);
  if (x > 1 && y < -0.6) {
    b = smin(b, chain(x, y, z, FL), 0.22);
    b = smin(b, paw(inside(x, y, z, [2.7, -4.46, 1.18], FP), 1.06, 1.22), 0.16);
    if (x > 2.2) {
      b = smin(b, chain(x, y, z, RL), 0.24);
      b = smin(b, paw(inside(x, y, z, [4.3, -2.7, 0.64], RP), 1, 1.12), 0.16);
    }
  }
  if (x < -1.2 && y < -1.8) {
    b = smin(
      b,
      chain(x, y, z, [
        [-3.4, -2.35, 0.1, 0.42],
        [-5.0, -2.5, -0.02, 0.33],
        [-5.18, -2.66, 0.1, 0.3],
        [-4.5, -2.76, 0.3, 0.27],
        [-3.3, -2.78, 0.56, 0.28],
      ]),
      0.2,
    );
    b = smin(b, paw(inside(x, y, z, [-3.2, -2.78, 0.6], HP), 1, 1.12), 0.14);
  } // hind foot, flat
  if (x < -4.3) b = smin(b, chain(x, y, z, TAIL), 0.3);
  return b;
}
const near = (x, y, z) => {
  const a = (x - HEAD.x) / HEAD.k,
    b = (y - HEAD.y) / HEAD.k,
    c = (z - HEAD.z) / HEAD.k;
  return [a, b, c, len(a, b, c)];
};

const GOLD = lin('#d6913c'),
  TAWNY = lin('#b0641d'),
  CREAM = lin('#f6ecd9'),
  BLACK = lin('#0d0a09'),
  NOSE = lin('#8e4a42'),
  NOSE2 = lin('#3a1e1c'),
  INNER = lin('#ecd2b0');
export const leopard = {
  lo: [-7.6, -6.9, -2.3],
  hi: [5.8, 2.9, 3.0],
  cell: 0.038,
  wave: 0.5,
  fine: { at: [3.3, 1.0, 1.5], r: 1.2 },
  ao: 0.6,
  hairs: 170000,
  grows: 2.8, // seconds. The name is on its side within three
  keep: (x, y, z) => z > -1.5 + 0.12 * abs(y + 1.5),
  word: {
    at: [-1.28, -1.48],
    z: -1.2,
    height: 1.36,
    weight: 0.172,
    sx: 0.52,
    gap: 0.19,
    halo: 0.17,
    small: {
      at: [-0.12, -1.5],
      height: 1.0,
      sx: 0.75,
      gap: 0.19,
      lead: 1.3,
      weight: 0.18,
      clear: 0.85,
      stacked: true, // one word under the other
    },
  },
  f(x, y, z) {
    const [a, b, c, far] = near(x, y, z),
      d = far < 2.4 ? head(a, b, c) * HEAD.k : (far - 1.4) * HEAD.k;
    return smin(d, bodyOf(x, y, z), 0.4);
  },
  paint(x, y, z, nx, ny, nz, o) {
    const [hx, hy, hz, far] = near(x, y, z),
      c = o.c,
      X = abs(hx),
      H = smooth(-1.05, -0.45, hy + (hz + 0.5) * 0.5) * smooth(2.4, 1.5, far),
      B = 1 - H,
      n = noise(x * 4, y * 4, z * 4) * 0.07,
      g = o.comb;
    c[0] = GOLD[0];
    c[1] = GOLD[1];
    c[2] = GOLD[2];
    lay(c, TAWNY, B * smooth(-0.9, 0.3, y) * 0.6 + H * smooth(0.0, 0.9, hy) * smooth(0.7, 0.1, X) * 0.6);
    const tail = smooth(-4.9, -5.5, x) * smooth(-1.5, -2.1, y),
      arm = smooth(1.5, 1.9, x) * smooth(-2.0, -2.5, y),
      foot = smooth(-1.7, -2.1, x) * smooth(-2.42, -2.58, y) * (1 - tail) * smooth(-0.35, 0, z);
    lay(
      c,
      CREAM,
      B * smooth(-2.15 + n * 3, -2.95, y) * smooth(-5.6, -4.8, x) * 0.95 * (1 - arm) * (1 - foot * 0.55),
    ); // belly
    lay(
      c,
      CREAM,
      B *
        smooth(0.9, 0.35, abs(x - 3.4)) *
        smooth(-0.4, 0.3, z) *
        smooth(0.5, -0.3, y) *
        smooth(-2.3, -1.6, y) *
        0.95,
    ); // bib
    lay(
      c,
      CREAM,
      arm * smooth(-4.4, -5.3, y) * 0.7 +
        arm * smooth(3.9, 4.9, x) * 0.6 +
        foot * smooth(-3.6, -2.4, x) * 0.6,
    );
    lay(c, CREAM, tail * smooth(-5.4, -5.9, y) * 0.75);
    o.scale = 1;
    o.mask = 1;
    o.hair = 0.13;
    o.rough = 0.7;
    g[0] = -1;
    g[1] = -0.3;
    g[2] = 0.1;
    if (tail > 0.5) {
      g[0] = -0.2 - 0.8 * smooth(-5.7, -6.1, y);
      g[1] = -1;
      o.hair = 0.15;
    }
    if (arm > 0.5 && z > 0.1) {
      g[0] = x > 3.2 ? 1 : 0.15;
      g[1] = x > 3.2 ? -0.1 : -1;
      g[2] = 0.4;
      o.hair = 0.085;
    }
    if (foot > 0.5) {
      g[0] = 0.9;
      g[1] = -0.05;
      g[2] = 0.35;
      o.hair = 0.085;
    }
    if (x > 2.6 && z > -0.4 && y > -2.2) {
      g[0] = (x - 3.2) * 0.4;
      g[1] = -1;
      g[2] = 0;
      o.hair = 0.17;
    }
    if (y < -2.6 && !arm && !foot && !tail) o.hair = 0.19;
    o.scale *=
      mix(1, 0.5, max(arm, foot)) *
      mix(1, 0.32, smooth(2.5, 3, x) * smooth(-0.6, 0.1, z) * smooth(-2.5, -2.1, y)) *
      mix(1, 0.62, tail);
    o.w[0] = H;
    o.w[1] = smooth(-2.55, -3.1, y) * smooth(1.6, 1.8, x) * smooth(3.6, 3.4, x);
    o.w[2] = 0;
    o.w[3] = B * smooth(-2.75, -1.7, y) * smooth(-5.4, -3.6, x) * smooth(3.3, 2.2, x);
    if (H > 0.001) {
      const Y = hy,
        Z = hz,
        e = eye(X, Y, Z),
        R = LEYE.r,
        D = e[0] / R,
        h1 = max(0, 1 - (e[1] / (LEYE.open[0] + 0.16)) ** 2);
      lay(c, CREAM, smooth(-0.12 + n, -0.36, Y) * smooth(0.45, 0.95, Z) * H);
      lay(c, CREAM, smooth(-0.5, -0.75, Y) * smooth(-0.2, 0.5, Z) * H * 0.9);
      lay(
        c,
        CREAM,
        smooth(0.2, 0.05, abs(X - 0.78)) * smooth(-0.6, -0.2, Y) * smooth(0.15, -0.1, Y) * 0.6 * H,
      );
      lay(c, CREAM, smooth(0.17, 0.03, len((X - 0.36) * 0.5, Y - 0.47, (Z - 0.75) * 0.5)) * 0.5);
      lay(c, CREAM, smooth(0.12, 0.05, len((X - 0.38) * 0.5, Y + 0.06, (Z - 0.85) * 0.4)) * 0.85); // pale above the eye and under it
      if (D < 1.9 && e[3] > -0.2) {
        const s = e[2],
          al = s > 0 ? s - (LEYE.open[1] + 0.1) * h1 : -s - (LEYE.open[2] + 0.42) * h1;
        lay(c, BLACK, smooth(0.13, 0.0, al) * smooth(1.6, 1.3, D));
      }
      lay(c, BLACK, smooth(0.055, 0.02, bone(X, Y, Z, 0.24, 0.1, 0.86, 0.2, -0.14, 1.1, 0.012, 0.008)) * 0.9); // kohl, and the line down to the nose
      const pad = smooth(0.02, -0.012, egg(X, Y + 0.05, Z - 1.31, 0.18, 0.1, 0.14));
      lay(c, NOSE, pad);
      if (Z > 1.26) lay(c, NOSE2, smooth(0.06, 0.025, len(X - 0.1, Y + 0.1, Z - 1.4)));
      const lip = min(
        bone(X, Y, Z, 0, -0.37, 1.35, 0.2, -0.47, 1.22, 0.016, 0.02),
        bone(X, Y, Z, 0.2, -0.47, 1.22, 0.5, -0.35, 0.74, 0.024, 0.014),
        bone(X, Y, Z, 0, -0.15, 1.42, 0, -0.36, 1.36, 0.008, 0.01),
      );
      lay(c, BLACK, smooth(0.035, 0.005, lip) * 0.95);
      let w = 0;
      if (Z > 0.8 && Y < -0.1 && Y > -0.44)
        for (let r = 0; r < 4; r++)
          for (let k = 0; k < 5; k++) {
            const px = 0.13 + k * 0.07 + (r & 1) * 0.03,
              py = -0.17 - r * 0.058 - k * k * 0.003 + (k & 1) * 0.012;
            w = max(w, smooth(0.022, 0.01, sqrt(((X - px) * 0.75) ** 2 + (Y - py) ** 2)));
          }
      lay(c, BLACK, w * 0.9);
      const ear = smooth(0.6, 0.76, Y) * smooth(0.4, 0.54, X) * smooth(0.2, -0.1, Z);
      if (ear > 0) lay(c, nz > 0.25 ? INNER : BLACK, ear * (nz > 0.25 ? 0.85 : 0.95));
      const face = smooth(0.45, 0.95, Z) * smooth(0.45, 0.2, Y) * smooth(0.78, 0.5, X);
      o.mask = 1 - H * max(face, pad, smooth(1.9, 1.4, D), ear * 0.95);
      o.scale = mix(o.scale, mix(0.24, 0.15, smooth(0.2, 0.9, Z)), H);
      const bald = max(pad, D < 1.09 && e[3] > 0 ? 1 : 0, smooth(0.03, 0.0, lip) * 0.5),
        short = mix(0.13, 0.042, smooth(-0.1, 0.7, Z));
      let h = short + 0.16 * smooth(0.5, 0.95, X) * smooth(0.3, -0.35, Y) * smooth(0.55, 0, Z);
      if (Y > 0.4) h = min(h, 0.065);
      if (D < 1.6) h = min(h, 0.03);
      if (ear > 0.2) h = nz > 0.25 ? 0.12 : 0.05;
      o.hair = mix(o.hair, bald > 0.5 ? 0 : h, smooth(0.2, 0.8, H));
      o.rough = mix(0.7, 0.42, pad);
      if (H > 0.5) {
        g[0] = hx * (Z > 0.4 ? 0.9 : 0.6);
        g[1] = Y > 0.15 && Z > -0.1 ? 1.1 : Z > 0.5 ? -0.12 : -1;
        g[2] = Z > 0.3 ? -1 : -0.4;
        if (ear > 0.2) {
          g[0] = -Math.sign(hx) * 0.5;
          g[1] = 1;
          g[2] = 0;
        }
      }
      o.w[2] = smooth(0.58, 0.9, Y) * smooth(0.38, 0.6, X) * smooth(0.3, 0, Z) * H;
    }
  },
  grain: (x, y, z, dx, dy, dz) => dy * dy * 1.6 - 0.5,
};

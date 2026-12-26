/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The zebra, head and neck, nose along +z. A heavy round jaw, a long dished face, a hollow over the eye, a throat that
// goes in under the jaw, and a neck that is deep from crest to windpipe but thin from side to side.
import { clamp, mix, smooth, noise } from '../kit/shape.js';
import { smin, smax, len, egg, bone, lin, lay, eyeOf } from '../sdf.js';

const { abs, min, max, sin, cos, atan2, PI } = Math;
export const ZEYE = {
  at: [0.315, 0.72, 0.42],
  r: 0.165,
  lid: 1.06,
  yaw: 1.12,
  tilt: -0.12,
  open: [0.9, 0.46, 0.46],
};
const eye = eyeOf(ZEYE),
  WHITE = lin('#fbf7ee'),
  SOOT = lin('#15110f'),
  BLACK = lin('#0d0a09'),
  SAND = lin('#d8c3a2'),
  BROWN = lin('#5d4236'),
  INNER = lin('#b99a86');
const seg = (y, z, ay, az, by, bz) =>
    clamp(((y - ay) * (by - ay) + (z - az) * (bz - az)) / ((by - ay) ** 2 + (bz - az) ** 2)),
  neckAt = (y, z) => seg(y, z, 0.62, -0.42, -3.6, -1.9);
const LIP = [
    [0, -0.36, 2.06],
    [0.2, -0.4, 1.86],
    [0.29, -0.33, 1.42],
  ],
  lipAt = (X, y, z, r) =>
    min(bone(X, y, z, ...LIP[0], ...LIP[1], r, r), bone(X, y, z, ...LIP[1], ...LIP[2], r, r * 0.5));

export const zebra = {
  lo: [-1.9, -4.3, -3.7],
  hi: [1.9, 2.35, 2.35],
  cell: 0.034,
  wave: 0.4,
  ao: 0.45,
  hairs: 120000,
  grows: 3.2,
  fine: { at: [0, 0.25, 1.0], r: 1.35 },
  f(x, y, z) {
    const X = abs(x);
    let d = bone(X * 1.12, y, z, 0, 0.94, -0.22, 0, 0.78, 0.34, 0.41, 0.43); // skull
    d = smin(d, bone(X, y, z, 0, 0.7, 0.5, 0, 0.02, 1.62, 0.33, 0.2), 0.2);
    d = smin(d, bone(X, y, z, 0, 0.92, 0.42, 0, 0.15, 1.66, 0.15, 0.13), 0.14); // the long face, a ridge down its nose
    d = smin(d, egg(X - 0.17, y - 0.14, z - 0.12, 0.25, 0.54, 0.54), 0.12); // the round plate of the jaw
    d = smin(d, bone(X, y, z, 0.12, 0.2, 0.4, 0.04, -0.12, 1.5, 0.24, 0.2), 0.16);
    d = smin(d, bone(X, y, z, 0.15, -0.2, 0.3, 0.08, -0.34, 1.45, 0.2, 0.16), 0.16); // jaw, and the flesh between it and the face
    d = smin(d, bone(X, y, z, 0.27, 0.42, 0.55, 0.17, 0.1, 1.25, 0.075, 0.05), 0.12); // cheekbone, running down from under the eye
    d = smin(d, egg(X, y + 0.16, z - 1.8, 0.27, 0.29, 0.27), 0.14);
    d = smin(d, egg(X - 0.15, y + 0.05, z - 1.84, 0.15, 0.17, 0.2), 0.07);
    d = smin(d, egg(X, y + 0.27, z - 1.94, 0.2, 0.14, 0.14), 0.08); // a soft nose and a long upper lip
    d = smin(d, egg(X, y + 0.5, z - 1.74, 0.185, 0.125, 0.2), 0.05); // lower lip
    if (z > 1.2) {
      d = smax(d, -egg(X - 0.215, y + 0.02, z - 1.97 + (y + 0.02) * 0.5, 0.06, 0.11, 0.07), 0.05);
      d = smax(d, -lipAt(X, y, z, 0.014), 0.04);
    }
    d = smax(d, -egg(X - 0.4, y - 1.02, z - 0.16, 0.1, 0.12, 0.17), 0.13); // the hollow over the eye
    {
      const e = eye(X, y, z)[0],
        r = ZEYE.r * ZEYE.lid;
      if (e < r * 3) {
        d = smax(d, -(e - r * 1.05), 0.1);
        d = smin(d, e - r, 0.09);
      }
    }
    d = smin(d, bone(X, y, z, 0.29, 0.93, 0.24, 0.31, 0.9, 0.56, 0.085, 0.075), 0.09); // lid and the bone above
    {
      const ex = X - 0.3,
        ey = y - 1.5,
        ez = z + 0.32,
        c = cos(0.75),
        s = sin(0.75),
        a = ex * c - ez * s,
        b = ex * s + ez * c,
        t = cos(0.42),
        w = sin(0.42),
        p = a * t - ey * w,
        q = a * w + ey * t,
        k = 1 - 0.35 * smooth(-0.1, 0.5, q);
      let ear = egg(p / k, q, b, 0.21, 0.54, 0.14) * 0.9;
      ear = smax(ear, -egg(p / k, q - 0.03, b - 0.1, 0.145, 0.45, 0.14), 0.04);
      d = smin(d, ear, 0.1);
    }
    let n = bone(X * 1.45, y, z, 0, 0.72, -0.5, 0, -0.3, -1.12, 0.4, 0.6);
    n = smin(n, bone(X * 1.4, y, z, 0, -0.3, -1.12, 0, -1.7, -1.6, 0.6, 0.88), 0.3);
    n = smin(n, bone(X * 1.22, y, z, 0, -1.7, -1.6, 0, -3.5, -1.75, 0.88, 1.5), 0.4); // neck
    n = smin(n, bone(X, y, z, 0, -0.12, -0.38, 0, -2.6, -0.72, 0.17, 0.42), 0.3); // windpipe
    n = smin(n, egg(X - 0.42, y + 3.35, z + 1.0, 0.85, 1.1, 0.95), 0.8);
    return smin(d, n, 0.13); // shoulder
  },
  paint(x, y, z, nx, ny, nz, o) {
    const X = abs(x),
      c = o.c,
      head = smooth(-0.45, 0.15, y * 0.75 + z * 0.8),
      snout = smooth(1.24, 1.66, z - y * 0.12),
      g = o.comb;
    c[0] = WHITE[0];
    c[1] = WHITE[1];
    c[2] = WHITE[2];
    lay(c, SAND, 0.25 * noise(x * 2, y * 2, z * 2));
    lay(c, SOOT, snout);
    lay(c, BROWN, smooth(0.96, 1.36, z - y * 0.12) * (1 - snout) * 0.55);
    const e = eye(X, y, z),
      D = e[0] / ZEYE.r,
      lid = e[3] > 0 ? 1 : 0,
      w = max(0, 1 - (e[1] / 1.08) ** 2),
      a2 = e[2] > 0 ? e[2] - 0.8 * w : -e[2] - 0.8 * w;
    if (lid) lay(c, SOOT, smooth(0.22, 0.0, a2) * smooth(1.5, 1.2, D));
    const lip = lipAt(X, y, z, 0.012);
    lay(c, BLACK, smooth(0.04, 0, lip));
    const ear = smooth(1.2, 1.36, y) * smooth(0.08, 0.2, X);
    if (ear > 0) {
      lay(c, WHITE, ear);
      lay(c, SOOT, ear * smooth(1.76, 1.92, y));
      if (nz * 0.73 + nx * Math.sign(x) * 0.68 > 0.5) lay(c, INNER, ear * 0.75);
    }
    o.mask = (1 - snout) * smooth(1.2, 1.75, D) * (1 - ear * 0.8);
    o.scale = mix(1, 0.25, head);
    o.rough = mix(0.7, 0.45, snout);
    g[0] = 0;
    g[1] = mix(-1, -0.55, head);
    g[2] = mix(-0.2, 0.85, head);
    if (ear > 0.2) {
      g[1] = 1;
      g[2] = 0;
    }
    o.hair = mix(0.075, 0.036, head) * (D < 1.1 && lid ? 0 : 1) * (1 - 0.6 * snout);
    if (z > 1.8 && len(X - 0.215, y + 0.02, z - 1.97) < 0.1) o.hair = 0;
    if (ear > 0.2) o.hair = 0.05;
    const crest = X < 0.11 && z < 0.3 && ny * 0.75 - nz * 0.6 > 0.3 && y > -3.6;
    if (crest) {
      o.hair = (y > 1.05 ? 0.26 : 0.42) * smooth(0.34, -0.1, z) + 0.07;
      g[0] = x * 0.8;
      g[1] = y > 1.0 ? 1 : 0.8;
      g[2] = y > 1.0 ? 0.25 : -0.62;
      o.rough = 0.8;
    } // the mane stands up along the crest
    o.w[0] = smooth(-1.1, 0.25, y + z * 0.35);
    const my =
      z > 1.86 ? mix(-0.4, -0.36, clamp((z - 1.86) * 5)) : mix(-0.33, -0.4, clamp((z - 1.42) / 0.44));
    o.w[1] =
      z > 1.42
        ? y < my
          ? 1
          : 0
        : head * mix(smooth(-0.05, -0.5, y), y < my ? 1 : 0, smooth(1.2, 1.42, z)) * smooth(0.1, 1.3, z);
    o.w[2] = smooth(1.12, 1.5, y) * smooth(0.1, 0.28, X);
    o.w[3] = crest ? 1 : 0;
  },
  dense: (x, y, z) => {
    const X = abs(x);
    return X < 0.11 && z < 0.3 && y > -3.6 && (y > 1.0 || z < -0.62 - 0.36 * (0.6 - y)) ? 15 : 1;
  },
  phase(x, y, z) {
    const X = abs(x),
      t = neckAt(y, z) * 4.6,
      f = smooth(-0.55, 0.25, y * 0.55 + z),
      h = seg(y, z, 0.95, -0.2, -0.1, 1.8),
      cy = mix(0.62, -0.18, h),
      a = atan2(X, (y - cy) * 0.85 + 0.02);
    return mix((t * 2 * PI) / 0.4, (a * mix(0.5, 0.3, h) * 2 * PI) / 0.24, f);
  },
  grain: () => 0,
};

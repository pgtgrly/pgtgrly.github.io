/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The viol and its bow, the guitar, the metronome, the stand and its score.
import { clamp, mix, smooth, smin, smax, egg, bone } from '../kit/shape.js';
import { S, C, Thing, outline, curl } from './thing.js';

export function viol(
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
export const mix3 = (a, b, k) => a.map((v, i) => mix(v, b[i], clamp(k)));
export function bow(name, stop, L = 7.2) {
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
export function guitar(stop) {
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
export function metronome(stop, at, yaw) {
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
export function stand(stop, at, yaw, seed) {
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
export function score(stop, at, yaw, seed, w = 1.7, h = 2.3) {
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

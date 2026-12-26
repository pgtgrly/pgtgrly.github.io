/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Plants that open at night.
import { TAU, clamp, rng } from './gl.js';
import { pile, skin, cat, egg, rope } from './forms.js';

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

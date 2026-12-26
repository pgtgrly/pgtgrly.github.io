/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What several rooms share: floors, loops, beads, curves and gilt frames.
import { M } from './mason.js';
import { lin } from './halls.js';

export const floor_ = (b, W, z0, z1, c = [0.8, 0.74, 0.64]) =>
  b.as(M.floor, c, 0.8).face(
    [
      [-W, 0, z0],
      [W, 0, z0],
      [W, 0, z1],
      [-W, 0, z1],
    ],
    {
      n: [0, 1, 0],
      uv: [
        [-W * 0.8, z0],
        [W * 0.8, z0],
        [W * 0.8, z1],
        [-W * 0.8, z1],
      ],
    },
  );
// a rounded square of bone, lying in the plane across z
export const loop = (b, x, y, z, w, h, r, t, seg = 6, tilt = 0) => {
  const p = [],
    k = 5;
  for (const [sx, sy, a0] of [
    [1, 1, 0],
    [-1, 1, 1],
    [-1, -1, 2],
    [1, -1, 3],
  ])
    for (let i = 0; i <= k; i++) {
      const a = ((a0 + i / k) * Math.PI) / 2,
        X = sx * (w / 2 - r) + Math.cos(a) * r,
        Y = sy * (h / 2 - r) + Math.sin(a) * r;
      p.push([x + X, y + Y * Math.cos(tilt), z + Y * Math.sin(tilt), t]);
    }
  p.push(p[0], p[1]);
  b.tube(p, { seg });
  return p;
};
export const bead = (b, x, y, z, r, k = 0.8, seg = 10) =>
  b.lathe(
    [
      [0.001, -r * k],
      [r * 0.7, -r * k * 0.7],
      [r, 0],
      [r * 0.7, r * k * 0.7],
      [0.001, r * k],
    ],
    { x, y, z, seg },
  );
export const curve = (P, n) => {
  const o = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * (P.length - 1),
      k = Math.min(P.length - 2, Math.floor(t)),
      f = t - k,
      a = P[Math.max(0, k - 1)],
      c = P[k],
      d = P[k + 1],
      e = P[Math.min(P.length - 1, k + 2)];
    o.push(
      c.map(
        (_, j) =>
          0.5 *
          (2 * c[j] +
            (d[j] - a[j]) * f +
            (2 * a[j] - 5 * c[j] + 4 * d[j] - e[j]) * f * f +
            (3 * c[j] - a[j] - 3 * d[j] + e[j]) * f * f * f),
      ),
    );
  }
  return o;
};
const GILT = [
  [0, 0.0, 0.6],
  [0.0, 0.035, 0.7],
  [0.02, 0.05],
  [0.035, 0.035, 0.7],
  [0.05, 0.045, 0.8],
  [0.075, 0.085],
  [0.1, 0.1],
  [0.12, 0.085],
  [0.135, 0.055, 0.7],
  [0.15, 0.05],
  [0.16, 0.0, 0.6],
];
export function frame(b, x, y, w, h, z, m, col, k = 1) {
  const c = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  b.as(m, col, 0.8);
  for (let i = 0; i < 4; i++) {
    const a = c[i],
      d = c[(i + 1) % 4],
      no = i === 0 ? [0, -1, 0] : i === 1 ? [1, 0, 0] : i === 2 ? [0, 1, 0] : [-1, 0, 0];
    b.run(
      GILT.map(([o, u, q]) => [o * k, u * k, q]),
      [d, a].map((e) => ({
        p: [x + (e[0] * w) / 2, y + (e[1] * h) / 2, z],
        out: [e[0], e[1], 0],
        up: [0, 0, 1],
        no,
      })),
    );
  }
  b.as(M.plain, lin('#e8dcc0'), 0.05).box(x - w / 2, y - h / 2, z, x + w / 2, y + h / 2, z + 0.008);
}

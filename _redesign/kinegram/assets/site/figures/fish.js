/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Out of the water, through the hoop, and in again.
import { C, S, TAU, limb, solid } from './clay.js';
import { mix } from '../kit/shape.js';

export function fish(ph, cell) {
  const at = (t) => {
      const x = mix(-1.02, 1.02, t);
      return [x, -0.42 + 1.74 * (1 - x * x * 0.94)];
    },
    L = [],
    n = 9,
    len = 0.4,
    head = mix(-0.1, 1.32, ph),
    R = [0.07, 0.125, 0.165, 0.18, 0.17, 0.145, 0.11, 0.07, 0.045],
    pt = (i) => {
      const t = head - (len * i) / (n - 1),
        p = at(t);
      return [p[0], p[1], 0.07 * S(i * 0.75 - ph * TAU * 2) * (i / n)];
    };
  for (let i = 1; i < n; i++)
    L.push(limb(i === 3 || i === 6 ? 1 : 0, 0.05, pt(i - 1), pt(i), R[i - 1], R[i], 1.45));
  const t0 = pt(n - 1),
    t1 = pt(n - 2),
    d = Math.atan2(t0[1] - t1[1], t0[0] - t1[0]),
    f = 0.3;
  for (const s of [0.62, -0.62])
    L.push(limb(2, 0.02, t0, [t0[0] + f * C(d + s), t0[1] + f * S(d + s), t0[2] + 0.05], 0.04, 0.055, 3));
  L.push(limb(2, 0.02, t0, [t0[0] + 0.13 * C(d), t0[1] + 0.13 * S(d), t0[2]], 0.04, 0.05, 3));
  const m = pt(3),
    up = d - Math.PI / 2,
    u = [C(up), S(up)],
    g = u[1] > 0 ? 1 : -1;
  L.push(
    limb(
      2,
      0.02,
      [m[0] + u[0] * g * 0.1, m[1] + u[1] * g * 0.1, m[2]],
      [m[0] + u[0] * g * 0.3 + 0.09 * C(d), m[1] + u[1] * g * 0.3 + 0.09 * S(d), m[2]],
      0.09,
      0.035,
      3,
    ),
  );
  for (const s of [1, -1])
    L.push(
      limb(
        2,
        0.015,
        [m[0], m[1] - 0.04, m[2] + s * 0.1],
        [m[0] + 0.14 * C(d) - u[0] * g * 0.1, m[1] + 0.14 * S(d) - u[1] * g * 0.1, m[2] + s * 0.23],
        0.05,
        0.03,
        1.2,
      ),
    );
  const h = pt(1);
  for (const s of [1, -1])
    L.push(
      limb(
        4,
        0,
        [h[0], h[1] + 0.035, h[2] + s * 0.086],
        [h[0] + 0.001, h[1] + 0.035, h[2] + s * 0.086],
        0.034,
        0.034,
      ),
      limb(
        3,
        0,
        [h[0] + 0.008, h[1] + 0.037, h[2] + s * 0.108],
        [h[0] + 0.009, h[1] + 0.037, h[2] + s * 0.108],
        0.019,
        0.019,
      ),
    );
  const wet = (x0, age) => {
    if (age <= 0 || age >= 1) return;
    const r = 0.1 + 0.3 * age,
      H = 0.5 * S(age * Math.PI);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + 0.3,
        q = 1 + 0.35 * S(i * 2.4),
        x = x0 + r * C(a),
        z = r * S(a) * 0.8;
      L.push(
        limb(
          4,
          0.03,
          [x0 + r * 0.7 * C(a), 0, r * 0.56 * S(a)],
          [x, H * q * 0.55, z],
          0.06 * (1.1 - age),
          0.018,
        ),
      );
      const y = H * q * 0.55 + 0.09 + 0.1 * age;
      L.push(
        limb(
          4,
          0.02,
          [x * 1.02, y, z * 1.02],
          [x * 1.02, y + 0.01, z * 1.02],
          0.03 * (1.2 - age),
          0.03 * (1.2 - age),
        ),
      );
    }
  };
  wet(-0.96, (ph + 0.04) / 0.4);
  wet(0.96, (ph - 0.72) / 0.4);
  wet(0.96, (ph + 0.28) / 0.4);
  return solid(
    L.filter((p) => p[0] === 'e' || Math.max(p[5], p[8]) > -0.3),
    cell,
  );
}

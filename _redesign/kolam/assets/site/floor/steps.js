/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Bare feet, dusted with flour: whoever drew this went along beside it, and out by the gate.
import { phone, flour } from '../stage.js';
import { R } from './flowers.js';
import { TAU } from './things.js';

export function foot(x, z, dir, left, k = 1) {
  const s = phone() ? 0.62 : 0.92,
    c = Math.cos(dir),
    d = Math.sin(dir),
    m = left ? -1 : 1,
    put = (u, v, ru, rv, n, a) => {
      for (let i = 0; i < n * k; i++) {
        const t = R() * TAU,
          q = Math.sqrt(R()),
          e = (u + Math.cos(t) * q * ru) * s * m,
          f = (v + Math.sin(t) * q * rv) * s;
        if (Math.sin(e * 900 + f * 340) * Math.sin(f * 760 - e * 210) > 0.55) continue;
        flour.add(
          x + c * f - d * e,
          z + d * f + c * e,
          2.2 + R() * 2.2,
          a * (0.75 + 0.9 * R()),
          0.93,
          0.9,
          0.85,
        );
      }
    };
  put(0, -0.088, 0.024, 0.029, 520, 0.3);
  put(0.013, -0.03, 0.013, 0.048, 330, 0.2);
  put(0, 0.046, 0.037, 0.03, 760, 0.32);
  put(-0.028, 0.098, 0.0115, 0.0135, 130, 0.34);
  [
    [-0.008, 0.106, 0.0085],
    [0.009, 0.102, 0.0078],
    [0.024, 0.094, 0.0072],
    [0.037, 0.081, 0.0066],
  ].forEach(([a, b, r]) => put(a, b, r, r * 1.15, 70, 0.32));
}

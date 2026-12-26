/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Somebody running for all they are worth.
import { C, S, TAU, egg, joint, limb, solid, wrap } from './clay.js';
import { mix, smooth } from '../kit/shape.js';

export function runner(ph, cell) {
  const T = TAU * ph,
    up = 0.05 * Math.abs(S(T)) + 0.02,
    hip = [0, 0.68 + up, 0],
    neck = [0.13, 1.13 + up, 0],
    hd = [0.2, 1.34 + up, 0],
    L = [
      limb(1, 0.06, hip, neck, 0.13, 0.145),
      limb(0, 0.03, neck, hd, 0.06, 0.06),
      egg(0, 0.03, hd, [0.125, 0.145, 0.12]),
      limb(3, 0.03, [hd[0] - 0.06, hd[1] + 0.07, 0], [hd[0] + 0.03, hd[1] + 0.11, 0], 0.1, 0.07),
      limb(0, 0.02, [hd[0] + 0.11, hd[1] - 0.01, 0], [hd[0] + 0.14, hd[1] - 0.015, 0], 0.028, 0.02),
    ];
  for (const s of [1, -1]) {
    const q = wrap(ph + (s > 0 ? 0 : 0.5));
    let x, y;
    if (q < 0.32) {
      x = mix(0.26, -0.34, q / 0.32);
      y = 0;
    } else {
      const r = (q - 0.32) / 0.68;
      x = mix(-0.34, 0.26, smooth(0, 1, r)) + 0.16 * S(r * Math.PI);
      y = 0.42 * Math.pow(S(r * Math.PI), 0.8) * (1.1 - 0.4 * r);
    }
    const [jx, jy, fx, fy] = joint(hip[0], hip[1], x, 0.07 + y, 0.35, 0.36, 1),
      Z = s * 0.075,
      a = -Math.atan2(fx - jx, jy - fy);
    L.push(
      limb(2, 0.04, [hip[0], hip[1], Z], [mix(hip[0], jx, 0.62), mix(hip[1], jy, 0.62), Z], 0.105, 0.08),
      limb(0, 0.02, [hip[0], hip[1], Z], [jx, jy, Z], 0.08, 0.056),
      limb(0, 0.02, [jx, jy, Z], [fx, fy, Z], 0.056, 0.036),
      limb(
        1,
        0.015,
        [fx - 0.02, fy - 0.015, Z],
        [fx + 0.13 * C(-a * 0.6), fy - 0.02 + 0.13 * S(-a * 0.6), Z],
        0.046,
        0.038,
      ),
    );
    const sw = -0.95 * C(TAU * (q - 0.02)),
      sh = [neck[0] - 0.01, neck[1] - 0.05, s * 0.15],
      el = [sh[0] + 0.24 * S(sw), sh[1] - 0.24 * C(sw), s * 0.2],
      fw = sw + 1.45;
    L.push(
      limb(
        1,
        0.03,
        sh,
        [mix(sh[0], el[0], 0.5), mix(sh[1], el[1], 0.5), mix(sh[2], el[2], 0.5)],
        0.062,
        0.055,
      ),
      limb(0, 0.02, sh, el, 0.048, 0.042),
      limb(0, 0.02, el, [el[0] + 0.22 * S(fw), el[1] - 0.22 * C(fw), s * 0.15], 0.042, 0.04),
    );
  }
  return solid(L, cell);
}

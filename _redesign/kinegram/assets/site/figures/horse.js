/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A full gallop: hind, hind, fore, fore, then nothing on the ground at all. `ph` is how far into the stride, 0 to 1.
import { C, S, TAU, joint, limb, solid, wrap } from './clay.js';
import { mix, smooth } from '../kit/shape.js';

export function horse(ph, cell) {
  const T = TAU * ph,
    up = 0.06 + 0.07 * S(T - 2.1),
    tip = 0.12 * S(T + 0.9),
    P = (x, y) => [x * C(tip) - (y - 0.98) * S(tip), 0.98 + up + x * S(tip) + (y - 0.98) * C(tip), 0],
    z = (p, d) => [p[0], p[1], d],
    nk = 0.78 - 0.17 * S(T + 0.6),
    w = P(0.34, 1.1),
    poll = [w[0] + 0.6 * C(nk), w[1] + 0.6 * S(nk), 0],
    hd = -0.62 - 0.2 * S(T + 0.6),
    nose = [poll[0] + 0.36 * C(hd), poll[1] + 0.36 * S(hd), 0],
    L = [];
  L.push(
    limb(0, 0.1, P(-0.36, 1.03), P(0.02, 0.97), 0.25, 0.235),
    limb(0, 0.1, P(0.02, 0.97), P(0.36, 1.02), 0.235, 0.255),
    limb(0, 0.1, w, poll, 0.2, 0.1),
    limb(0, 0.06, poll, nose, 0.115, 0.062),
    limb(
      0,
      0.03,
      [poll[0] - 0.03, poll[1] + 0.06, 0.05],
      [poll[0] - 0.05, poll[1] + 0.19, 0.06],
      0.035,
      0.012,
    ),
    limb(
      0,
      0.03,
      [poll[0] - 0.03, poll[1] + 0.06, -0.05],
      [poll[0] - 0.05, poll[1] + 0.19, -0.06],
      0.035,
      0.012,
    ),
  );
  const m0 = [w[0] - 0.13, w[1] + 0.16, 0];
  for (let i = 0; i < 6; i++) {
    const t = i / 5,
      a = [mix(m0[0], poll[0] - 0.05, t), mix(m0[1], poll[1] + 0.09, t), 0];
    L.push(
      limb(
        1,
        0.03,
        a,
        [a[0] - 0.15 - 0.03 * S(T + i), a[1] + 0.03 + 0.04 * S(T * 1 + i * 1.3), 0],
        0.055,
        0.02,
        1.3,
      ),
    );
  }
  let t0 = P(-0.58, 1.14);
  for (let i = 0; i < 4; i++) {
    const a = 2.75 + 0.35 * S(T - i * 0.8) + i * 0.12,
      n = [t0[0] + 0.19 * C(a), t0[1] + 0.19 * S(a) * 0.6 - 0.02 * i, 0.02 * S(T + i)];
    L.push(limb(1, 0.04, t0, n, 0.062 - i * 0.005, 0.066 - i * 0.016, 1.2));
    t0 = n;
  }
  [
    [0, 0.36],
    [0.1, -0.36],
    [0.33, 1.36],
    [0.45, -1.36],
  ].forEach(([o, id]) => {
    const fore = Math.abs(id) > 1,
      side = Math.sign(id),
      H = fore ? P(0.36, 0.9) : P(-0.42, 0.98),
      q = wrap(ph - o);
    let x, y;
    if (q < 0.26) {
      x = mix(0.37, -0.4, q / 0.26);
      y = 0;
    } else {
      const s = (q - 0.26) / 0.74,
        r = smooth(0, 1, s);
      x = mix(-0.4, 0.37, r) + (fore ? 0.1 * S(s * Math.PI) : -0.04 * S(s * Math.PI));
      y = (fore ? 0.46 : 0.36) * Math.pow(S(s * Math.PI), 0.85);
    }
    const g = q < 0.26 ? 1 : 0,
      [jx, jy, fx, fy] = joint(
        H[0],
        H[1],
        H[0] + x,
        0.13 + y + (g ? 0 : up * 0.5),
        fore ? 0.4 : 0.46,
        fore ? 0.42 : 0.44,
        fore ? 1 : -1,
      ),
      Z = side * 0.105,
      bendy = g ? 0 : 0.5 * S(q * Math.PI);
    L.push(
      limb(0, 0.07, z(H, Z * 0.8), [jx, jy, Z], fore ? 0.125 : 0.165, 0.056),
      limb(0, 0.03, [jx, jy, Z], [fx, fy, Z], 0.055, 0.036),
      limb(1, 0.015, [fx, fy, Z], [fx + 0.05 - bendy * 0.13, fy - 0.075 - bendy * 0.01, Z], 0.042, 0.058),
    );
  });
  const c = P(-0.02, 1.1),
    e0 = [poll[0] + 0.1 * C(hd) - 0.02, poll[1] + 0.1 * S(hd) + 0.04];
  L.push(
    limb(3, 0, [e0[0], e0[1], 0.083], [e0[0] + 0.001, e0[1], 0.083], 0.019, 0.019),
    limb(3, 0, [e0[0], e0[1], -0.083], [e0[0] + 0.001, e0[1], -0.083], 0.019, 0.019),
  );
  return solid(L, cell, (k, x, y, zz) =>
    k === 0 &&
    Math.abs((x - c[0]) * C(tip) + (y - c[1]) * S(tip)) < 0.2 &&
    y > c[1] - 0.14 &&
    Math.abs(zz) < 0.3
      ? 2
      : k,
  );
}

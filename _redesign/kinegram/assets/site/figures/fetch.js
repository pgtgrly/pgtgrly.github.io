/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch, at a gallop, bringing it back. Colours: 0 ivory shell, 1 teal, 2 paws. The hard pieces are put on by cast/fetch.js.
import { C, S, TAU, block, facing, joint, limb, solid, wrap } from './clay.js';
import { mix, smooth } from '../kit/shape.js';

export const HEAD = [0.27, 0.235, 0.22]; // half its width, height and depth
const GROUND = 0.28; // the part of a stride that a paw spends on the floor
const BEAT = [
  // when each paw comes down, which end it is at, which side, how far that hip is along the body
  [0, -1, 1],
  [0.1, -1, -1],
  [0.42, 1, 1],
  [0.53, 1, -1],
];

export function fetch(ph, cell) {
  const T = TAU * ph,
    up = 0.05 + 0.07 * S(T - 2.1),
    tip = 0.17 * S(T + 0.9),
    P = (x, y, z = 0) => [x * C(tip) - (y - 0.5) * S(tip), 0.5 + up + x * S(tip) + (y - 0.5) * C(tip), z],
    neck = P(0.3, 0.6),
    head = facing([neck[0] + 0.2, neck[1] + 0.27 - 0.05 * S(T + 0.4), 0.03], 0.86, 0.07 * S(T + 1)),
    parts = [
      limb(1, 0.06, P(-0.26, 0.5), P(0.2, 0.5), 0.185, 0.2),
      limb(0, 0.012, P(-0.27, 0.555), P(0.17, 0.57), 0.17, 0.18),
      limb(1, 0.05, P(0.2, 0.55), [neck[0] + 0.09, neck[1] + 0.09, 0.01], 0.15, 0.125),
      block(0, 0, head, [0, 0, 0], HEAD, 0.105),
      block(0, 0.03, head, [0, -0.12, 0.26], [0.155, 0.095, 0.14], 0.075),
    ];
  for (const [beat, end, side] of BEAT)
    leg(parts, wrap(ph - beat), P(end > 0 ? 0.2 : -0.28, 0.46), end, side);
  ear(parts, head, T);
  return { ...solid(parts, cell), head, neck, back: P(-0.43, 0.6), hip: P(-0.27, 0.5) };
}

function leg(parts, q, hip, end, side) {
  const down = q < GROUND,
    r = down ? q / GROUND : (q - GROUND) / (1 - GROUND),
    x = down ? mix(0.27, -0.29, r) : mix(-0.29, 0.27, smooth(0, 1, r)) + 0.08 * S(r * Math.PI),
    y = down ? 0 : 0.2 * Math.pow(S(r * Math.PI), 0.85),
    [jx, jy, fx, fy] = joint(hip[0], hip[1], hip[0] + x, 0.06 + y, 0.23, 0.23, end),
    Z = side * 0.125;
  parts.push(
    limb(1, 0.05, [hip[0], hip[1], Z * 0.8], [jx, jy, Z], 0.115, 0.066),
    limb(0, 0.02, [jx, jy, Z], [fx, fy, Z], 0.06, 0.05),
    limb(2, 0.015, [fx - 0.01, fy, Z], [fx + 0.085, fy - 0.004, Z], 0.062, 0.056, 0.85),
  );
}

// one ear has given up. It is always a little behind the rest of him
function ear(parts, head, T) {
  let a = head.to(-0.24, 0.19, -0.02);
  for (let i = 0; i < 4; i++) {
    const lift = 0.55 + 0.75 * S(T + 2.6 - i * 0.75) - i * 0.16,
      z = [
        a[0] - 0.115 * C(lift - 0.55),
        a[1] - 0.115 * C(lift) * 0.9 + 0.05 * S(lift),
        a[2] + 0.045 - 0.02 * i,
      ];
    parts.push(limb(1, 0.025, a, z, 0.07 + 0.012 * i, 0.078 + (i === 3 ? -0.02 : 0.01 * i), 1.35));
    a = z;
  }
}

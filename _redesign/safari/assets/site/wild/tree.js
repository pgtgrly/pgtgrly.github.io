/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The tree of this land: a crooked trunk that opens like a hand, and flat shelves of leaves on top. Its edge is made of cards,
// `sprays` says where.
import { clay } from '../sculpt.js';
import { BARK, LEAVES } from '../stuffs.js';
import { random, sin, cos, TAU } from '../paintbox.js';

export const bones = [
  [-1, 0, 0, 0],
  [0, 0, 3.2, 0],
];
export const { gait, pace, head, long } = { gait: 1, pace: 0, head: 5, long: 9 };
const SHELVES = [
  [0.2, 6.3, 0.1, 2.9, 0.42],
  [-1.9, 5.7, 0.5, 1.7, 0.34],
  [2.1, 5.5, -0.4, 1.8, 0.34],
  [0.5, 5.6, 1.7, 1.4, 0.3],
  [-0.5, 5.9, -1.6, 1.5, 0.3],
];

export function* model(cell = 0.24, trunk = 0.16) {
  const m = clay(),
    b = { ink: '#5b4038', kind: BARK };
  m.limb([0, -0.2, 0], 0.34, [0.12, 1.4, 0.05], 0.22, { ...b, melt: 0.2 });
  m.limb([0.12, 1.4, 0.05], 0.22, [-0.1, 2.7, 0], 0.18, { ...b, melt: 0.12 });
  yield* m.skin(trunk, { floor: -0.2, shade: 0.5 });
  for (const [x, y, z] of SHELVES) {
    const h = 2.2 + 0.25 * sin(x * 7);
    m.tube([[-0.05, h, 0], [x * 0.35, h + (y - h) * 0.42, z * 0.35], [x * 0.75, h + (y - h) * 0.72, z * 0.8], [x, y - 0.1, z]], [0.16, 0.12, 0.08, 0.04], { ...b, round: 6 }); // prettier-ignore
  }
  for (const [x, y, z, r, h] of SHELVES)
    m.egg([x, y, z], [r, h, r * 0.8], { ink: '#5f6a2c', kind: LEAVES, bone: 1, melt: 0.2 });
  yield* m.skin(cell, {
    shade: 0.8,
    rough: (x, y, z) =>
      0.13 * sin(x * 3.7 + z * 2.1) * sin(z * 4.3 - x * 1.7) + 0.08 * sin(x * 8.1 + y * 5) * sin(z * 7.7),
  });
  return m.done();
}
export const pose = (turns, { time = 0, seed = 0 }) => {
  turns.fill(0);
  turns[3] = 0.006 * sin(time * 0.9 + seed * 9);
  turns[5] = 0.008 * sin(time * 1.1 + seed * 5);
  return turns;
};
const r = random(44);
export const sprays = SHELVES.flatMap(([x, y, z, R]) =>
  Array.from({ length: Math.round(R * 4) }, (_, i) => {
    const a = (i / Math.round(R * 4)) * TAU + r();
    return [x + cos(a) * R * 0.95, y - 0.05 + r() * 0.25, z + sin(a) * R * 0.76, 1.3 + r() * 0.9, r() - 0.5];
  }),
);

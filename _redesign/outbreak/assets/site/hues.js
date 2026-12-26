/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The colours of the trails. They run into each other, round and round.
import { mix } from './kit/shape.js';

// The title colours, in the order the pen goes through them.
const INKS = [
  [1, 0.27, 0.2],
  [1, 0.5, 0.06],
  [1, 0.74, 0.06],
  [0.34, 0.72, 0.22],
  [0.02, 0.66, 0.58],
  [0.06, 0.5, 0.92],
  [0.36, 0.31, 0.93],
  [0.76, 0.24, 0.82],
  [1, 0.22, 0.48],
];
export function ink(t) {
  const f = (((t % 1) + 1) % 1) * INKS.length;
  const a = INKS[Math.floor(f)];
  const b = INKS[(Math.floor(f) + 1) % INKS.length];
  return a.map((v, i) => mix(v, b[i], f % 1));
}

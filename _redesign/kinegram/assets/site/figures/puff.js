/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Smoke, t from 0 to 1.
import { C, S, egg, solid } from './clay.js';

export function puff(t, cell) {
  const L = [],
    n = 11;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4,
      y = 1 - (2 * (i + 0.5)) / n,
      r = Math.sqrt(1 - y * y),
      R = 0.3 + 0.34 * t,
      s = (0.3 - 0.2 * t) * (0.75 + 0.35 * S(i * 3.1));
    L.push(egg(i % 3 ? 0 : 1, 0.08, [R * r * C(a), 0.55 + R * y * 0.8 + t * 0.5, R * r * S(a)], [s, s, s]));
  }
  return solid(L, cell);
}

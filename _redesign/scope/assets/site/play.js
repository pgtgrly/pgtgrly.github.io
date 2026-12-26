/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Your turn: two notes, one across and one up. Or your own line.
import { TAU } from './kit/shape.js';
import { P } from './signal.js';

export function play(s, w) {
  const out = [];
  if (s.ink?.length) {
    for (const q of s.ink) if (q.length > 1) out.push(P(q, 1.4));
    if (!s.down) {
      s.age = (s.age || 0) + w.dt;
      if (s.age > 9) s.ink = [];
    }
    return out.length
      ? out
      : [
          P(
            [
              [0, 0],
              [0.01, 0],
            ],
            1,
          ),
        ];
  }
  const [a, b] = w.notes,
    g = (x, y) => (y ? g(y, x % y) : x),
    d = g(a, b),
    p = a / d,
    q = b / d,
    n = Math.min(1500, 120 * Math.max(p, q)),
    ph = w.t * 0.35 + s.ph;
  s.ring = Math.max(0.0, (s.ring ?? 1) - w.dt * 0.05);
  const L = [],
    k = 2.55,
    m = 0.14;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * TAU;
    L.push([
      (k * 1.25 * (Math.sin(p * t + ph) + m * Math.sin(3 * p * t + ph))) / (1 + m),
      (k * (Math.sin(q * t) + m * Math.sin(2 * q * t + ph))) / (1 + m),
    ]);
  }
  out.push(P(L, 1.35));
  return out;
}

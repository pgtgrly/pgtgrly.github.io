/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The penguin who comes with the featured game, on the line between the other two. When the line jumps, so does he.
import { TAU } from './kit/shape.js';
import { ring } from './signal.js';

export const HIGH = 2.0;
export function fizz({ t, x, y, k = 1, scared = 0, flap = 0 }) {
  const out = [],
    X = (v) => x + v * k,
    Y = (v) => y + (v + 0.93) * k,
    at = (p) => p.map(([a, b]) => [X(a), Y(b)]),
    oval = (cx, cy, rx, ry, b, from = 0, to = TAU, n = 30) =>
      out.push({ p: at(ring(cx, cy, rx, from, to, n, ry)), b });
  oval(0, 0, 0.72, 0.92, 1.15, -0.9, Math.PI + 0.9);
  oval(0, -0.1, 0.48, 0.66, 0.5, -0.6, Math.PI + 0.6);
  for (const z of [-1, 1]) {
    const f = Math.sin(t * 20) * 0.3 * Math.max(scared, flap),
      up = 0.55 * Math.max(scared, flap),
      wink = !scared && Math.sin(t * 0.9) > 0.985;
    oval(z * 0.23, 0.32, scared ? 0.11 : 0.075, scared ? 0.13 : wink ? 0.02 : 0.09, 1.7, 0, TAU, 12);
    out.push(
      {
        p: at([
          [z * 0.68, 0.2],
          [z * (1.02 + 0.1 * f), -0.25 + f * 0.5 + up],
          [z * 0.92, -0.42 + f * 0.5 + up],
          [z * 0.7, -0.15],
        ]),
        b: 1,
      },
      {
        p: at([
          [z * 0.1, -0.86],
          [z * 0.5, -0.92],
          [z * 0.42, -0.78],
        ]),
        b: 1.1,
      },
    );
  }
  out.push({
    p: at([
      [-0.13, 0.18],
      [0, 0.03],
      [0.13, 0.18],
      [-0.13, 0.18],
    ]),
    b: 1.6,
  });
  return out;
}

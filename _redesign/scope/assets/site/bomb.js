/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's mark: a cracked ball in a ring, wound out of one thread that turns.
import { TAU } from './kit/shape.js';
import { P, ring, spin } from './signal.js';

export const LIFT = [-0.35, -0.35]; // where the ball sits in its ring
const R = 1.95,
  D = [0.56, 0.83],
  E = [-0.83, 0.56];
const cap = (u, v) => [LIFT[0] + D[0] * u + E[0] * v, LIFT[1] + D[1] * u + E[1] * v];
export const CAP = cap(2.42, 0); // the fuse starts here

export function bomb([bx, by, k], angle) {
  const out = [],
    put = (p, b) =>
      out.push(
        P(
          p.map(([x, y]) => [bx + x * k, by + y * k]),
          b,
        ),
      ),
    [cx, cy] = LIFT,
    n = 520;
  put(ring(0, 0, 3.0, 0, TAU, 110), 0.95);
  put(ring(0, 0, 2.72, 0.02, TAU + 0.02, 90), 0.3);
  let run = null;
  for (let i = 0; i <= n; i++) {
    const v = i / n,
      la = (v - 0.5) * Math.PI,
      lo = v * TAU * 10 + angle,
      p = spin([Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo)], 0, 0.42),
      at = [cx + p[0] * R, cy + p[1] * R],
      b = p[2] > 0 ? 0.62 : 0.1;
    if (!run || run.b !== b) {
      if (run) {
        run.p.push(at);
        put(run.p, run.b);
      }
      run = { p: [], b };
    }
    run.p.push(at);
  }
  put(run.p, run.b);
  put(ring(cx, cy, R, 0.8, TAU + 0.8, 70), 1);
  put([cap(1.9, 0.45), cap(2.42, 0.45), cap(2.42, -0.45), cap(1.9, -0.45), cap(1.9, 0.45)], 1.1);
  put(
    [
      [-0.5, 1.05],
      [0.05, 0.55],
      [-0.35, 0.2],
      [0.5, -0.12],
      [0.1, -0.5],
      [0.75, -1.0],
    ].map(([x, y]) => [cx + 0.25 + x, cy + y + 0.1]),
    2.4,
  );
  return out;
}

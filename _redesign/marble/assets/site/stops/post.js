/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Stop 1: the walnut post that the track winds round.
import { TAU } from '../kit/shape.js';
import { at, ball, box, ring, turn } from '../kit/geo.js';
import { WALL } from '../run/lay.js';

export function post(w, { put, solid, rod, walnut, walnutV, brass }) {
  const { M } = w;
  const { x, y, z, rad } = M.post,
    g = turn(
      [
        [0, -7.6],
        [1.5, -7.6],
        [1.6, -7.2],
        [1.15, -6.9],
        [0.85, -6.2],
        [1.05, -5.7],
        [1.05, -5.4],
        [0.72, -5],
        [0.66, 0],
        [0.72, 5],
        [1, 5.6],
        [1, 5.9],
        [0.7, 6.2],
        [0.9, 6.8],
        [0.55, 7.4],
        [0.62, 7.8],
        [0.3, 8.2],
        [0, 8.3],
      ],
      48,
    );
  put(at(g, x, y, z), walnutV);
  for (const [h, s] of [
    [-5.55, 1.1],
    [5.75, 1.05],
    [-2.6, 0.75],
    [2.6, 0.75],
  ])
    put(at(ring(s, 0.08, 40, 8), x, y + h, z, Math.PI / 2), brass);
  for (let i = 0; i < 20; i++) {
    const t = (i / 4) * TAU + Math.PI + 0.4,
      k = i / 20,
      h = y + 6.2 - 11.2 * (k + 0.4 / TAU / 5) - 0.34;
    rod([x, h, z], [x + Math.cos(t) * (rad - 0.1), h, z + Math.sin(t) * (rad - 0.1)], 0.055);
  }
  put(at(ball(0.55, 32, 20), x, y + 8.7, z), brass);
  for (const h of [-7.2, 7.1]) put(at(box(2.6, 0.5, 3.6, 0.08), x, y + h, WALL + 1.8), walnut);
  solid(x, y, z, 1.4, 15, 1.4);
}

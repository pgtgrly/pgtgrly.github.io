/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Stop 2: the shelf under the loop. The robot and the dog work on it, and the letters hang from it.
import { at, box, can, ring } from '../kit/geo.js';
import { WALL } from '../run/lay.js';

export const LANE = -0.75; // how far out from the wall they walk, and the letters hang

export function shelf(w, { put, solid, rod, walnut, brass }) {
  const { x, y } = w.M.tiles,
    half = 6.3,
    bar = y + 1.2,
    top = bar + 0.62,
    deep = 3.4;
  put(at(box(half * 2, 0.34, deep, 0.07, 3), x, top - 0.17, WALL + deep / 2 + 0.02), walnut);
  put(at(box(half * 2 + 0.06, 0.07, 0.06, 0.02), x, top - 0.02, WALL + deep + 0.03), brass);
  solid(x, top - 0.17, WALL + deep / 2, half * 2, 0.34, deep);
  // the bar the letters turn on, and the two arms that carry everything
  rod([x - half + 0.3, bar, LANE], [x + half - 0.3, bar, LANE], 0.06);
  for (const s of [-1, 1]) {
    const bx = x + s * (half - 0.35);
    rod([bx, bar, LANE], [bx, top - 0.3, LANE], 0.07);
    rod([bx, bar - 0.9, WALL], [bx, top - 0.35, WALL + deep - 0.5], 0.09);
  }
  // a peg at the far end, so that nothing rolls off before it has been fetched
  const end = x + half - 1.9;
  put(at(can(0.07, 0.07, 0.5, 14), end, top + 0.22, LANE + 0.1), brass);
  put(at(ring(0.1, 0.035, 20, 8), end, top + 0.48, LANE + 0.1), brass);
  return { x0: x - half, x1: x + half, end, y: top, z: LANE };
}

/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The letters of the featured app, in a row in front of the hole. The late ones come round the back of it, behind Fetch;
// and whoever waits too long loses them all, the last letter first.
import { clamp, mix, smooth } from '../kit/shape.js';
import { KIND } from '../glsl/things.js';
import { CELLS } from '../space/letters.js';
import { arc, orbit, polar, sized } from '../space/sight.js';
import { tiles } from '../speller.js';

export const TAKEN = 19; // seconds after the bomb was let go
const EACH = 0.8;
const COME = 2.2;
export const row = tiles.slice(0, CELLS);
export const late = row.filter((tile) => tile.late);
export const allGone = TAKEN + row.length * EACH + 2.6;

/* t: since the bomb was let go. slots: where each belongs. trip(s): where Fetch was s seconds ago, or null. half: how big on the screen */
export function lettersAt({ C, t, first, slots, trip, half, clock }) {
  const out = [];
  row.forEach((tile, i) => {
    const slot = slots[i];
    const place = polar(C, slot);
    let X = slot;
    let turned = [Math.sin(clock * 0.7 + i * 1.3) * 0.16, 0.12 + Math.sin(clock * 0.9 + i) * 0.07];
    if (tile.late) {
      const n = i - (row.length - late.length);
      const came = trip(0.42 * (n + 1));
      if (!came) return;
      if (came.left > 0) {
        const home = smooth(0.36, 0, came.left);
        X = arc(came.X, slot, home);
        turned = [mix(clock * 1.4 + i, turned[0], home), mix(clock * 0.9, turned[1], home)];
      }
    } else if (!first) {
      const k = clamp((t - 0.2 - i * 0.3) / COME);
      if (k <= 0) return;
      const e = smooth(0, 1, k);
      X = orbit(C, { r: mix(34, place.r, e), turn: mix(Math.PI, place.turn, e), way: place.way });
      turned = [mix(5 + i, turned[0], e), turned[1]];
    }
    // and in: nearer to the hole a thing falls faster, is drawn out, and its light goes red
    const z = clamp((t - TAKEN - (row.length - 1 - i) * EACH) / 2.6);
    if (z >= 1) return;
    const r = mix(place.r, 2.02, z ** 2.2);
    if (z > 0) X = orbit(C, { r, turn: place.turn, way: place.way + 1.5 * z ** 3 });
    const g = Math.sqrt(1 - 2 / r);
    out.push({
      X,
      size: sized(C, slot, half),
      is: [tile.late ? KIND.late : KIND.letter, i, z > 0 ? clamp(0.3 + 0.76 * g) : 1, smooth(0, 0.2, g)],
      how: [turned[0] + z * 5, turned[1] + z * 3, 1 + 2.2 * z ** 5, 0],
    });
  });
  return out;
}
/* a place for each letter, evenly from x0 to x1 */
export const slotsFrom = (put, x0, x1, y) =>
  row.map((_, i) => put(mix(x0, x1, row.length > 1 ? i / (row.length - 1) : 0.5), y));

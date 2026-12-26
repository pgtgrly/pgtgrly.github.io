/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Stop 4: five beams that the marbles drop onto, one for each of the newest posts.
import { at, box } from '../kit/geo.js';
import { WALL } from '../run/lay.js';

const NOTES = [349.2, 293.7, 261.6, 220, 174.6]; // each beam is a bar of a marimba, lower as they go down

export function beams(w, { put, solid, rod, slab, brass, steel }) {
  const { M, hear } = w;
  for (const [i, b] of M.bars.entries()) {
    put(at(box(b.w, b.h, b.d, 0.1, 3), b.x, b.y, 0.2), slab);
    solid(b.x, b.y, 0.2, b.w, b.h, b.d);
    for (const s of [-1, 1]) {
      put(at(box(0.5, b.h + 0.3, b.d + 0.16, 0.05), b.x + s * (b.w / 2 - 0.9), b.y, 0.2), brass);
      rod([b.x + s * (b.w / 2 - 0.9), b.y, -0.7], [b.x + s * (b.w / 2 - 0.9), b.y, WALL], 0.16, steel);
    }
    hear.push({ t: M.hits[i], f: () => w.noise('beam', { hz: NOTES[i], pan: b.x / 16 }) });
  }
}

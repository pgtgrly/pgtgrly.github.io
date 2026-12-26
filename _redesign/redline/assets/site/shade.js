/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The dark round his words: where they lie no lamp is lit, and round them the lamps come back one by one.
import { LINES } from './tube.js';

const FEATHER = 15; // lines
const PATTERN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

/** boxes: [left, top, right, bottom] in lamps. ratio: how wide a lamp is for its height. */
export function cover(levels, columns, boxes, ratio) {
  const wide = FEATHER / ratio;
  for (const [l, t, r, b] of boxes) {
    const [x0, x1] = [Math.max(0, Math.floor(l - wide)), Math.min(columns, Math.ceil(r + wide))];
    const [y0, y1] = [Math.max(0, Math.floor(t - FEATHER)), Math.min(LINES, Math.ceil(b + FEATHER))];
    for (let y = y0; y < y1; y++) {
      const dy = Math.max(t - y, y - b, 0) / FEATHER;
      for (let x = x0, i = y * columns + x0; x < x1; x++, i++) {
        if (!levels[i]) continue;
        const dx = Math.max(l - x, x - r, 0) / wide;
        const far = Math.min(1, dx * dx + dy * dy);
        levels[i] = Math.floor(levels[i] * far + PATTERN[(y & 3) * 4 + (x & 3)] * 0.98);
      }
    }
  }
  return levels;
}

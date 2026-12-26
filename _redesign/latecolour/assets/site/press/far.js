/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The far town, in colour alone, and two rows of houses behind the street.
import { X } from './town.js';
import { tint, WALLS, ROOFS } from './inks.js';

export function farTown({ p, r, pick, chimney, tank, aerial, house }) {
  // --- the far town: colour alone, no line at all
  for (const [z, y, c, hh] of [
    [-88, -6, [0, 0.1, 0.16, 0.16], 26, 1],
    [-62, -6, [0.1, 0.22, 0.1, 0.1], 19, 2],
  ]) {
    p.front(z);
    let x = -70;
    while (x < 340) {
      const w = 5 + r() * 8,
        h = hh * (0.45 + 0.55 * r());
      const q =
        r() < 0.45
          ? [
              [x, y],
              [x + w, y],
              [x + w, y + h],
              [x + w / 2, y + h + 2 + r() * 4],
              [x, y + h],
            ]
          : [
              [x, y],
              [x + w, y],
              [x + w, y + h],
              [x + w * 0.7, y + h],
              [x + w * 0.7, y + h + 1.4],
              [x + w * 0.5, y + h + 1.4],
              [x + w * 0.5, y + h],
              [x, y + h],
            ];
      p.fill(q, tint(c, 0.8 + 0.5 * r()));
      x += w * (0.9 + r() * 0.5);
    }
  }
  // --- two rows of houses behind the street
  let x = -44;
  while (x < 318) {
    const w = 6 + r() * 5,
      h = 7 + r() * 6,
      g = r() < 0.6 ? 1.6 + r() * 2 : 0;
    house(x, w, -4, h, -34 - r() * 4, 7, {
      wall: tint(pick(WALLS), 0.55),
      roof: tint(pick(ROOFS), 0.6),
      gable: g,
      fine: 0.45,
      tiles: 0.12,
      pane: 'sash',
    });
    x += w + r() * 1.6;
  }
  const near = (a, b) => X.some((c, i) => c > a - 11 && c < b + 11 && i !== 1);
  x = -36;
  while (x < 306) {
    const w = 6 + r() * 5,
      low = near(x, x + w),
      h = low ? 3 + r() * 3.4 : 5 + r() * 6,
      g = r() < 0.65 ? 1.8 + r() * 1.8 : 0,
      z = -15 - r() * 3,
      y = house(x, w, -3, h, z, 7, { gable: g, fine: 0.75, tiles: 0.4, wall: pick(WALLS) });
    if (r() < 0.7) chimney(x + w * (0.2 + r() * 0.5), y - (g ? 0.8 : 0), z - 3.6, 1.5 + r());
    if (r() < 0.3 && !g) tank(x + w * 0.5, y, z - 3.4, 0.9);
    if (r() < 0.4) aerial(x + w * 0.8, y - (g ? 0.6 : 0), z - 3.4, 2.4);
    x += w + r() * 2;
  }
}

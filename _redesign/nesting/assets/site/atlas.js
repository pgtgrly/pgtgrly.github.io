/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small painted things on one sheet of sixteen: people without letters, flowers for those who knock, and a plain white.
import { cos, sin } from './paintbox.js';
import { GOLD, bloom, peony, leaf, bud, berry, scroll } from './flowers.js';
import { ROSE, PALE, FLAME, LAKE, MOSS } from './mother.js';
import { letterDoll } from './ten.js';

export const cell = (i, inset = 0) => [
  ((i % 4) + inset) / 4,
  (Math.floor(i / 4) + inset) / 4,
  (1 - 2 * inset) / 4,
  (1 - 2 * inset) / 4,
];
export const WHITE = cell(15, 0.3),
  PEOPLE = 4, // cells 0 to 3
  FLOWERS = [4, 5, 6, 7, 8, 9], // for a knock
  BOUQUET = 10;
const heart = [GOLD, '#5a0d18'];

export function smallThing(c, i) {
  if (i < PEOPLE) return letterDoll(c, [10, 11, 13, 16][i]);
  if (i === 15) {
    c.fillStyle = '#fff';
    return c.fillRect(0, 0, 1, 1);
  }
  c.translate(0.5, 0.5);
  const k = i - 4;
  if (k < 6) {
    for (const [a, r] of [[0.6, 0.44], [2.5, 0.42], [-1.6, 0.44], [-2.7, 0.36]]) leaf(c, cos(a) * 0.1, sin(a) * 0.1, r, a, MOSS); // prettier-ignore
    if (k % 2) peony(c, 0, 0, 0.31, 0.3, [PALE, LAKE, ROSE][k >> 1]);
    else bloom(c, 0, 0, 0.32, 0.2, [FLAME, PALE, LAKE][k >> 1], heart);
  } else if (i === BOUQUET) {
    for (const s of [-1, 1]) {
      for (const [x, y, r, a] of [[0.1, 0.14, 0.3, 2.2], [0.22, 0.05, 0.24, 1.6], [0.14, -0.1, 0.3, 0.7], [0.3, 0.12, 0.17, 2.4], [0.04, -0.2, 0.26, 0.15]]) leaf(c, s * x, y, r, s * a, MOSS); // prettier-ignore
      bloom(c, s * 0.25, -0.02, 0.13, s, FLAME, heart);
      bud(c, s * 0.17, -0.27, 0.13, s * 0.4, ROSE, MOSS);
      bloom(c, s * 0.17, 0.24, 0.085, s, LAKE, heart, 6);
      berry(c, s * 0.38, -0.12, 0.022, FLAME);
      berry(c, s * 0.41, -0.05, 0.022, FLAME);
      berry(c, s * 0.3, 0.27, 0.02, FLAME);
      scroll(c, s * 0.3, 0.13, 0.14, s * 1.3, GOLD, s);
    }
    peony(c, 0, 0.02, 0.23, 0, PALE);
  }
}

/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Coloured sugar. A grain and the ant carrying it home share a tint.
// Points in marks are measured upwards. The far edge of this patch is north.
import { dots } from './marks.js';
const cream = [1.9, 1.64, 1.1],
  raspberry = [2.3, 0.04, 0.06],
  lemon = [2.4, 1.16, 0.06],
  mint = [0.04, 2.2, 1.92],
  blue = [0.05, 0.54, 2.5],
  violet = [1.08, 0.21, 2.4];
function syrup(motion, x, y) {
  switch (motion) {
    case 'attract':
      return y > 0.2 ? cream : x < 0 ? raspberry : blue;
    case 'pour':
      return y < -0.18 ? lemon : y > 0.13 ? mint : blue;
    case 'orbit':
      return Math.hypot(x, y) < 0.18 ? lemon : x > 0.12 && y > 0.14 ? cream : y > -0.06 ? violet : mint;
    default:
      return x + y > 0 ? mint : raspberry;
  }
}
// A small number of pools to sniff for, rather than a search through every
// grain at every step. Leave room in the batch for five drops and 190 ants.
export function crystals(app, cx, cz, size, gilded) {
  const piles = new Map();
  for (const [dx, dy] of dots(app, 920)) {
    const x = cx + dx * size,
      z = cz - dy * size * 1.23;
    const i = Math.round((x - cx) / 4),
      j = Math.round((z - cz) / 4),
      key = j * 16 + i;
    let pile = piles.get(key);
    if (!pile) {
      pile = { x: cx + i * 4, z: cz + j * 4, r: 1.9, l: [], word: true };
      piles.set(key, pile);
    }
    const tint = syrup(app.motion, dx, dy);
    const hue = gilded && Math.cos((dx + dy) * 23) > 0.18 ? cream : tint;
    const s = 0.23 + Math.random() * 0.16;
    pile.l.push([x, z, s, Math.random() * 6, Math.random() * 0.18, hue]);
  }
  return piles.values();
}

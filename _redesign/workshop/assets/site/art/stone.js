/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Stone, cut into clear flat faces: a light one on the left, a dark one on the right, black in the gaps.
import { P } from './paints.js';
import { clamp, dice, hash } from './sheet.js';

// one hanging column with a rounded foot. by makes it darker, for the ones further back.
export function column(sheet, x, y, w, h, seed, by = 0, paint = P.rock) {
  const roll = dice(seed);
  const [split, ridge] = [roll(0.5, 0.34), roll(0.82, 0.7)];
  const patch = [Math.floor(roll(h * 0.5)) + 2, 3 + Math.floor(roll(7))];
  let [l, r] = [0, 0];
  for (let j = 0; j < h; j++) {
    if (j % 5 === 4) [l, r] = [Math.floor(roll(2)), Math.floor(roll(2))];
    const foot = h - 1 - j;
    const inset = foot === 0 ? Math.ceil(w * 0.3) : foot < 3 ? Math.ceil(w * 0.14) : 0;
    const [a, b] = [l + inset, w - 1 - r - inset];
    for (let i = a; i <= b; i++) {
      const u = (i - a) / Math.max(1, b - a);
      let light = u < split ? 4 : u < ridge ? 3 : 2;
      if (i === b) light = 1;
      if (i > a && u < split && j >= patch[0] && j < patch[0] + patch[1] && i < a + 1 + w * 0.3) light = 5;
      if (j < 3) light -= 1;
      if (foot < 2) light -= 1;
      if (hash(x + (i >> 1), y + (j >> 2), seed) > 0.93) light -= 1.6;
      sheet.put(x + i, y + j, paint, clamp(Math.round(light + by), 0, 6), (u - 0.4) * 1.3, 0.2);
    }
  }
}

// a boulder lying in the grass: a bright top, a face, and a dark side
export function boulder(sheet, x, y, w, h, seed = 1, paint = P.rock) {
  const roll = dice(seed);
  const tilt = roll(0.3, -0.3);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const [u, v] = [(i / (w - 1)) * 2 - 1, j / (h - 1)];
      if (Math.abs(u) ** 2.6 + (1 - v) ** 2.2 > 1.02 + (hash(i >> 1, j >> 1, seed) - 0.5) * 0.1) continue;
      const top = v < 0.42 + u * tilt;
      let light = top ? 5 : u < 0.25 ? 3 : 2;
      if (top && v < 0.2 && u < 0.2) light = 6;
      if (j === h - 1) light = 1;
      if (!top && hash(i >> 1, j, seed) > 0.88) light -= 1;
      sheet.put(x + i, y - h + 1 + j, paint, light, u * 0.7, top ? -0.8 : 0.2);
    }
}

const CRYSTAL = {
  a: [P.teal, 4],
  b: [P.teal, 2],
  A: [P.teal, 5],
  c: [P.dusk, 6],
  d: [P.dusk, 5],
  e: [P.dusk, 3],
};
export const crystal = (sheet, x, y, i) =>
  sheet.stamp(
    x,
    y,
    i % 2
      ? ['.b.', 'bAb', 'baab', 'bAab', 'baab', '.bb.']
      : ['.c.', 'cde', 'cde', 'cde', 'cde', 'cde', '.ee'],
    CRYSTAL,
  );

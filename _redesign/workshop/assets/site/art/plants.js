/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small plants: flowers, mushrooms, shrubs, and single lumps of ivy for a wall.
import { foliage, vine } from './leaves.js';
import { P } from './paints.js';
import { dice } from './sheet.js';

// a lump of ivy
export const clump = (sheet, x, y, r, seed, { paint, light = 0, squash = 0.85 } = {}) =>
  foliage(sheet, [[x, y, r, squash]], seed, { paint, light });

// ivy that hangs down from a point
export const hang = (sheet, x, y, long, seed, { paint, light = 0 } = {}) =>
  vine(sheet, x, y, long, seed, { paint, light });

const BLOOM = {
  a: [P.rose, 5.2],
  b: [P.rose, 3.6],
  c: [P.lamp, 5],
  d: [P.tile, 5.6],
  e: [P.tile, 4],
  s: [P.leaf, 4],
  t: [P.leaf, 2.8],
};
const FLOWERS = [
  ['.a.', 'aca', '.b.', '.s.', '.st', '.s.'],
  ['d.d', 'ded', '.e.', '.s.', 'ts.'],
  ['.d.', 'dcd', '.d.', '.s.', '.s.', 'ts.', '.st'],
];
export const flower = (sheet, x, y, i) => {
  const rows = FLOWERS[i % FLOWERS.length];
  sheet.stamp(Math.round(x) - 1, Math.round(y) - rows.length + 1, rows, BLOOM);
};

const CAP = {
  a: [P.rose, 5.4, -0.4, -0.6],
  b: [P.rose, 4.1, 0, -0.5],
  c: [P.rose, 2.8, 0.5, 0],
  w: [P.cream, 6],
  s: [P.cream, 4.6],
  d: [P.cream, 3.2],
};
export const mushroom = (sheet, x, y, big = false) =>
  sheet.stamp(
    Math.round(x) - (big ? 4 : 2),
    Math.round(y) - (big ? 7 : 4),
    big
      ? [
          '...aab...',
          '.aawabbb.',
          'aabbbwbbc',
          'cwbbbbbcc',
          '...sds...',
          '...ssd...',
          '...ssd...',
          '..sssdd..',
        ]
      : ['.ab..', 'awbbc', 'cbbcc', '..s..', '..sd.'],
    CAP,
  );

// a small round-topped shrub with blossom in it
export function shrub(sheet, x, y, r, seed, bloom = P.rose) {
  foliage(sheet, [[x, y - r * 0.6, r, 0.8]], seed, { small: r < 5 });
  const roll = dice(seed + 9);
  for (let i = 0; i < r * 0.7; i++)
    sheet.put(x + roll(r, -r) * 0.7, y - r * 0.6 + roll(r, -r) * 0.5, bloom, 5, -0.2, -0.4);
}

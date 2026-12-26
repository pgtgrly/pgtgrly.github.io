/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The things on the threads: which fifty there are, how many of each, and what colours they were dipped in.
import { rng } from './kit/shape.js';
import { V, finely, join } from './things/cut.js';
import { big } from './things/big.js';
import { outings } from './things/outings.js';
import { house } from './things/house.js';
import { kitchen } from './things/kitchen.js';
import { drawer } from './things/drawer.js';

// the order counts: it is the order the places in hang.js were worked out in
export const THINGS = { ...big, ...outings, ...house, ...kitchen, ...drawer };
// how many of each hang in the hall
export const STOCK = {
  door: 10,
  boat: 3,
  ladder: 7,
  steps: 4,
  bicycle: 5,
  cello: 4,
  chair: 14,
  stool: 7,
  kite: 12,
  umbrella: 10,
  brolly: 8,
  oar: 9,
  ski: 9,
  trumpet: 7,
  lamp: 13,
  desklamp: 7,
  suitcase: 11,
  frame: 10,
  tyre: 8,
  bucket: 10,
  can: 7,
  teapot: 9,
  mug: 18,
  fish: 24,
  broom: 6,
  spade: 7,
  book: 30,
  boot: 18,
  hat: 18,
  bottle: 17,
  pan: 12,
  spoon: 42,
  fork: 28,
  pencil: 30,
  plank: 18,
  rule: 18,
  hammer: 13,
  wrench: 13,
  key: 26,
  ball: 26,
  crate: 9,
  clock: 5,
  racket: 8,
  hanger: 9,
  saw: 6,
  pin: 10,
  scissors: 13,
  bulb: 13,
  dice: 38,
  bell: 9,
  brush: 12,
};
export const DIPS = [
  ['#e8260f', '#ff4b12', '#ff5a1f', '#ffa50c', '#ffb703', '#d8123c', '#f23a6b', '#ffc21f'],
  ['#0d0e12', '#101218', '#0b1022', '#121316', '#0e0f12'],
  ['#0f3bd6', '#1652f0', '#00808a', '#0a7f4f', '#1a2fa0'],
  ['#f7f3e9', '#f4f0e6'],
]; // warm, black, blue and green, ivory
const AMBER = new Set(['#ffa50c', '#ffb703', '#ffc21f']); // a warm colour that counts as a kind of its own, 4, because a letter tile has to be yellow
// every thing was dipped twice, one side in one colour and the other side in another. Which two, dealt out in turn
const PAIRS = [
  [0, 1],
  [0, 2],
  [3, 0],
  [0, 1],
  [2, 0],
  [3, 2],
  [1, 0],
  [0, 2],
  [0, 1],
  [2, 3],
  [0, 2],
  [1, 2],
  [0, 1],
  [2, 0],
  [0, 3],
  [1, 2],
];
// the full list, always in the same order: { type, fam: [front, back], dip: [front, back] }
export function stock() {
  const r = rng(20),
    out = [];
  let k = 0;
  for (const [type, n] of Object.entries(STOCK))
    for (let i = 0; i < n; i++) {
      const fam = PAIRS[(k++ * 5) % PAIRS.length];
      const dip =
        type === 'door'
          ? [
              ['#ffb703', '#f7f3e9'],
              ['#f7f3e9', '#ffc21f'],
            ][i & 1]
          : fam.map((f) => DIPS[f][(r() * DIPS[f].length) | 0]);
      out.push({ type, fam: fam.map((f, i) => (AMBER.has(dip[i]) ? 4 : type === 'door' ? 3 : f)), dip });
    }
  return out;
}
export const build = (type, detail = 0.85) => {
  const g = finely(detail, () => join(THINGS[type]()));
  g.computeBoundingBox();
  const c = g.boundingBox.getCenter(V());
  g.translate(-c.x, -c.y, -c.z);
  g.computeBoundingSphere();
  g.computeBoundingBox();
  return g;
};

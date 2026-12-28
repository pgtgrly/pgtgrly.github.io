/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What goes in: how many of each, how big, how heavy. A phone gets fewer.
import { rng } from '../tools.js';
import { NAME } from './letters.js';
import { TINT } from './stones.js';
import { cast, tiles } from '../speller.js';

const r = rng(11),
  tints = Object.values(TINT);
export const jewel = (i) => tints[[0, 1, 2, 3, 6, 1, 4, 0, 5, 9, 2, 3, 6, 7, 1, 8, 0][i % 17]];
const one = [[0, 0, 0.92]],
  WHITE = [1, 0.9, 0.7];

const CUTS = {
  long: [
    [0, 0, 0.72],
    [-0.35, 0, 0.62],
    [0.35, 0, 0.62],
  ],
  leaf: [
    [-0.45, 0, 0.36],
    [0, 0, 0.4],
    [0.45, 0, 0.36],
  ],
  round: [[0, 0, 0.86]],
};
const gem = (i) => {
  const cut = [0, 1, 4, 2, 0, 3, 5, 6, 1, 0, 4][i % 11];
  return {
    kind: 'gem',
    set: 'gem',
    gem: cut,
    col: jewel(i),
    base: (cut === 6 ? 40 : 24 + 21 * r() ** 1.4) * (i % 9 === 0 ? 1.25 : 1),
    cs: cut === 1 ? CUTS.long : cut === 6 ? CUTS.leaf : CUTS.round,
    sink: 16 + r() * 16,
    layer: i % 3 ? 1 : 0,
  };
};
const bead = (i) => ({
  kind: 'bead',
  set: 'bead',
  bead: [0, 1, 0, 2, 0, 1][i % 6],
  col: jewel(i * 3 + 1),
  col2: [
    [1, 0.93, 0.8],
    [1, 0.62, 0.08],
    [0.02, 0.1, 0.5],
    [1, 0.2, 0.1],
  ][i % 4],
  base: 10 + r() * 10,
  cs: [[0, 0, 0.97]],
  sink: 14 + r() * 14,
  layer: i % 2,
});
const baked = (set, pic, base, more) => ({ kind: 'baked', set, pic, base, cs: one, layer: 1, ...more });
const odds = {
  cog: (i) =>
    baked('cog', 'cog' + (1 + (i % 3)), [48, 30, 24, 36, 40, 20, 28, 33][i], {
      sink: 26,
      layer: i % 2,
      heavy: 1.6,
    }),
  wire: (i) =>
    baked('wire', 'wire' + (1 + (i % 2)), 32 + r() * 12, { cs: [[0, 0, 0.75]], sink: 9, layer: i % 2 }),
  feather: (i) =>
    baked('feather', 'feather', 74 - i * 9, {
      cs: [
        [-0.5, 0, 0.22],
        [0, 0.03, 0.2],
        [0.45, 0, 0.1],
      ],
      sink: 2,
      layer: 0,
    }),
  foil: (i) =>
    baked('foil', i % 4 === 3 ? 'moon' : 'foil', 11 + r() * 9, {
      cs: [[0, 0, 0.7]],
      sink: 4 + r() * 6,
      layer: i % 2,
    }),
  bomb: (i) =>
    baked('bomb', 'bomb', 34 - i * 6, {
      cs: [
        [-0.1, 0.2, 0.74],
        [0.35, -0.35, 0.3],
      ],
      sink: 30,
      heavy: 1.5,
    }),
};
const letter = (l, slot) =>
  baked('name', 'L' + l, 40, {
    slot,
    col: WHITE,
    cs: [
      [0, -0.52, 0.4],
      [0, 0.52, 0.4],
      [0, 0, 0.4],
      [-0.34, 0.5, 0.3],
      [0.34, 0.5, 0.3],
      [-0.3, -0.5, 0.3],
      [0.3, -0.5, 0.3],
    ],
    reach: 1.1,
    sink: 20,
  });
const tile = ({ letter: l, late, i }) =>
  baked('tile', (late ? 't' : 'T') + l, 27, { slot: i, late, cs: [[0, 0, 0.9]], flat: 0.9, sink: 18 });
const charm = (who) => ({
  kind: 'charm',
  set: 'charm',
  who,
  base: 58,
  cs: who === 'robot' ? [[0, 0, 0.8]] : [[0, 0, 0.7]],
  sink: 0,
  layer: 1,
});

// share: how full. word: the letters of an inner page, or nothing
export function fill(cap, share, word) {
  const some = (n, make) => {
    for (let i = 0; i < Math.round(n * share); i++) cap.add(make(i));
  };
  some(62, gem);
  some(30, bead);
  some(8, odds.cog);
  some(4, odds.wire);
  some(3, odds.feather);
  some(12, odds.foil);
  if (word !== undefined) {
    [...word].forEach((l, i) => cap.add(letter(l, i)));
    return;
  }
  [...NAME.first, ...NAME.last].forEach((l, i) => cap.add(letter(l, i)));
  tiles.forEach((t) => cap.add(tile(t)));
  some(2, odds.bomb);
  cap.add(baked('bomb', 'mark', 46, { sink: 24, heavy: 1.8 }));
  cap.add(charm('robot'));
  cap.add(charm('dog'));
}

// what the tray calls them
export const KINDS = [
  ['gem', 'Jewels'],
  ['bead', 'Beads'],
  ['name', 'The name'],
  ['cog', 'Cogs'],
  ['wire', 'Wire'],
  ['feather', 'Feathers'],
  ['foil', 'Foil stars'],
  ['tile', 'Letter tiles'],
  ['bomb', 'Bombs'],
  ['charm', `${cast.robot} and ${cast.dog}`],
];

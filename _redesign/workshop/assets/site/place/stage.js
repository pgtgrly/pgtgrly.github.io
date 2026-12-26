/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The open-air stage where the talks are given.
import { P } from '../art/paints.js';
import { lantern } from '../art/parts.js';
import { clump, hang } from '../art/plants.js';
import { hash } from '../art/sheet.js';
import { STUFF } from '../art/stuff.js';
import { bush, tree } from './ground.js';

export const CLOTH = { x: 28, y: -74, w: 74, h: 46 }; // the white sheet the pictures fall on, from the stage's left foot
const [WIDE, HIGH] = [130, 92];

// it is drawn again over whoever stands behind it
export function lectern(sheet, x, y) {
  sheet.box(x + 16, y - 20, 3, 11, P.wood, 3);
  sheet.box(x + 10, y - 22, 14, 2, P.wood, 6, 0, -0.8);
  sheet.box(x + 11, y - 20, 12, 5, P.wood, 4.2);
}

export function stage(sheet, lamps, x, y) {
  // the back wall, in the dark
  for (let j = -HIGH + 8; j < -8; j++)
    for (let i = 6; i < WIDE - 6; i++) {
      const [paint, light] = STUFF.timber(i, j + 200, 13);
      sheet.put(x + i, y + j, paint, light - 2.3);
    }
  // the cloth
  const lamp = lamps.add('cloth', [[x + CLOTH.x + CLOTH.w / 2, y + CLOTH.y + 26, 86, 1.9, 1]], true);
  sheet.box(x + CLOTH.x - 3, y + CLOTH.y - 3, CLOTH.w + 6, 2, P.wood, 5.4);
  for (let j = 0; j < CLOTH.h; j++)
    for (let i = 0; i < CLOTH.w; i++)
      lamps.put(
        lamp,
        x + CLOTH.x + i,
        y + CLOTH.y + j,
        [P.cream, 1.6],
        [P.glow, 4.4 - Math.hypot(i - 37, j - 23) * 0.02],
      );
  // curtains, gathered at the sides
  for (const side of [0, 1])
    for (let j = -HIGH + 8; j < -8; j++) {
      const t = (j + HIGH - 8) / (HIGH - 16);
      const w = Math.round(
        20 - 9 * Math.sin(Math.min(1, t * 1.25) * Math.PI) ** 2 + (t > 0.7 ? (t - 0.7) * 12 : 0),
      );
      for (let i = 0; i < w; i++) {
        const u = side ? WIDE - 7 - i : 6 + i;
        const fold = Math.sin((i / w) * 15 + 0.6);
        sheet.put(x + u, y + j, P.rose, 2.7 + fold * 1.3 - t * 0.5, fold * 0.6, 0);
      }
      if (Math.abs(t - 0.42) < 0.03)
        for (let i = 0; i < w; i++) sheet.put(x + (side ? WIDE - 7 - i : 6 + i), y + j, P.lamp, 4.6);
    }
  // posts and a striped awning with a scalloped edge
  for (const i of [2, WIDE - 6]) {
    sheet.box(x + i, y - HIGH, 4, HIGH, P.wood, 4.6);
    sheet.box(x + i + 3, y - HIGH, 1, HIGH, P.wood, 2.6);
  }
  for (let j = 0; j < 19; j++)
    for (let i = -8 + (18 - j) * 0.6; i < WIDE + 8 - (18 - j) * 0.6; i++) {
      const n = Math.floor((i + 8) / 10);
      const u = (((i + 8) % 10) + 10) % 10;
      if (j > 13 && Math.abs(u - 4.5) > 5 - (j - 13) * 0.95) continue;
      sheet.put(
        x + i,
        y - HIGH - 10 + j,
        n % 2 ? P.cream : P.tile,
        (n % 2 ? 4.8 : 4) + (j < 2 ? 1 : 0) - (j > 12 ? 1 : 0) - Math.abs(u - 4.5) * 0.12,
        0,
        j < 13 ? -0.7 : 0.2,
      );
    }
  // the boards
  for (let j = 0; j < 9; j++)
    for (let i = -4; i < WIDE + 4; i++)
      sheet.put(
        x + i,
        y - 8 + j,
        P.wood,
        j < 2 ? 6 - j * 0.6 : 3 - (Math.floor((i + 4) / 11) % 2) * 0.6 - ((i + 4) % 11 === 0 ? 1.4 : 0),
        0,
        j < 2 ? -0.9 : 0,
      );
  // little footlights
  const feet = lamps.add(
    'feet',
    [0.15, 0.5, 0.85].map((t) => [x + WIDE * t, y - 6, 40, 1.5, 0]),
    true,
  );
  for (let i = 8; i < WIDE - 6; i += 13) {
    sheet.box(x + i, y - 10, 5, 2, P.metal, 3.6);
    lamps.box(feet, x + i + 1, y - 10, 3, 1, [P.ink, 2], [P.lamp, 7]);
  }
  lectern(sheet, x, y);
  const strings = [lantern(sheet, lamps, x - 16, y - 58), lantern(sheet, lamps, x + WIDE + 16, y - 58)];
  for (const [a, b, u, v] of [
    [-16, -61, 2, -HIGH - 2],
    [WIDE + 16, -61, WIDE - 4, -HIGH - 2],
  ])
    sheet.line(x + a, y + b, x + u, y + v, P.wood, 4);
  clump(sheet, x + 4, y - HIGH - 8, 9, 3);
  clump(sheet, x + WIDE - 2, y - HIGH - 6, 11, 4);
  hang(sheet, x + WIDE, y - HIGH, 46, 5);
  hang(sheet, x + 1, y - HIGH - 4, 24, 6);
  return { lamp, feet, strings };
}

export function wings(sheet, x, y) {
  tree(sheet, x - 40, y + 1, 86, 31, { lean: 0.1 });
  bush(sheet, x + WIDE + 26, y + 4, 11, 32, P.rose);
}

// who came. Small, round and wide awake: rows of pixels, two looks each (watching, blinking)
const LOOK = {
  o: [P.tile, 4],
  O: [P.tile, 2.6],
  c: [P.cream, 5.6],
  C: [P.cream, 4],
  k: [P.ink, 1],
  w: [P.glow, 6],
  g: [P.lamp, 5],
  G: [P.lamp, 3.4],
  d: [P.dusk, 5],
  D: [P.dusk, 3.2],
  t: [P.teal, 4.6],
  T: [P.teal, 3],
  r: [P.rose, 5],
  R: [P.rose, 3.2],
  m: [P.metal, 5.4],
  M: [P.metal, 3.4],
  l: [P.lamp, 6.5],
};
const CROWD = [
  ['d.....d', 'ddddddd', 'dwwdwwd', 'dwkdkwd', 'ddcocdd', 'dccccCD', 'dccccCD', '.dcccD.', '..o.o..'], // owl
  ['.gg..gg.', 'gwkggkwg', 'gggggggG', 'gGGGGGgG', '.gccccG.', 'ggccccGG', 'gG....GG'], // frog
  [
    '...l....',
    '...M....',
    '.mmmmmm.',
    '.mkkkkM.',
    '.mkwkwM.',
    '.mkkkkM.',
    '.mmmmMM.',
    '..mccM..',
    '..MccM..',
    '.MM..MM.',
  ], // someone else's robot
  ['..rrrr..', '.rcrrrr.', 'rrrrcrrR', 'RcrrrrRR', '..cccc..', '..kcck..', '..cccc..', '..cccC..'], // mushroom
  [
    't......t',
    'tt....tt',
    'tttttttt',
    'twkttkwt',
    'ttttkttT',
    '.tccccT.',
    'ttccccTT',
    'tTccccTT',
    '.TT..TT.',
  ], // fox-like
  ['.....rr.', '....rrRr', 'k.k.rRrr', '.c.crrRr', 'cccccrrR', '.ccccccc'], // snail
];
export const crowd = CROWD.map((rows) => ({ rows, key: LOOK, w: rows[0].length, h: rows.length }));

// pictures for the cloth: made of a talk's own number, so there is always one for every talk
export function slide(n, i, j) {
  const [u, v] = [i / CLOTH.w, j / CLOTH.h];
  const kind = n % 4;
  if (kind === 0) {
    const [a, b] = [Math.floor(u * 6), Math.floor(v * 4)];
    const wall = u * 6 - a < 0.16 || v * 4 - b < 0.18;
    return a > 0 && a < 5 && b > 0 && b < 3 ? (wall ? 1 : hash(a, b, n) > 0.55 ? 5 : 2.4) : 7;
  }
  if (kind === 1) {
    const row = Math.floor(v * 9);
    const long = 0.2 + hash(row, n, 3) * 0.6;
    return row > 0 && row < 8 && v * 9 - row > 0.4 && u > 0.12 + (row % 3) * 0.06 && u < 0.12 + long
      ? row % 3
        ? 3
        : 1.4
      : 7;
  }
  if (kind === 2) {
    const line = 0.72 - 0.5 * u + Math.sin(u * 9 + n) * 0.1;
    if (u < 0.1 || v > 0.86) return u > 0.08 && v < 0.88 ? 1 : 7;
    return Math.abs(v - line) < 0.035 ? 1 : v > line ? 5 : 7;
  }
  const d = Math.hypot((u - 0.5) * 1.6, v - 0.5);
  return Math.abs(d - 0.32) < 0.03 || Math.abs(d - 0.17) < 0.025 ? 1.4 : d < 0.08 ? 2.4 : 7;
}

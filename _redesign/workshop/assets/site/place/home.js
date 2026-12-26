/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's place: the computer on its shop, grown over with ivy, a pillar with a bright ball, water, steps and flowers.
import { creeper, foliage, spires, thicket, vine } from '../art/leaves.js';
import { P } from '../art/paints.js';
import { lantern, pot } from '../art/parts.js';
import { hash } from '../art/sheet.js';
import { boulder } from '../art/stone.js';
import { shell, SLOPE } from './shell.js';
import { HIGH, shop } from './shop.js';

const CASE = 124; // how high over the floor the case begins

// the ivy, from the shop's floor: lumps [x, y, r, flat] and the strands that hang from them
const IVY = [
  [
    [88, -146, 9],
    [96, -154, 10],
    [106, -150, 10],
    [92, -136, 8],
    [90, -124, 6],
    [112, -138, 7],
  ],
  [
    [98, -66, 9, 0.7],
    [112, -68, 10, 0.75],
    [126, -72, 9, 0.8],
    [90, -62, 6, 0.7],
  ],
  [
    [-6, -58, 10, 0.75],
    [-16, -52, 8, 0.8],
    [-24, -44, 6],
    [4, -62, 7, 0.7],
  ],
  [[8, -122, 6]],
  [
    [30, -130, 6, 0.6],
    [42, -132, 7, 0.6],
    [20, -126, 5, 0.6],
  ],
  [
    [124, -112, 6],
    [128, -102, 6],
    [130, -90, 7],
  ],
];
const STRANDS = [
  [88, -134, 66, 3.4],
  [93, -128, 52, 3],
  [83, -120, 30, 2.6],
  [6, -116, 34, 2.8],
  [10, -110, 18, 2],
  [-20, -42, 24, 2.6],
  [-10, -50, 30, 2.8],
  [-27, -40, 14, 2],
  [0, -56, 16, 2],
  [120, -64, 46, 3.2],
  [127, -66, 58, 3],
  [106, -62, 14, 2.4],
  [130, -86, 30, 2.6],
];

// everything, with the left end of its floor at x and its floor at y
export function home(sheet, lamps, x, y) {
  const hull = [x + 6, y - CASE];
  const under = (i) =>
    hull[1] +
    67 +
    Math.round(Math.min(80, Math.max(0, i - 6)) * SLOPE) +
    (i > 86 ? Math.round((i - 86) * 0.1) : 0);
  const light = shop(sheet, lamps, x, y - HIGH, under);
  const { lamp: screen } = shell(sheet, lamps, ...hull);
  IVY.forEach((spots, k) =>
    foliage(
      sheet,
      spots.map(([u, v, r, flat]) => [x + u, y + v, r, flat]),
      60 + k * 7,
    ),
  );
  for (const [u, v, long, wide] of STRANDS) vine(sheet, x + u, y + v, long, 90 + u, { wide });
  for (const [u, v] of [
    [98, -150],
    [94, -128],
    [-10, -52],
    [112, -66],
  ])
    sheet.stamp(x + u, y + v, ['cd', 'dr'], { c: [P.dusk, 6], d: [P.dusk, 5], r: [P.rose, 4] });
  const lights = [lantern(sheet, lamps, x - 7, y - 36)];
  sheet.line(x - 7, y - 44, x - 7, y - 39, P.wood, 3);
  pot(sheet, x - 5, y + 1, 4);
  return { shop: light, screen, lamps: lights };
}

// a stone pillar with a bright ball over it: the switch for the whole place
export function pillar(sheet, x, y) {
  boulder(sheet, x - 14, y + 4, 28, 9, 4);
  for (let j = 0; j < 30; j++)
    for (let i = -6; i <= 6; i++) {
      let light = i < -3 ? 5 : i < 1 ? 3 : i < 5 ? 2 : 1;
      if (j % 13 === 12) light -= 1;
      if (i < -4 && hash(1, j >> 2, 2) > 0.6) light = 6;
      if (hash(i >> 1, j >> 1, 2) > 0.94) light -= 1;
      sheet.put(x + i, y - 2 - j, P.metal, light, i / 6, 0);
    }
  sheet.box(x - 2, y - 26, 1, 9, P.glow, 5);
  sheet.box(x - 2, y - 14, 1, 4, P.lamp, 5);
  sheet.box(x - 6, y - 7, 11, 1, P.tile, 4);
  sheet.box(x - 6, y - 5, 11, 1, P.tile, 2);
  sheet.box(x - 7, y - 33, 15, 1, P.metal, 1);
  for (let j = 0; j < 3; j++) sheet.box(x - 8 - j, y - 34 - j, 17 + j * 2, 1, P.tile, 3 + j, 0, -0.5);
  for (const side of [-1, 1])
    sheet.box(x + side * 10 - (side > 0 ? 1 : 1), y - 40, 3, 4, P.tile, side < 0 ? 6 : 4);
}
export const ORB = 48; // how high over the pillar's foot the ball floats

// what stands round it, further back
export function around(sheet, x, y) {
  thicket(
    sheet,
    [
      [x + 150, y - 6, 20, 0.8],
      [x + 172, y - 22, 26, 0.9],
      [x + 196, y - 30, 30, 1],
      [x + 206, y - 4, 30, 0.8],
    ],
    12,
    { bloom: P.tile },
  );
  spires(sheet, x + 146, y - 8, 5, P.tile, 4, 26);
  spires(sheet, x + 178, y - 40, 6, P.lamp, 5, 24);
  creeper(sheet, x + 158, y - 6, 12, 3);
}

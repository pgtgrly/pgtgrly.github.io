/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lighthouse that looks for things, and the hundreds of little islands it looks through.
import { P } from '../art/paints.js';
import { lantern, pane } from '../art/parts.js';
import { clump, hang, mushroom } from '../art/plants.js';
import { Sheet, clamp, dice, hash } from '../art/sheet.js';
import { STUFF } from '../art/stuff.js';
import { boulder } from '../art/stone.js';
import { bush } from './ground.js';

export const HEAD = 104; // how high over the ground its lamp is

export function tower(sheet, lamps, x, y) {
  const half = (j) => 11 + (j / 92) * 8; // narrower towards the top
  for (let j = 0; j < 92; j++) {
    const w = half(j);
    for (let i = -Math.round(w); i <= w; i++) {
      const u = i / w;
      const band = Math.floor((j + u * u * 3) / 18) % 2;
      const [, rough] = STUFF.stone(Math.round(Math.asin(clamp(u, -1, 1)) * w), j, 7);
      sheet.put(
        x + i,
        y - 92 + j,
        band ? P.tile : P.cream,
        rough + (band ? 0.2 : 1.1) - u * 1.7 - (u > 0.7 ? 0.8 : 0),
        u * 0.9,
        0,
      );
    }
  }
  // the gallery and the lamp room
  for (let i = -17; i <= 17; i++) {
    sheet.box(x + i, y - 95, 1, 3, P.wood, 4.6 - i * 0.07);
    sheet.put(x + i, y - 96, P.wood, 6.2, 0, -0.9);
    sheet.put(x + i, y - 92, P.wood, 1.4);
    if (i % 4 === 0) sheet.box(x + i, y - 102, 1, 6, P.metal, 4.4);
  }
  sheet.box(x - 17, y - 103, 35, 1, P.metal, 5.4, 0, -0.8);
  const lamp = lamps.add('beam', [[x, y - HEAD, 120, 2.6, 0]], true);
  for (let j = 0; j < 17; j++)
    for (let i = -9; i <= 9; i++) {
      const frame = i % 6 === 3 || i === -9 || i === 9 || j === 0;
      if (frame) sheet.put(x + i, y - 112 + j, P.metal, 3.4 - i * 0.1);
      else lamps.put(lamp, x + i, y - 112 + j, [P.ink, 2.4], [P.lamp, 7.6 - Math.hypot(i, j - 8) * 0.3]);
    }
  for (let j = 0; j < 11; j++) {
    const w = 3 + j * 1.05;
    for (let i = -Math.round(w); i <= w; i++)
      sheet.put(
        x + i,
        y - 123 + j,
        P.teal,
        3.6 - (i / w) * 1.8 + (j === 10 ? -1.4 : 0) + ((i + 40) % 4 === 0 ? -0.8 : 0),
        i / w,
        -0.5,
      );
  }
  sheet.line(x, y - 124, x, y - 131, P.metal, 5);
  sheet.box(x - 1, y - 133, 2, 2, P.lamp, 6);
  const panes = [
    [-4, 74, 7, 9],
    [2, 52, 6, 8],
    [-6, 32, 6, 8],
  ].map(([i, j, w, h], k) =>
    pane(sheet, lamps, x + i, y - j - h, w, h, { seed: 40 + k, frame: 1, on: true }),
  );
  // the keeper's hut
  for (let j = 0; j < 26; j++)
    for (let i = 14; i < 50; i++) sheet.put(x + i, y - 26 + j, ...STUFF.timber(i, j, 3));
  for (let j = 0; j < 12; j++)
    for (let i = 10 + j * -0.4; i < 54 + j * 0.4; i++)
      sheet.put(
        x + i,
        y - 37 + j,
        P.teal,
        4.4 - (j % 4 === 3 ? 1.6 : 0) + (hash(Math.floor(i / 5), j >> 2, 3) - 0.5) * 1.2,
        0,
        -0.6,
      );
  sheet.box(x + 14, y - 25, 36, 2, P.wood, 1.4);
  panes.push(pane(sheet, lamps, x + 20, y - 19, 9, 8, { seed: 4, frame: 1, on: true }));
  sheet.box(x + 36, y - 17, 9, 17, P.wood, 1.6);
  for (let j = 0; j < 16; j++)
    for (let i = 0; i < 7; i++) sheet.put(x + 37 + i, y - 16 + j, P.tile, 3.6 - (i % 3 === 2 ? 1.2 : 0));
  sheet.put(x + 42, y - 8, P.lamp, 6);
  clump(sheet, x + 50, y - 36, 7, 5);
  hang(sheet, x + 51, y - 32, 18, 6);
  clump(sheet, x - 15, y - 6, 7, 8);
  hang(sheet, x - 13, y - 70, 34, 9);
  lantern(sheet, lamps, x + 60, y - 18, { post: 12 });
  boulder(sheet, x - 34, y + 5, 17, 9, 3);
  bush(sheet, x + 74, y + 5, 8, 4, P.rose);
  return { lamp, panes };
}

// ---- the little islands ----
// what stands on them, each a few pixels. The lighthouse asks for one kind at a time.
const THINGS = {
  mushroom: null,
  tent: [['...a...', '..aab..', '.aa.bb.', 'aa...bb'], { a: [P.tile, 5], b: [P.tile, 3] }],
  bone: [['ww...ww', 'wwwwwww', 'ww...ww'], { w: [P.cream, 6] }],
  cup: [['www..', 'wwwww', 'www.w', 'wwww.'], { w: [P.cream, 5.6] }],
  star: [['..l..', '.lll.', 'lllll', '.l.l.'], { l: [P.lamp, 5.5] }],
  house: [['..t..', '.ttt.', 'ttttt', '.wlw.', '.www.'], { t: [P.rose, 4], w: [P.cream, 4], l: [P.lamp, 6] }],
  tree: [['.lll.', 'lllLl', '.lLL.', '..w..', '..w..'], { l: [P.leaf, 5], L: [P.leaf, 3.4], w: [P.wood, 4] }],
  book: [['oo.oo', 'owowo', 'owowo', 'ooooo'], { o: [P.teal, 4], w: [P.cream, 6] }],
};
export const KINDS = Object.keys(THINGS);
export const TILE = 24;

// a crumb of land: grass on top, rock under it
export function crumb(sheet, x, y, w, deep, seed, by = 0) {
  for (let u = -w; u <= w; u++) {
    const h = Math.round(deep * (1 - Math.abs(u / w) ** 1.4) * (0.7 + hash(u, seed, 5) * 0.5)) + 1;
    for (let v = 0; v < h; v++)
      sheet.put(x + u, y + 2 + v, P.rock, 3.6 - (u / w) * 1.3 - (v / deep) * 1.6 + by, u / w, 0.2);
    const [a, b] = Math.abs(u) === w ? [1, 1] : [0, 2];
    for (let v = a; v <= b; v++)
      sheet.put(x + u, y + v, P.grass, 5.2 - v * 0.9 + (hash(u, v, seed) > 0.7 ? 0.8 : 0) + by, 0, -0.8);
  }
}

// every kind of island, small, smaller and smallest, on one sheet
export function islets() {
  const sheet = new Sheet(TILE * KINDS.length, TILE * 3);
  KINDS.forEach((kind, i) => {
    for (let size = 0; size < 3; size++) {
      sheet.from(i * TILE, size * TILE);
      crumb(sheet, 12, 11, [9, 6, 4][size], [10, 7, 4][size], i * 3 + size);
      if (size === 2) {
        const [, key] = THINGS[kind] || [0, { a: [P.rose, 4.6] }];
        const [paint, light] = Object.values(key)[0];
        sheet.box(11, 9, 3, 2, paint, light);
        continue;
      }
      if (kind === 'mushroom') mushroom(sheet, 12, 11);
      else {
        const [rows, key] = THINGS[kind];
        sheet.stamp(12 - (rows[0].length >> 1), 11 - rows.length, rows, key);
      }
    }
  });
  sheet.from(0, 0);
  return sheet;
}

// where they float: nearer ones are bigger and lower
export function scatter(n, seed, w, h) {
  const roll = dice(seed);
  const list = [];
  for (let tries = 0; list.length < n && tries < n * 30; tries++) {
    const t = roll();
    const size = t > 0.72 ? 0 : t > 0.36 ? 1 : 2;
    const [x, y] = [
      roll(w),
      h * (0.05 + 0.95 * (size === 0 ? 0.55 + roll(0.45) : size === 1 ? 0.25 + roll(0.6) : roll(0.62))),
    ];
    const room = [22, 15, 10][size];
    if (list.some((o) => Math.abs(o.x - x) < room && Math.abs(o.y - y) < room * 0.7)) continue;
    list.push({ x, y, size, kind: list.length % KINDS.length, swing: roll(6.28), lit: 0, up: 0 });
  }
  return list.sort((a, b) => b.size - a.size || a.y - b.y);
}

/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The talks: a square in a city, with a stage in it.
import {
  BLACK,
  BLUE,
  BROWN,
  BULB,
  DARK,
  GLASS,
  GREEN,
  GREY,
  H,
  KIND,
  LIME,
  ORANGE,
  PINK,
  R11,
  RED,
  TAN,
  WHITE,
  YELLOW,
  fill,
  slab,
} from '../pieces.js';
import { animal, treeAt } from '../animals.js';
import { board } from './board.js';

export default function stage(o) {
  const house = (x, w, h, d, c, roof, seed) => {
    fill(
      o,
      [x, x + w],
      [0, h],
      [-18, -18 + d],
      (X, y, z, l) => {
        const a = X - x;
        if (l === 0) return DARK;
        if (l === h - 1 && roof < 1) return WHITE;
        const i = Math.floor(a - 1) % 4,
          win = l % 5 > 1 && l % 5 < 4 && i > 0 && i < 3 && a > 1 && a < w - 1;
        return win && z > -18 + d - 1
          ? Math.sin(l * 7 + Math.floor(a / 4) * 13 + seed) > 0.1
            ? BULB
            : GLASS
          : l % 5 === 1 && z > -18 + d - 1
            ? WHITE
            : c;
      },
      { seed },
    );
    if (roof)
      for (let k = 0; k < Math.min(d, 8) / 2; k++)
        fill(o, [x, x + w], [0, 1], [-18 + k, -18 + d - k], () => roof, { base: (h + k) * H, seed: k });
  };
  house(-33, 13, 20, 9, YELLOW, 0, 1);
  house(-20, 9, 15, 8, BLUE, RED, 2);
  house(-11, 13, 27, 8, RED, 0, 3);
  house(2, 9, 31, 9, WHITE, 0, 4);
  house(11, 10, 22, 8, GREEN, BROWN, 5);
  house(21, 12, 25, 9, ORANGE, 0, 6);
  fill(o, [5, 8], [31, 36], [-15, -12], (x, y, z, l) =>
    l < 33 ? GREY : Math.abs(x - 6.5) < 1 && Math.abs(z + 13.5) < 1 ? RED : 0,
  );
  slab(o, -22, 0, -7, 44, 12, BROWN);
  fill(o, [-21, 21], [1, 2], [-7, 4], () => TAN, { seed: 9 });
  fill(
    o,
    [-20, 20],
    [2, 17],
    [-7, -6],
    (x, y, z, l) => (l === 16 || l === 2 || Math.abs(x) > 18.9 ? BLACK : 0),
    { seed: 10 },
  );
  board(o, -18, 3 * H + 0.1, -5.8);
  for (const s of [-1, 1])
    fill(
      o,
      s < 0 ? [-22, -18] : [18, 22],
      [2, 18],
      [-6, -3],
      (x, y, z) => ((Math.floor(x) & 1 ? z < -4 : z < -3) ? RED : 0),
      { seed: 11, big: 2 },
    );
  fill(o, [-23, 23], [17, 19], [-7, -3], (x, y, z, l) => (l === 18 ? YELLOW : RED), { seed: 12 });
  for (let i = 0; i < 20; i++) o.put(R11, BULB, -20 + i * 2.05, 2 * H, 3, 0, 0, KIND.bulb);
  fill(o, [10, 14], [2, 5], [-1, 1], (x, y, z, l) => (l === 4 ? DARK : BROWN));
  animal(o, 'mouse', GREY, 12, 2 * H + 0.1, -2.6, -0.1, { hop: 0.8, beat: 5 });
  const K = ['rabbit', 'mouse', 'frog', 'pig', 'owl', 'duck'],
    C = [WHITE, BLACK, LIME, TAN, BLUE, YELLOW, PINK, GREY, ORANGE];
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 9 - r; i++) {
      const k = (i * 5 + r * 2) % 6;
      animal(
        o,
        K[k],
        k === 5 ? YELLOW : k === 4 ? BROWN : k === 2 ? LIME : C[(i + r * 4) % 9],
        (i - (8 - r) / 2) * 5.6 + (r % 2 ? 1 : 0),
        0,
        8.5 + r * 5,
        Math.PI + (i - 4) * 0.06,
        { hop: 0.7, beat: 3.1, ph: i * 0.7 + r * 2, turn: 0.18 },
      );
    }
  for (const s of [-1, 1]) {
    const x = s * 28;
    fill(o, [x - 1, x + 1], [0, 1], [5, 7], () => DARK);
    fill(o, [x, x + 1], [1, 10], [6, 7], () => DARK, { big: 1 });
    fill(o, [x - 1, x + 2], [10, 11], [5, 8], () => BLACK);
    o.put(R11, BULB, x, 9 * H - 0.2, 5, 0, 0, KIND.bulb);
    o.put(R11, BULB, x, 9 * H - 0.2, 7, 0, 0, KIND.bulb);
    treeAt(o, s * 28 - 1, -4, 0.8);
  }
  o.box = [-33, 33, 0, 38, -10, 8];
}

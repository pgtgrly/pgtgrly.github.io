/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The posts: a typewriter.
import {
  B11,
  B14,
  BLACK,
  BLUE,
  BROWN,
  DARK,
  GREEN,
  GREY,
  H,
  ICE,
  IVORY,
  ORANGE,
  PINK,
  R22,
  RED,
  TAN,
  WHITE,
  YELLOW,
  fill,
} from '../pieces.js';
import { animal } from '../animals.js';
import { board } from './board.js';

export default function writer(o) {
  fill(
    o,
    [-24, 24],
    [0, 12],
    [-12, 14],
    (x, y, z, l) => {
      const top = z > 0 ? 7.6 - z * 0.42 : 11.6 - Math.max(0, -z - 9) * 1.2;
      if (l > top) return 0;
      if (Math.abs(x) > 23.2 && (l === 0 || l > top - 1)) return 0;
      if (l === 0) return DARK;
      if (z > 0 && Math.abs(x) < 20 && l > top - 1.05) return BLACK;
      return l === 9 && z > -1 && Math.abs(x) < 9 ? IVORY : RED;
    },
    { seed: 3 },
  );
  fill(
    o,
    [-27, 27],
    [0, 5],
    [-10, -4],
    (x, y, z) => {
      const d = Math.hypot(y - 3, z + 7);
      return d < 2.9 ? (Math.abs(x) > 25 ? BLACK : Math.abs(x) > 23.6 ? GREY : DARK) : 0;
    },
    { base: 12 * H - 1, seed: 4 },
  );
  fill(o, [-20, 20], [0, 1], [-12, -11], () => GREY, { base: 16 * H });
  board(o, -18, 19 * H, -10.2, { lean: 0.2, back: true });
  for (const x of [-20.5, 19.5])
    for (let k = 0; k < 7; k++) o.put(B11, GREY, x, (15 + k) * H, -10.2 - k * 0.24);
  o.keys = [];
  [10, 9, 8].forEach((n, r) => {
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 3.7 + r * 0.5,
        z = 2.2 + r * 3.6,
        y = (7.6 - z * 0.42) * H + 0.5,
        id = o.keys.length,
        g = o.group([x, y, z], (t, s, k) => {
          k.y = -(s.key[id] || 0) * 0.9;
        });
      o.keys.push(g);
      o.put(B11, DARK, x - 0.5, y - 0.6, z - 0.5, 0, g);
      o.put(R22, IVORY, x - 1, y + 0.6, z - 1, 0, g);
    }
  });
  {
    const g = o.group([0, 0, 0], (t, s, k) => {
      k.y = -(s.key[27] || 0) * 0.8;
    });
    for (let i = 0; i < 5; i++) o.put(B14, IVORY, i * 4 - 10, 3.6, 12.6, 0, g);
    o.keys.push(g);
  }
  let y = 0;
  [
    [13, 9, BLUE],
    [12, 10, YELLOW],
    [14, 8, GREEN],
    [11, 9, ORANGE],
    [12, 8, WHITE],
  ].forEach(([w, d, c], i) => {
    fill(
      o,
      [-45, -45 + w],
      [0, 2],
      [-6, -6 + d],
      (x, Y, z, l) => (z > -7 + d || x > -46 + w ? (l ? c : c) : x < -44 || l === 1 || z < -5 ? c : WHITE),
      { base: y, seed: 20 + i },
    );
    y += 2 * H;
  });
  animal(o, 'owl', BROWN, -39, y, -2, 0.4);
  fill(
    o,
    [31, 41],
    [0, 8],
    [-5, 5],
    (x, Y, z, l) => {
      const d = Math.hypot(x - 36, z);
      return d < 5 && (d > 3.6 || l === 0)
        ? l === 5 || l === 2
          ? WHITE
          : ICE
        : d <= 3.6 && l === 6
          ? BROWN
          : 0;
    },
    { seed: 30 },
  );
  fill(o, [41, 44], [2, 7], [-1, 1], (x, Y, z, l) => (x > 43 || l === 2 || l === 6 ? ICE : 0), {
    seed: 31,
  });
  fill(o, [26, 46], [0, 1], [10, 12], (x) => (x > 44 ? PINK : x > 43 ? GREY : x < 28 ? TAN : YELLOW));
  animal(o, 'duck', YELLOW, 34, 0, 16, -0.5);
  animal(o, 'rabbit', WHITE, -33, 0, 10, 0.5);
  o.box = [-34, 38, 0, 43, -8, 12];
}

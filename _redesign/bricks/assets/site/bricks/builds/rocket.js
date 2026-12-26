/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The day job: a rocket workshop.
import {
  B22,
  BLACK,
  BLUE,
  BROWN,
  DARK,
  FLAME,
  GLASS,
  GREEN,
  GREY,
  H,
  KIND,
  ORANGE,
  PINK,
  PL,
  R11,
  R22,
  RED,
  RUBY,
  WHITE,
  YELLOW,
  fill,
  slab,
} from '../pieces.js';
import { animal } from '../animals.js';
import { board } from './board.js';

export default function rocket(o) {
  const RX = 19;
  fill(
    o,
    [-32, 6],
    [0, 6],
    [-13, -4],
    (x, y, z, l) =>
      l === 5 ? BLUE : z > -5 && l > 0 && l < 4 && (x + 32) % 8 > 1.5 && (x + 32) % 8 < 6.5 ? GLASS : WHITE,
    { seed: 2 },
  );
  fill(o, [-33, 7], [6, 7], [-14, -3], () => BLUE, { seed: 3 });
  for (const X of [-29, 0]) fill(o, [X, X + 2], [7, 22], [-10, -8], () => DARK);
  fill(o, [-33, 7], [8, 22], [-9, -8], (x, y, z, l) => (l === 8 || l === 21 || x < -32 || x > 6 ? RED : 0));
  board(o, -31, 9 * H - 0.4, -7.6);
  // the tower that holds it
  fill(
    o,
    [8, 12],
    [0, 34],
    [-6, -2],
    (x, y, z, l) =>
      ((x < 9 || x > 11) && (z < -5 || z > -3)) ||
      l % 5 === 0 ||
      (l % 5 === ((x - 8) | 0) + 1 && (z < -5 || z > -3))
        ? RED
        : 0,
    { seed: 4 },
  );
  for (const l of [11, 22, 31]) fill(o, [12, 15], [l, l + 1], [-5, -3], () => YELLOW);
  fill(o, [9, 11], [34, 36], [-5, -3], () => WHITE);
  o.put(R11, RUBY, 9.5, 36 * H, -4.5, 0, 0, KIND.bulb);
  slab(o, RX - 9, 0, -9, 18, 18, GREY);
  fill(o, [RX - 8, RX + 8], [1, 2], [-8, 8], (x, y, z) => {
    const d = Math.hypot(x - RX, z);
    return d < 8 && d > 4.6 ? DARK : 0;
  });
  const g = o.group([RX, 0, 0], (t, s, k) => {
    k.y = s.rise;
    k.x = s.shake * Math.sin(t * 71) * 0.12;
    k.z = s.shake * Math.cos(t * 63) * 0.1;
    k.rz = s.rise > 2 ? Math.sin(t * 1.3) * 0.03 : 0;
  });
  fill(
    o,
    [RX - 13, RX + 13],
    [2, 38],
    [-13, 13],
    (x, y, z, l) => {
      const X = x - RX,
        d = Math.hypot(X, z),
        n =
          l < 6
            ? 3.6 + (l - 2) * 0.75
            : l < 26
              ? 6.2
              : 6.2 * Math.sqrt(Math.max(0, 1 - ((l - 26) / 11.6) ** 2)),
        fin =
          (Math.abs(z) < 1 || Math.abs(X) < 1) &&
          d < 12.4 - Math.max(0, l - 5) * 0.95 &&
          l > 1 &&
          d > 5 &&
          l < 13;
      if (fin) return RED;
      if (d > n) return 0;
      if (l < 5) return DARK;
      if (l > 25) return RED;
      if (l === 24 || l === 25) return BLACK;
      if (l === 9) return BLUE;
      if (z > 3 && l > 15 && l < 22) {
        const e = Math.hypot(X, (l - 18.5) * H);
        if (e < 1.9) return GLASS;
        if (e < 3.4) return BLUE;
      }
      return l > 9 && l < 13 && (Math.floor(Math.atan2(z, X) * 2.6) + l) & 1 ? BLACK : WHITE;
    },
    { g, seed: 8 },
  );
  for (let i = 0; i < 46; i++) {
    const a = i * 2.4,
      r = 0.5 + 2.6 * Math.sqrt(i / 46);
    o.put(
      R11,
      i % 3 ? FLAME : RUBY,
      RX + r * Math.cos(a) - 0.5,
      H * 2 - PL * 2 - (i % 4) * 0.55,
      r * Math.sin(a) - 0.5,
      0,
      g,
      KIND.bulb,
    );
  }
  // a glass to look at it closely
  const m = o.group([0, 0, 14], (t, s, k) => {
    k.x = Math.sin(t * 0.5) * 3.4;
    k.y = 1 + Math.sin(t * 0.9) * 0.5 + s.rise * 0.12;
    k.rz = Math.sin(t * 0.5 + 1) * 0.12;
  });
  fill(
    o,
    [-8, 8],
    [0, 17],
    [13, 15],
    (x, y) => {
      const d = Math.hypot(x, y - 13);
      return d < 6.4 && d > 4.3
        ? BLUE
        : d <= 4.3
          ? d > 3.5
            ? GLASS
            : 0
          : Math.abs(x) < 1 && y < 7
            ? y < 1.3
              ? YELLOW
              : BLACK
            : 0;
    },
    { g: m, seed: 6 },
  );
  for (const [x, z, c] of [
    [-28, 4, ORANGE],
    [-25, 5, ORANGE],
    [-27, 8, YELLOW],
  ])
    fill(o, [x, x + 2], [0, 2], [z, z + 2], () => c);
  fill(o, [-20, -10], [1, 3], [6, 12], (x, y, z, l) =>
    l === 1 || x < -19 || x > -11 || z < 7 || z > 11 ? GREEN : 0,
  );
  for (const x of [-19, -12])
    for (const z of [5, 12])
      for (const k of [0, 1]) o.put(R22, BLACK, x - 0.5, 0.1 + k * 0.4, z - (z > 8 ? 1 : 0));
  for (const [x, c] of [
    [-18, RED],
    [-16, YELLOW],
    [-14, BLUE],
  ])
    o.put(B22, c, x, 2 * H, 8);
  animal(o, 'pig', PINK, -5, 0, 9, 0.5);
  animal(o, 'owl', BROWN, -23, 7 * H, -5, 0.2);
  animal(o, 'duck', YELLOW, 29, 0, 11, -0.6);
  animal(o, 'rabbit', WHITE, -29, 0, 13, 0.5);
  o.box = [-33, 33, 0, 46, -8, 10];
}

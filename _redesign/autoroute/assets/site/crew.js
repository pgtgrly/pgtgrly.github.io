/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, made the way everything else on this board is made: lacquered pieces laid flat, one on another, with a lit
// screen for a face and gold tabs to be soldered by. In millimetres, seen from above: x to the right, z towards you, y up off the board.
import { at, ball, box, join, paint } from './kit/geo.js';
import { TAU } from './kit/shape.js';
import { flat } from './parts.js';

const SHELL = '#ff8f33',
  DEEP = '#c9541a',
  CREAM = '#ffdca0',
  WHITE = '#f4f1e2',
  TEAL = '#2b8f97',
  COLLAR = '#ff6a24',
  GLASS = '#0a1220',
  LIT = '#d9ffe6',
  STEEL = '#59656b';
// how square the oval is: 2 is round, 4 is nearly a box
const oval = (a, b, p = 2, n = 44) =>
  Array.from({ length: n }, (_, i) => {
    const t = (i / n) * TAU,
      c = Math.cos(t),
      s = Math.sin(t);
    return [a * Math.sign(c) * Math.abs(c) ** (2 / p), b * Math.sign(s) * Math.abs(s) ** (2 / p)];
  });
const piece = (pts, x, z, y, d, c, { r = 0.18, glow = 0, turn = 0 } = {}) =>
  paint(at(flat(pts, d, Math.min(0.35, d * 0.3)), x, y, z, 0, turn, 0), c, r, 0, glow);
const both = (x, f) => [f(-x, -1), f(x, 1)];
const tab = (x, z) => paint(at(box(1.5, 0.5, 2.4, 0.15), x, 0.25, z), '#ffc75e', 0.24, 1);
const eyes = (x, z, y, a, b) => both(x, (X) => piece(oval(a, b, 4, 28), X, z, y, 0.3, LIT, { glow: 1.6 }));
const bulb = (x, z, r, c, glow) => [
  piece(oval(0.32, 1.6, 4, 16), x, z + r + 1, 0.9, 0.7, STEEL),
  paint(at(ball(r, 20, 12), x, 1.4, z), c, 0.15, 0, glow),
];

export const fetch = () =>
  join([
    ...both(3.4, (x) => tab(x, 14.4)),
    piece(oval(1.5, 4.6), 9.4, 3.6, 0.3, 1.2, TEAL, { turn: -0.55 }),
    piece(oval(8, 5.8, 2.6), 0, 8.2, 0.2, 1.5, TEAL),
    piece(oval(5.7, 8.6), 0, 4.4, 0.4, 2, WHITE),
    ...both(3.3, (x) => piece(oval(1.9, 4, 3), x, 9, 1.4, 1.5, WHITE)),
    ...both(3.4, (x) => piece(oval(2.7, 1.9, 2.6), x, 12.6, 1.4, 2, TEAL)),
    piece(oval(5.4, 1.3, 3), 0, -0.9, 1.8, 1.2, COLLAR),
    piece(oval(1.5, 1.5, 2, 28), 0, 1.4, 2.4, 0.8, '#ffc75e', { r: 0.25 }),
    ...both(9.7, (x, s) => piece(oval(2.3, 5.2, 2.5), x, -5.4, 0.8, 1.6, TEAL, { turn: s * 0.18 })),
    ...bulb(2.2, -16.4, 1, COLLAR, 0.2),
    piece(oval(8.8, 6.6, 3.8, 60), 0, -7, 1.6, 2.4, WHITE),
    piece(oval(7.1, 4.2, 4, 60), 0, -8, 3.8, 0.6, GLASS, { r: 0.08 }),
    ...eyes(2.8, -8.4, 4.4, 0.95, 1.75),
    piece(oval(3.5, 2.6), 0, -3.4, 3.8, 1.5, WHITE),
    piece(oval(1.5, 1.05), 0, -4.4, 5.2, 0.7, GLASS),
  ]);

export const botch = () =>
  join([
    ...both(3.4, (x) => tab(x, 15.6)),
    ...both(3.2, (x) => piece(oval(1.4, 3, 3), x, 10.4, 0.5, 1.4, STEEL)),
    ...both(3.6, (x) => piece(oval(3, 2, 3), x, 13.6, 0.4, 2, SHELL)),
    piece(oval(1.6, 4.8, 2.6), 8.3, 5.4, 0.6, 1.5, DEEP, { turn: -0.3 }),
    piece(oval(1.6, 4.8, 2.6), -8.9, 0.6, 0.6, 1.5, DEEP, { turn: 2.6 }), // he is waving
    piece(oval(6.4, 6, 3.2), 0, 4.6, 0.5, 2.2, SHELL),
    piece(oval(3.8, 3.6), 0, 4.9, 2.6, 0.6, CREAM),
    piece(oval(0.8, 0.8, 2, 20), 0, 4.2, 3.2, 0.4, LIT, { glow: 1.2 }),
    ...both(10.4, (x) => piece(oval(1.5, 3.1, 4), x, -8.4, 0.8, 1.6, STEEL)),
    ...bulb(2.4, -18, 1.2, '#ffd166', 1.4),
    piece(oval(10, 7.1, 4.4, 60), 0, -8.3, 1.4, 2.6, SHELL),
    piece(oval(8.1, 5.2, 4.4, 60), 0, -8.3, 3.8, 0.6, GLASS, { r: 0.08 }),
    ...eyes(3.1, -8.9, 4.4, 1.1, 2),
    piece(oval(1.9, 0.42, 2.4, 24), 0, -5.2, 4.4, 0.3, LIT, { glow: 1.3 }),
  ]);

/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a drawing may wear.
import { TAU } from '../kit/shape.js';

// things to wear: [what it is called, how to draw it on a head at x, y (the top) of size s]
export const WEAR = [
  [
    'in a top hat',
    (p, x, y, s) => {
      p.l(
        [
          [x - s * 0.55, y],
          [x - s * 0.5, y - s * 1.1],
          [x + s * 0.5, y - s * 1.1],
          [x + s * 0.55, y],
        ],
        { c: 1, f: 2 },
      );
      p.l(
        [
          [x - s, y],
          [x + s, y],
        ],
        { w: 1.4 },
      );
    },
  ],
  [
    'in a party hat',
    (p, x, y, s) => {
      p.l(
        [
          [x - s * 0.6, y],
          [x, y - s * 1.6],
          [x + s * 0.6, y],
        ],
        { c: 1, f: 1 },
      );
      p.l([
        [x - s * 0.4, y - s * 0.5],
        [x + s * 0.22, y - s],
      ]);
      p.d(x, y - s * 1.65, s * 0.2);
    },
  ],
  [
    'in a crown',
    (p, x, y, s) => {
      p.l(
        [
          [x - s * 0.8, y],
          [x - s * 0.9, y - s],
          [x - s * 0.4, y - s * 0.5],
          [x, y - s * 1.15],
          [x + s * 0.4, y - s * 0.5],
          [x + s * 0.9, y - s],
          [x + s * 0.8, y],
        ],
        { c: 1, f: 1 },
      );
    },
  ],
  [
    'with a bow',
    (p, x, y, s) => {
      p.l(
        [
          [x, y - s * 0.2],
          [x - s * 0.8, y - s * 0.7],
          [x - s * 0.8, y + s * 0.2],
        ],
        { c: 1, f: 2 },
      );
      p.l(
        [
          [x, y - s * 0.2],
          [x + s * 0.8, y - s * 0.7],
          [x + s * 0.8, y + s * 0.2],
        ],
        { c: 1, f: 2 },
      );
    },
  ],
  [
    'in a woolly hat',
    (p, x, y, s) => {
      p.s(
        [
          [x - s * 0.9, y],
          [x - s * 0.8, y - s * 1],
          [x, y - s * 1.3],
          [x + s * 0.8, y - s],
          [x + s * 0.9, y],
        ],
        { f: 1 },
      );
      p.l(
        [
          [x - s, y],
          [x + s, y],
        ],
        { w: 1.8 },
      );
      p.e(x, y - s * 1.3, s * 0.28);
    },
  ],
  [
    'with a propeller',
    (p, x, y, s) => {
      p.s(
        [
          [x - s * 0.8, y],
          [x, y - s * 1],
          [x + s * 0.8, y],
        ],
        { f: 1 },
      );
      p.l([
        [x, y - s * 0.5],
        [x, y - s * 1.1],
      ]);
      const w = p.f ? s * 1.1 : s * 0.3;
      p.e(x - w * 0.5, y - s * 1.15, w * 0.5, s * 0.13);
      p.e(x + w * 0.5, y - s * 1.15, w * 0.5, s * 0.13);
    },
  ],
  [
    'with a flower',
    (p, x, y, s) => {
      for (let i = 0; i < 5; i++) {
        const a = (i * TAU) / 5;
        p.e(x + s * 0.5 + Math.cos(a) * s * 0.32, y - s * 0.3 + Math.sin(a) * s * 0.32, s * 0.22);
      }
      p.d(x + s * 0.5, y - s * 0.3, s * 0.17);
    },
  ],
];

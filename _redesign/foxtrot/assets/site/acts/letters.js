/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ten letters of the name: how they stand in a row, how they hold hands, how they hang on the title board.
import words from '../words.js';
import { Letter } from '../cast/letter.js';
import { PAINT } from '../draw/ink.js';
import { mix } from './act.js';

export const PAIRS = [
  [PAINT.red, PAINT.brick],
  [PAINT.teal, PAINT.deep],
  [PAINT.ochre, '#a8702a'],
  [PAINT.salmon, '#a9583a'],
  [PAINT.sea, '#4f8577'],
];
export const names = String(words.name ?? '')
  .toUpperCase()
  .split(' ')
  .filter(Boolean);

let n = 0;
// one list for each word
export const letters = names.map((r) =>
  [...r].map((c) => {
    const [paint, shade] = PAIRS[n % PAIRS.length];
    return new Letter(c, { paint, shade, me: (n++ * 0.37) % 1 });
  }),
);
export const flat = letters.flat();

// a row of letters, `wide` across: how big they are, and where the middle of each is. null in the row is a space
export const line = (row, wide, gap, most = 9) => {
  const all = row.reduce((s, l) => s + (l ? l.w + gap : 46), -gap),
    size = Math.min(most, wide / all);
  let x = -all / 2;
  return [
    size,
    row.map((l) => {
      if (!l) return ((x += 46), 0);
      const c = x + l.w / 2;
      x += l.w + gap;
      return c * size;
    }),
  ];
};
// hand in hand along a row; whoever stands at an end waves. dx: where the middle of the row is
export const hands = (row, xs, i, dx, y, size, b) => ({
  grip: [i - 1, i].map((j) => {
    const [p, q] = [row[j], row[j + 1]];
    return p && q
      ? [
          dx + (xs[j] + (p.w / 2) * size + xs[j + 1] - (q.w / 2) * size) / 2 + 4 * size,
          y - (62 + 7 * Math.sin((b + j) * Math.PI)) * size,
        ]
      : null;
  }),
  hands: [
    [-0.36, 0.3 + 0.08 * Math.sin(b * Math.PI), -2.2, 'open'],
    [0.36, 0.3 + 0.08 * Math.sin(b * Math.PI), -0.9, 'open'],
  ],
});

// the board: every word on its own line, as big as it will go in this box. On a narrow board every line goes from edge to edge and
// the letters are drawn taller, as a sign painter does. Of each letter: x, y, size, how much taller
export function board(l, t, r, d, narrow) {
  const gap = 10,
    rows = letters.map((row) =>
      line(row, (r - l) * (row.length > 4 || narrow ? 1 : 0.8), gap, (d - t) / names.length / 112),
    ),
    wide = rows.reduce((s, [size]) => s + 128 * size, 0),
    tall = narrow ? Math.max(1, Math.min(1.5, (d - t) / wide)) : 1,
    out = [];
  let y = narrow ? t : (t + d) / 2 - wide / 2;
  rows.forEach(([size, xs], k) => {
    y += (128 * tall - (narrow ? 8 : 0)) * size;
    letters[k].forEach((_, i) => out.push([(l + r) / 2 + xs[i], y - 14 * size, size, tall]));
  });
  return out;
}

// a thing on a board: no hands, no feet, and a face only when it is awake
export const STILL = {
  up: 0,
  squash: 1,
  lean: 0,
  bend: 0,
  feet: [
    [-0.15, 0, 0],
    [0.15, 0, 0],
  ],
  hands: [
    [-0.2, -0.24, 1.6, 'limp'],
    [0.2, -0.24, 1.6, 'limp'],
  ],
  look: [0, 0],
  open: 1,
  mouth: 'smile',
  going: 0,
  awake: 0,
};

// a jump from a to b, both [x, y, size]. t: 0 to 1, high: how far above the higher end it goes
export function leap(a, b, t, high) {
  const wind = 0.22, // it goes down before it goes up
    f = Math.max(0, (t - wind) / (1 - wind)),
    top = Math.min(a[1], b[1]) - high,
    // up to the top and down again, as one throws a ball
    up = Math.sqrt(a[1] - top) / (Math.sqrt(a[1] - top) + Math.sqrt(b[1] - top) || 1),
    y = f < up ? top + (a[1] - top) * (1 - f / up) ** 2 : top + (b[1] - top) * ((f - up) / (1 - up)) ** 2,
    vy = f < up ? -(1 - f / up) : (f - up) / (1 - up);
  return {
    at: [mix(a[0], b[0], f), t < wind ? a[1] : y, mix(a[2], b[2], f)],
    air: t >= wind,
    squash: t < wind ? 1 - 0.34 * Math.sin((t / wind) * Math.PI * 0.6) : 1 + 0.2 * Math.abs(vy),
    vy,
  };
}

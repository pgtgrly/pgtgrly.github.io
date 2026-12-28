/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is printed on each model, so that it makes sense once the paper is folded. Everything is drawn here, and the letters come with the words of the page.
import { font } from './faces.js';
import { draw as picture } from './marks.js';
import { BACK, FRONT, GOLD, IVORY, SHADE, AMBER } from './inks.js';
import { dot, faces, line, poly, showing, stamp } from './stamp.js';

/* letters on tiles, in one row or in two. The late ones are gold */
const ROW = 5; // more than this and there are two rows
function tile(c, letter, late, x, y, size, turn) {
  const half = size * 0.47,
    box = (dy, ink) => {
      c.fillStyle = ink;
      c.beginPath();
      c.roundRect(-half, dy - half, half * 2, half * 2, size * 0.2);
      c.fill();
    };
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.scale(1, -1);
  box(size * 0.07, late ? AMBER : SHADE);
  box(0, late ? GOLD : '#fff');
  c.scale(size / 100, size / 100);
  c.fillStyle = BACK;
  c.font = font(78, 700);
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  c.fillText(letter, 0, 28);
  c.restore();
}
// about: { word, late: how many of its letters were there from the start }. most: how wide it may get, tall: how big a tile may be
function tiles(c, { word, first }, y, most, tall) {
  const long = word.length > ROW ? Math.ceil(word.length / 2) : word.length,
    size = Math.min(tall, most / long / 1.09),
    rows = Math.ceil(word.length / long);
  [...word].forEach((letter, i) => {
    const row = Math.floor(i / long),
      n = row ? word.length - long : long,
      x = ((i % long) - (n - 1) / 2) * size * 1.09;
    tile(
      c,
      letter,
      i >= first,
      x,
      y - (row - (rows - 1) / 2) * size * 1.14,
      size,
      0.05 * Math.sin(i * 2.4 + 1),
    );
  });
}

export const MARKS = {
  crane(m, C) {
    for (const f of [true, false])
      stamp(m, C, [0.62, 0.3, 0.8, 0.62], (c) => dot(c, 0.705, 0.505, 0.017, BACK), f);
  },
  fox(m, C) {
    stamp(
      m,
      C,
      [-0.5, -0.98, 0.5, -0.33],
      (c) => {
        for (const q of [-1, 1]) {
          poly(
            c,
            [
              [q * 0.5, -0.5],
              [q * 0.02, -0.98],
              [q * 0.02, -0.8],
              [q * 0.2, -0.6],
              [q * 0.37, -0.5],
            ],
            IVORY,
          );
          c.save();
          c.scale(q, 1);
          poly(
            c,
            [
              [0.1, -0.6],
              [0.19, -0.485],
              [0.31, -0.47],
              [0.24, -0.575],
            ],
            BACK,
          );
          dot(c, 0.215, -0.515, 0.013, IVORY);
          c.restore();
        }
      },
      true,
      undefined,
      1,
    );
    stamp(m, C, [-0.5, -0.45, 0.5, 0.2], (c) => {
      for (const q of [-1, 1])
        poly(
          c,
          [
            [q * 0.37, 0.06],
            [q * 0.2, -0.24],
            [q * 0.41, -0.32],
          ],
          BACK,
        );
    });
  },
  boat(m, C) {
    stamp(m, C, [-0.95, -0.28, 0.95, 0], (c) => {
      for (const x of [-0.24, 0, 0.24]) {
        dot(c, x, -0.13, 0.045, IVORY);
        dot(c, x, -0.13, 0.027, FRONT);
      }
    });
    stamp(m, C, [-0.6, 0.02, 0.7, 0.66], (c) => {
      poly(
        c,
        [
          [-0.02, 0.58],
          [-0.02, 0.4],
          [0.23, 0.4],
          [0.13, 0.58 - 0.1],
        ],
        IVORY,
      );
      for (let i = 0; i < 2; i++)
        line(
          c,
          [
            [-0.6, 0.25 - i * 0.09],
            [0.9, 0.25 - i * 0.09],
          ],
          0.03,
          IVORY,
        );
    });
  },
  // about: what the tiles say
  bomb(m, C, about) {
    stamp(m, C, [-0.45, -0.9, 0.45, 0], (c) => {
      // where it is cracked, and where it shines
      line(
        c,
        [
          [0.17, -0.04],
          [0.1, -0.13],
          [0.2, -0.21],
          [0.13, -0.3],
        ],
        0.032,
        IVORY,
      );
      line(
        c,
        [
          [0.2, -0.21],
          [0.29, -0.23],
        ],
        0.021,
        IVORY,
      );
      line(
        c,
        [
          [-0.36, -0.36],
          [-0.33, -0.26],
          [-0.27, -0.17],
          [-0.19, -0.1],
        ],
        0.036,
        IVORY,
      );
      if (about.word) tiles(c, about, -0.56, 0.74, 0.2);
    });
    stamp(m, C, [-0.3, 0.01, 0.6, 0.5], (c) => {
      for (let i = 0; i < 9; i++)
        line(
          c,
          [
            [-0.4, 0.04 + i * 0.062],
            [0.6, 0.13 + i * 0.062],
          ],
          0.016,
          IVORY,
        );
    });
  },
  penguin(m, C, about) {
    stamp(
      m,
      C,
      0,
      (c) => {
        poly(
          c,
          [
            [-0.9, 0.75],
            [0.9, 0.75],
            [0.9, -0.42],
            [0.32, -0.575],
            [0, -0.53],
            [-0.32, -0.575],
            [-0.9, -0.42],
          ],
          IVORY,
        );
        for (const q of [-1, 1])
          for (const d of [-0.09, 0, 0.09])
            line(
              c,
              [
                [q * 0.19 + d, -0.7],
                [q * 0.19 + d * 0.8, -0.655],
              ],
              0.012,
              BACK,
            );
        if (about.word) tiles(c, about, -0.36, 0.62, 0.15);
      },
      true,
      faces(m, 1),
    );
    const hood = new Set(HOOD.map(([x, y]) => showing(m, x, y)));
    stamp(
      m,
      C,
      0,
      (c) => {
        for (const q of [-1, 1]) {
          dot(c, q * 0.135, 0.475, 0.062, IVORY);
          dot(c, q * 0.12, 0.47, 0.033, BACK);
          dot(c, q * 0.108, 0.486, 0.011, IVORY);
        }
        poly(
          c,
          [
            [-0.1, 0.37],
            [0.1, 0.37],
            [0, 0.18],
          ],
          GOLD,
        );
      },
      true,
      hood,
    );
  },
  // the picture frame, with an app's own picture in it
  frame(m, C, { app }) {
    stamp(m, C, [-0.7, -0.7, 0.7, 0.7], (c) => {
      c.save();
      c.scale(1, -1);
      // A second, slightly offset impression of the die catches the gold.
      const tone = { attract: '#ffb244', orbit: '#ffd7f1', pour: '#8df8ff' }[app.motion] ?? IVORY;
      c.fillStyle = AMBER;
      picture(c, app, 0, 0.012, 0.78);
      const fill = c.createLinearGradient(0, -0.27, 0.12, 0.29);
      fill.addColorStop(0, IVORY);
      fill.addColorStop(0.33, tone);
      fill.addColorStop(0.68, IVORY);
      fill.addColorStop(1, tone);
      c.fillStyle = fill;
      picture(c, app, 0, -0.008, 0.77);
      c.restore();
      for (let i = 0; i < 4; i++) {
        c.rotate(Math.PI / 2);
        for (const q of [-1, 1]) {
          const x = q * 0.24;
          if (app.motion === 'orbit') {
            dot(c, x, 0.377, 0.033, GOLD);
            dot(c, x * 0.75, 0.4, 0.013, IVORY);
          } else if (app.motion === 'attract') {
            line(
              c,
              [
                [x, 0.35],
                [x * 0.87, 0.385],
                [x * 0.76, 0.35],
              ],
              0.015,
              GOLD,
            );
          } else {
            dot(c, x, 0.377, 0.014, IVORY, 0.036, q * 0.4);
          }
        }
        for (const d of [0.44, 0.52, 0.6])
          line(
            c,
            [
              [-0.66 + d, d],
              [0, d + 0.0],
              [0.66 - d, d],
            ],
            0.014,
            GOLD,
          );
      }
    });
  },
};
// places on the penguin's hood
const HOOD = [
  [0, 0.3],
  [0.12, 0.5],
  [-0.12, 0.5],
  [0.25, 0.55],
  [-0.25, 0.55],
  [0.03, 0.4],
  [-0.03, 0.4],
  [0.15, 0.4],
  [-0.15, 0.4],
];

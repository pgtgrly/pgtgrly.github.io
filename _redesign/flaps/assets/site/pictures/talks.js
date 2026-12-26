/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Pictures for the talks.
// Every picture has two states a little apart (f is 0 or 1), so the wall can turn a few of its cards and the picture moves.
// ax and ay say how far the sheet reaches; its shorter side runs from -1 to 1. `high`: how far each paint stands out.
import { cog, gem, sunrays, TAU } from './parts.js';

// a part swapped while the machine runs
export const reload = {
  high: { cream: 1.2, mint: 1.5, butter: 1.9, coral: 2.7, wine: 1.4, moss: 0.5, sand: 0.8, night: 0.3 },
  draw(k, ax, ay, f) {
    const t = f * 0.5;
    k.box(-ax, -ay, 2 * ax, 2 * ay, 'bottle');
    k.disc(-0.02, -0.1, 0.92, 'moss');
    sunrays(k, -0.02, -0.1, 0.96, 3, 22, 'moss', t, 0.34);
    cog(k, -0.52, 0.46, 0.4, 12, t, 'cream', 'mint', 'bottle');
    cog(k, 0.5, 0.52, 0.34, 10, -t + 0.25, 'butter', 'cream', 'bottle');
    cog(k, -0.68, -0.44, 0.26, 8, -t, 'mint', 'cream', 'bottle');
    const Y = f ? -0.34 : -0.27;
    for (let i = 0; i < 12; i++) {
      const a = ((i + t) / 12) * TAU;
      k.run(
        [
          [0.03 + Math.cos(a) * 0.5, Y + Math.sin(a) * 0.5],
          [0.03 + Math.cos(a) * (i % 2 ? 0.57 : 0.63), Y + Math.sin(a) * (i % 2 ? 0.57 : 0.63)],
        ],
        'butter',
        0.034,
      );
    }
    cog(k, 0.03, Y, 0.33, 10, 0.1, 'coral', 'butter', 'wine');
    k.box(-0.02, -ay, 0.1, ay + Y - 0.2, 'cream').box(0.045, -ay, 0.035, ay + Y - 0.2, 'sand');
    k.trace(`M.03 ${Y - 0.22}v.12a.10 .10 0 1 1-.10 .10`, 'cream', 0.075);
    k.box(-ax, 0.93, 2 * ax, 2, 'night').box(-ax, 0.93, 2 * ax, 0.035, 'sand');
    for (let i = -6; i < 7; i++) k.disc(i * 0.24 + 0.1, 1.04, 0.026, 'sand');
  },
};

// the plans, drawn after the house is up
export const retro = {
  high: { coral: 1.6, butter: 1.5, peach: 1.9, wine: 1.2, white: 0.5, orange: 2.6, moss: 0.4, sky: 0.8 },
  draw(k, ax, ay, f) {
    const m = 0.02,
      house = () => {
        k.poly(
          [
            [-0.62, -0.16],
            [0, -0.66],
            [0.62, -0.16],
          ],
          'coral',
        )
          .box(-0.5, -0.16, 1.0, 0.92, 'butter')
          .box(0.24, -0.7, 0.15, 0.34, 'wine')
          .box(-0.12, 0.34, 0.26, 0.42, 'wine')
          .box(-0.38, -0.02, 0.24, 0.24, 'sky')
          .box(0.2, -0.02, 0.24, 0.24, 'sky')
          .box(-0.38, 0.42, 0.16, 0.22, 'sky')
          .box(0.26, 0.42, 0.18, 0.22, 'sky')
          .poly(
            [
              [-0.62, -0.16],
              [0, -0.66],
              [0, -0.54],
              [-0.5, -0.13],
            ],
            'peach',
          );
        k.box(-0.5, 0.7, 1, 0.06, 'rust');
      };
    k.box(-ax, -ay, 2 * ax, 2 * ay, 'cream');
    k.disc(-0.62, -0.54, 0.2, 'coral');
    k.box(-ax, 0.76, 2 * ax, 2, 'moss');
    for (const [X, s] of [
      [-0.92, 1],
      [-1.18, 0.8],
      [-0.74, 0.6],
    ])
      k.egg(X, 0.76 - 0.22 * s, 0.13 * s, 0.26 * s, 'moss').box(X - 0.012, 0.5, 0.024, 0.3, 'bottle');
    house();
    k.cut(`M${m} ${-ay}H${ax}V${ay}H${m}z`, () => {
      k.box(m, -ay, 2 * ax, 2 * ay, 'cobalt');
      for (let i = -20; i < 21; i++) {
        k.box(-ax, i * 0.125, 2 * ax, 0.008, 'blue').box(i * 0.125, -ay, 0.008, 2 * ay, 'blue');
      }
      const w = 0.026,
        L = 'white';
      k.run(
        [
          [-0.62, -0.16],
          [0, -0.66],
          [0.62, -0.16],
          [-0.62, -0.16],
        ],
        L,
        w,
      )
        .run(
          [
            [0.5, -0.16],
            [0.5, 0.76],
            [-0.5, 0.76],
          ],
          L,
          w,
        )
        .run(
          [
            [0.24, -0.47],
            [0.24, -0.7],
            [0.39, -0.7],
            [0.39, -0.35],
          ],
          L,
          w,
        )
        .run(
          [
            [0.14, 0.76],
            [0.14, 0.34],
            [0, 0.34],
          ],
          L,
          w,
        );
      for (const [X, Y, a, b] of [
        [0.2, -0.02, 0.24, 0.24],
        [0.26, 0.42, 0.18, 0.22],
      ])
        k.run(
          [
            [X, Y],
            [X + a, Y],
            [X + a, Y + b],
            [X, Y + b],
            [X, Y],
          ],
          L,
          w,
        ).run(
          [
            [X + a / 2, Y],
            [X + a / 2, Y + b],
          ],
          L,
          w * 0.6,
        );
      k.run(
        [
          [0.62, -0.1],
          [0.62, 0.76],
        ],
        'butter',
        0.014,
      )
        .run(
          [
            [0.58, -0.1],
            [0.66, -0.1],
          ],
          'butter',
          0.014,
        )
        .run(
          [
            [0.58, 0.76],
            [0.66, 0.76],
          ],
          'butter',
          0.014,
        )
        .run(
          [
            [m, 0.88],
            [0.5, 0.88],
          ],
          'butter',
          0.014,
        )
        .run(
          [
            [0.5, 0.84],
            [0.5, 0.92],
          ],
          'butter',
          0.014,
        );
    });
    k.at(f ? 0.52 : 0.5, f ? 0.3 : 0.74, -0.62, 1, () => {
      k.poly(
        [
          [0, 0],
          [0.16, -0.055],
          [0.16, 0.055],
        ],
        'peach',
      )
        .poly(
          [
            [0, 0],
            [0.055, -0.019],
            [0.055, 0.019],
          ],
          'night',
        )
        .box(0.16, -0.055, 0.62, 0.11, 'butter')
        .box(0.16, -0.055, 0.62, 0.036, 'orange')
        .box(0.78, -0.055, 0.07, 0.11, 'sand')
        .box(0.85, -0.055, 0.09, 0.11, 'rose');
    });
  },
};

// a chart with a ruby at the top of it
export const plot = {
  high: {
    wine: 1.6,
    cobalt: 1.8,
    bottle: 1.5,
    rust: 1.8,
    cream: 2.2,
    coral: 2.6,
    orange: 0.5,
    night: 1,
    moss: 1.5,
    blue: 1.8,
  },
  draw(k, ax, ay, f) {
    k.box(-ax, -ay, 2 * ax, 2 * ay, 'butter');
    k.disc(0.42, -0.42, 0.74, 'orange');
    sunrays(k, 0.42, -0.42, 0.78, 3, 20, 'peach', f * 0.5, 0.42);
    const B = f ? [0.34, 0.62, 0.5, 0.92, 1.12] : [0.46, 0.48, 0.7, 0.8, 1.18],
      n = B.length;
    for (let i = 0; i < n; i++) {
      const X = -0.76 + i * 0.34,
        h = B[i];
      k.box(X, 0.7 - h, 0.24, h, ['wine', 'cobalt', 'bottle', 'wine', 'cobalt'][i]).box(
        X,
        0.7 - h,
        0.07,
        h,
        ['rust', 'blue', 'moss', 'rust', 'blue'][i],
      );
    }
    const P = B.map((h, i) => [-0.64 + i * 0.34, 0.7 - h - 0.13]);
    k.run(P, 'cream', 0.062);
    P.slice(0, 4).forEach(([X, Y]) => k.disc(X, Y, 0.062, 'cream').disc(X, Y, 0.032, 'coral'));
    k.box(-0.94, -0.86, 0.05, 1.61, 'night')
      .box(-0.94, 0.7, 1.88, 0.05, 'night')
      .poly(
        [
          [-1.0, -0.82],
          [-0.915, -0.98],
          [-0.83, -0.82],
        ],
        'night',
      )
      .poly(
        [
          [0.9, 0.64],
          [1.06, 0.725],
          [0.9, 0.81],
        ],
        'night',
      );
    for (let i = 0; i < 5; i++)
      k.box(-1.01, 0.42 - i * 0.28, 0.07, 0.035, 'night').box(-0.655 + i * 0.34, 0.75, 0.035, 0.07, 'night');
    gem(k, P[4][0], P[4][1] - 0.11, 0.34, f ? 0.1 : -0.06);
  },
};

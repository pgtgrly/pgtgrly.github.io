/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Things that are only there in the drawing.
import { unit } from './gl.js';
import { MAT, sketch, round } from './make.js';
import { X, Y, Z } from './house.js';

export function chalk({ mk, tall, half, H }) {
  // ---- things that are only there in the drawing
  mk.only = 1;
  const S = (x, y, P, e = {}) => sketch(mk, [x, y, 0.004], X, Y, P, { only: 1, wide: 1.7, ...e });
  {
    // a small door that isn't there, with a stair behind it
    const x = 2.35;
    mk.flat([x, 0, 0.006], X, Y, 0.62, 1.02, {
      col: '#4a4038',
      mat: MAT.wood,
      cell: 9,
      ink: { gap: 0.05, long: 0.5, layers: 2 },
      dark: 0.4,
      dabs: false,
    });
    mk.flat([x - 0.3, 0, 0.3], unit([1, 0, -0.95]), Y, 0.42, 1.0, {
      col: '#cbb08a',
      mat: MAT.wood,
      cell: 9,
      ink: { gap: 0.06, lean: 1.5 },
      dabs: false,
    });
    S(x, 0, [
      [
        [0, 1.02],
        [0.31, 1.3],
        [0.62, 1.02],
      ],
      [
        [0.1, 0],
        [0.1, 0.16],
        [0.24, 0.16],
        [0.24, 0.32],
        [0.38, 0.32],
        [0.38, 0.48],
        [0.52, 0.48],
        [0.52, 0.64],
      ],
    ]);
    // a ladder up to the letters, and a brush left on it
    const l = -half * 0.3;
    for (const s of [0, 0.42])
      mk.edge([l + s, 0, 0.95], [l + s * 0.82 + 0.1, 3.4, 0.05], unit([0, 0.25, 1]), { wide: 2.4 });
    for (let i = 1; i < 11; i++) {
      const t = i / 11,
        y = t * 3.4,
        z = 0.95 - t * 0.9,
        a = l + 0.1 * t,
        b = l + 0.42 - 0.076 * t + 0.1 * t - 0.002;
      mk.edge([a, y, z], [b, y + 0.01, z], Z, { wide: 1.9, twice: i % 2 === 0, over: 0.02 });
    }
    mk.turned(
      l + 0.75,
      0,
      0.8,
      [
        [0, 0.11],
        [0.26, 0.14],
        [0.26, 0.12],
        [0.2, 0.11],
      ],
      { col: '#8d8d8d', mat: MAT.metal, n: 10, ink: { gap: 0.03, along: 5 }, paint: null },
    );
    // washing on a line
    const a = half + 0.9,
      b = 10.7,
      y = tall ? 4.4 : 3.5;
    mk.line([a, y + 0.1, 0.2], [(a + b) / 2, y - 0.12, 0.2], [b, y + 0.1, 0.2], Z, { wide: 1.6, kind: 1 });
    for (let i = 0; i < 4; i++) {
      const x = a + 0.35 + (i * (b - a - 0.9)) / 4,
        w = 0.34 + (i % 2) * 0.2,
        h = 0.5 + ((i * 7) % 3) * 0.16;
      mk.flat([x, y - 0.06 - h, 0.2], X, Y, w, h, {
        col: '#f2ece0',
        mat: MAT.cloth,
        cell: 9,
        ink: { gap: 0.07, long: 0.5, layers: 1 },
        dabs: false,
      });
      if (i === 1)
        S(
          x + w / 2,
          y - 0.3,
          [
            round(0, 0, 0.09),
            [
              [-0.03, 0.02],
              [-0.03, 0.03],
            ],
            [
              [0.03, 0.02],
              [0.03, 0.03],
            ],
            [
              [-0.045, -0.03],
              [0, -0.055],
              [0.045, -0.03],
            ],
          ],
          { lift: 0.21 },
        );
    }
    // birds on the coping, and the tune they make
    for (let i = 0; i < 7; i++) {
      const x = -half * 0.9 + i * 0.62 + (i % 3) * 0.2,
        y = H + 0.5;
      S(
        x,
        y,
        [
          [
            [-0.13, 0.02],
            [-0.05, 0.13],
            [0.06, 0.14],
            [0.13, 0.2],
            [0.17, 0.17],
            [0.12, 0.06],
            [0.02, 0],
            [-0.06, 0.01],
            [-0.26, -0.04],
          ],
          [
            [0.17, 0.17],
            [0.24, 0.16],
          ],
          [
            [0, 0],
            [0, -0.08],
          ],
          [
            [0.05, 0.01],
            [0.05, -0.08],
          ],
        ],
        { wide: 2, lift: 0.1 },
      );
      if (i % 2)
        S(
          x + 0.3,
          y + 0.42 + (i % 3) * 0.12,
          [
            round(0, 0, 0.05, 0.04, 8),
            [
              [0.05, 0],
              [0.05, 0.24],
              [0.13, 0.18],
            ],
          ],
          { wide: 1.9, lift: 0.1 },
        );
    }
    // a fish swims past under the letters
    S(-half * 0.82, 0.95, [
      [
        [-0.5, 0],
        [-0.2, 0.2],
        [0.2, 0.18],
        [0.5, 0],
        [0.2, -0.17],
        [-0.2, -0.17],
        [-0.5, 0],
      ],
      [
        [-0.5, 0],
        [-0.72, 0.18],
        [-0.66, 0],
        [-0.72, -0.18],
        [-0.5, 0],
      ],
      round(0.32, 0.04, 0.025, 0.025, 6),
      [
        [0.18, 0.15],
        [0.12, 0],
        [0.18, -0.14],
      ],
      [
        [-0.05, 0.1],
        [-0.1, 0],
        [-0.05, -0.1],
      ],
      [
        [-0.22, 0.1],
        [-0.27, 0],
        [-0.22, -0.1],
      ],
    ]);
    for (let i = 0; i < 3; i++)
      S(-half * 0.82 + 0.7 + i * 0.12, 1.02 + i * 0.16, [round(0, 0, 0.03 + i * 0.012, 0.03 + i * 0.012, 8)]);
  }
  // chalk on the stones
  sketch(
    mk,
    [-half * 0.42, 0, 6.4],
    unit([1, 0, 0.12]),
    unit([0.12, 0, -1]),
    [
      ...[0, 1, 2, 3, 4].flatMap((i) =>
        i % 2
          ? [
              [
                [0, i * 0.5],
                [0.5, i * 0.5],
                [0.5, i * 0.5 + 0.5],
                [0, i * 0.5 + 0.5],
                [0, i * 0.5],
              ],
              [
                [0.5, i * 0.5],
                [1, i * 0.5],
                [1, i * 0.5 + 0.5],
                [0.5, i * 0.5 + 0.5],
              ],
            ]
          : [
              [
                [0.25, i * 0.5],
                [0.75, i * 0.5],
                [0.75, i * 0.5 + 0.5],
                [0.25, i * 0.5 + 0.5],
                [0.25, i * 0.5],
              ],
            ],
      ),
    ],
    { only: 1, wide: 1.9, lift: 0.012 },
  );
  mk.only = 0;
}

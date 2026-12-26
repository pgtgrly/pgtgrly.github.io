/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The houses all round, near and far.
import { M, unit, PI } from './gl.js';
import { MAT, letters } from './make.js';
import { X, Y, Z, FRAME, on, win, door, house } from './house.js';

export function houses({ mk, lv, tall, studio }) {
  // the houses all round
  const west = FRAME.west,
    east = FRAME.east,
    W = (x, y, w = 1.05, h = 1.55, e = {}) => ({ x, y, w, h, ...e });

  house(mk, lv[3], west, {
    w: 8.6,
    h: 7.6,
    col: '#a9bdbb',
    shut: '#3f6b78',
    frame: '#efe6d2',
    wins: tall
      ? [W(0.5, 4.4), W(7.05, 4.4)]
      : [W(4.5, 5.35, 0.95, 1.35), W(6.75, 5.35, 0.95, 1.35, { box: true })],
    holes: tall
      ? [
          [1.3, 0.75, 4.1, 1.7],
          [6.6, 0, 1.15, 2.4],
        ]
      : [
          [4.4, 0.75, 2.2, 1.65],
          [6.95, 0, 1.1, 2.4],
        ],
  });
  on(mk, west, () => {
    const a = tall ? 1.3 : 4.4,
      b = tall ? 4.1 : 2.2;
    win(mk, lv[3], a, 0.75, b, tall ? 1.7 : 1.65, {
      frame: '#e2571f',
      wall: '#a9bdbb',
      bars: [tall ? 4 : 2, 1],
      lintel: false,
      deep: 0.3,
    });
    door(mk, tall ? 6.6 : 6.95, tall ? 1.15 : 1.1, 2.4, '#e2571f', '#a9bdbb');
    const L = tall ? 1.0 : 4.15,
      R = tall ? 7.9 : 8.35;
    mk.box(L, 2.72, 0, R - L, 0.42, 0.1, {
      col: '#111215',
      mat: MAT.metal,
      cell: 2,
      ink: { gap: 0.05 },
      wide: 1.8,
    });
    letters(mk, studio.name, [tall ? 4.3 : (L + R) / 2, 2.8, 0.1], X, Y, 0.26, '#f4f0e6', {
      center: true,
      wide: tall ? 3.55 : R - L - 0.3,
      half: 1.0,
      line: 0,
    });
    {
      const n = Math.round((R - L) / 0.32),
        g = (R - L) / n,
        up = unit([0, 0.42, -1.25]),
        l = Math.hypot(0.42, 1.25);
      for (let i = 0; i < n; i++) {
        mk.flat([L + i * g, 2.24, 1.3], X, up, g, l, {
          col: i % 2 ? '#f4f0e6' : '#e2571f',
          mat: MAT.cloth,
          cell: 9,
          edges: 'we',
          wide: 1.2,
          ink: { gap: 0.07, long: 0.6, layers: 1 },
          paint: { size: 0.3 },
        });
        mk.flat(
          [L + i * g, 2.24, 1.3],
          [1, 0, 0],
          unit([0, -1, 0.06]).map((v) => -v),
          g,
          0.001,
          { col: '#ffffff', mat: MAT.cloth, cell: 9, ink: null, lines: false, paint: null },
        );
        mk.poly(
          [
            [L + i * g, 2.24, 1.3],
            [L + i * g + 0.03, 2.08, 1.31],
            [L + (i + 0.5) * g, 2.03, 1.31],
            [L + (i + 1) * g - 0.03, 2.08, 1.31],
            [L + (i + 1) * g, 2.24, 1.3],
          ],
          Z,
          { col: i % 2 ? '#f4f0e6' : '#e2571f', mat: MAT.cloth },
        );
        mk.line([L + i * g, 2.2, 1.315], [L + (i + 0.5) * g, 2.03, 1.315], [L + (i + 1) * g, 2.2, 1.315], Z, {
          wide: 1.4,
          kind: 1,
        });
      }
    }
    // the workshop window is full of parts
    const P = tall ? 1.6 : 4.55;
    for (let i = 0; i < (tall ? 6 : 3); i++) {
      const x = P + i * 0.66;
      mk.turned(
        x + 0.15,
        0.82,
        -0.12,
        [
          [0, 0.1],
          [0.1, 0.13],
          [0.22, 0.11],
          [0.3, 0.04],
        ],
        {
          col: ['#e2571f', '#f4f0e6', '#c0f79e'][i % 3],
          mat: MAT.metal,
          n: 10,
          ink: { gap: 0.03 },
          paint: { size: 0.1 },
        },
      );
    }
  });
  house(mk, lv[3], M.mul(M.at(-13, 0, 20.9), M.ry(PI / 2)), {
    gap: 0.2,
    w: 8.9,
    h: 8.4,
    col: '#d9a58a',
    shut: '#5b6f4e',
    wins: [W(1, 1.2), W(6.6, 1.2), W(1, 4.9), W(3.9, 4.9, 1.05, 1.55, { box: true }), W(6.6, 4.9)],
    doorAt: [3.85, 1.15, 2.4],
  });
  house(mk, lv[3], east, {
    w: 9.2,
    h: 7.9,
    col: '#d99a80',
    shut: '#4f7365',
    wins: tall
      ? [W(5.6, 5.0, 1, 1.5), W(7.6, 5.0, 1, 1.5, { box: true })]
      : [W(1, 5.0, 1, 1.5), W(3.3, 5.0, 1, 1.5, { box: true }), W(5.6, 5.0, 1, 1.5), W(7.6, 5.0, 1, 1.5)],
    holes: [],
  });
  house(mk, lv[3], M.mul(M.at(13, 0, 12.6), M.ry(-PI / 2)), {
    gap: 0.2,
    w: 8.6,
    h: 7.1,
    col: '#d8cfa6',
    shut: '#7a4a3a',
    wins: [W(1.2, 1.2), W(6.2, 1.2), W(1.2, 4.6, 1.05, 1.5, { box: true }), W(3.9, 4.6), W(6.4, 4.6)],
    doorAt: [3.8, 1.15, 2.4],
    doorCol: '#7a3a34',
  });
  mk.dry = true;
  for (const [x, z, w, h, col, a] of [
    [-21.5, -9, 8, 9.5, '#c9b08a', 0],
    [12.4, -10, 9, 8.4, '#bcb48c', 0],
    [-9, -20, 9, 10.5, '#c99a80', 0],
    [12, -22, 11, 12, '#cdbb98', 0],
  ])
    house(mk, lv[3], M.mul(M.at(x, 0, z), M.ry(a)), {
      w,
      h,
      col,
      near: false,
      wins: [],
      rooms: false,
      side: 'lr',
    });
  for (const [x, z] of [
    [-21.5, -9, 8, 9.5],
    [12.4, -10, 9, 8.4],
    [-9, -20, 9, 10.5],
  ])
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        mk.box(x + 0.9 + i * 2.5, 1 + j * 2.9, z, 1, 1.5, 0.03, {
          col: '#4a5358',
          mat: MAT.glass,
          sides: 'f',
          cell: 9,
          ink: { gap: 0.1, layers: 2 },
          dark: 0.3,
        });
  mk.dry = false;
  return { west, east };
}

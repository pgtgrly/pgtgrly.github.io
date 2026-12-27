/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The news stand, the tables outside the café, and the lanterns.
import { M, unit, PI } from './gl.js';
import { MAT } from './make.js';
import { X, Y, Z, FRAME, on } from './house.js';
import { lantern, chair, table } from './props.js';

export function stand({ mk, o, tall, west, east }) {
  // the news stand
  // A higher kiosk leaves a full sheet under the eaves, even in portrait.
  const lift = tall ? 1.86 : 0.32;
  on(mk, FRAME.stand, () => {
    mk.block(0, 0, -2, 4.5, 2.9 + lift, 2);
    const g = '#2f5a50';
    mk.flat([0, 0, 0], X, Y, 4.5, 2.95 + lift, {
      col: g,
      mat: MAT.wood,
      holes: [[3.3, 1.05, 1.0, 1.25]],
      cell: 1,
      paint: { size: 0.4 },
    });
    for (const s of [0, 1])
      mk.flat(s ? [4.5, 0, 0] : [0, 0, -2], s ? [0, 0, -1] : Z, Y, 2, 2.95 + lift, {
        col: g,
        mat: MAT.wood,
        cell: 2,
        paint: { size: 0.4 },
      });
    mk.box(3.3, 1.05, -1.2, 1, 1.25, 0.02, { col: '#2a2420', mat: MAT.wood, sides: 'f', cell: 9, dark: 0.5 });
    mk.box(3.2, 0.98, -0.3, 1.2, 0.07, 0.62, { col: '#8a5a34', mat: MAT.wood, cell: 9 });
    for (let i = 0; i < 4; i++)
      mk.box(3.26 + i * 0.28, 1.05 + (i % 2) * 0.02, 0.02, 0.24, 0.05 + (i % 3) * 0.03, 0.26, {
        col: ['#e9e0cc', '#c9543a', '#e8c66a', '#7fa3b8'][i],
        mat: MAT.paper,
        cell: 9,
        ink: null,
        wide: 1,
      });
    mk.box(0.02, 0.34, 0, 3.1, 0.06, 0.1, { col: '#24483f', mat: MAT.wood, cell: 9 })
      .box(0.02, 2.72 + lift, 0, 3.1, 0.06, 0.1, { col: '#24483f', mat: MAT.wood, cell: 9 })
      .box(-0.02, 0, 0, 0.1, 2.95 + lift, 0.08, { col: '#24483f', mat: MAT.wood, cell: 9 })
      .box(3.1, 0, 0, 0.1, 2.95 + lift, 0.08, { col: '#24483f', mat: MAT.wood, cell: 9 })
      .box(4.42, 0, 0, 0.1, 2.95 + lift, 0.08, { col: '#24483f', mat: MAT.wood, cell: 9 });
    on(mk, M.at(0, lift, 0), () => {
      mk.flat([-0.25, 2.92, 0.5], X, unit([0, 0.85, -1.5]), 5, 1.72, {
        col: '#8fa39c',
        mat: MAT.metal,
        cell: 1.2,
        ink: { gap: 0.1, lean: 1.5 },
        paint: { size: 0.4 },
      });
      mk.flat([4.75, 2.92, -2.5], [-1, 0, 0], unit([0, 0.85, 1.5]), 5, 1.72, {
        col: '#8fa39c',
        mat: MAT.metal,
        cell: 2,
        ink: null,
      });
      mk.box(-0.25, 2.84, 0.42, 5, 0.1, 0.1, { col: '#24483f', mat: MAT.wood, cell: 9 });
      for (let i = 1; i < 12; i++)
        mk.edge(
          [-0.25 + (i * 5) / 12, 2.93, 0.5],
          [-0.25 + (i * 5) / 12, 3.76, -0.98],
          unit([0, 1.5, 0.85]),
          {
            twice: false,
            wide: 1.4,
          },
        );
      mk.pipe(
        [
          [-0.25, 3.78, -1],
          [4.75, 3.78, -1],
        ],
        0.07,
        { col: '#24483f', mat: MAT.metal, n: 7 },
      );
      mk.pipe(
        [
          [1.7, 3.3, -0.1],
          [1.7, 3.75, 0.5],
          [1.7, 3.72, 1.2],
          [1.7, 3.5, 1.5],
        ],
        0.028,
        { col: '#2f3a38', mat: MAT.metal, n: 6, ink: null },
      );
      on(mk, M.at(1.7, 3.36, 1.52), () => {
        mk.turned(
          0,
          0,
          0,
          [
            [-0.06, 0.26],
            [0.05, 0.2],
            [0.14, 0.06],
          ],
          { col: '#c9543a', mat: MAT.metal, n: 13, cap: false, ink: { gap: 0.035 }, paint: null },
        );
        mk.turned(
          0,
          0,
          0,
          [
            [-0.07, 0.07],
            [0, 0.09],
            [0.06, 0.05],
          ],
          { col: '#f3e6b8', mat: MAT.lit, n: 8, ink: null, paint: null },
        );
      });
    });
  });
  // tables outside the café
  o.seats = tall
    ? [[2.6, 1.7]]
    : [
        [2.5, 1.75],
        [6.3, 1.95],
      ];
  on(mk, east, () => {
    for (const [x, z] of o.seats) {
      table(mk, x, z);
      chair(mk, M.all(M.at(x - 0.62, 0, z), M.ry(PI / 2)));
      chair(mk, M.all(M.at(x + 0.62, 0, z), M.ry(-PI / 2)));
    }
  });
  lantern(mk, 8.2, 12.4);
  lantern(mk, 3.0, 16.4);
  on(mk, west, () => {
    const x = tall ? 8.3 : 3.74;
    mk.pipe(
      [
        [x, 3.4, 0],
        [x, 3.75, 0.25],
        [x, 3.7, 0.5],
      ],
      0.022,
      { col: '#2f3a38', mat: MAT.metal, n: 6, ink: null },
    );
    mk.turned(
      x,
      3.2,
      0.52,
      [
        [0, 0.06],
        [0.04, 0.1],
        [0.36, 0.15],
        [0.4, 0.18],
        [0.5, 0.05],
      ],
      { col: '#2f3a38', mat: MAT.metal, n: 6, ink: { gap: 0.05 }, paint: null },
    ).turned(
      x,
      3.24,
      0.52,
      [
        [0, 0.11],
        [0.31, 0.148],
      ],
      { col: '#f3e6b8', mat: MAT.lit, n: 6, cap: false, ink: null, paint: null },
    );
  });
}

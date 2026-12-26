/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands in the square: lanterns, chairs, tables.
import { MAT } from './make.js';
import { on } from './house.js';

export function lantern(mk, x, z, h = 3.7) {
  mk.turned(
    x,
    0,
    z,
    [
      [0, 0.17],
      [0.1, 0.17],
      [0.16, 0.11],
      [0.5, 0.085],
      [0.55, 0.1],
      [0.6, 0.06],
      [h - 0.5, 0.042],
      [h - 0.45, 0.065],
      [h - 0.4, 0.04],
      [h - 0.1, 0.035],
    ],
    { col: '#2f3a38', mat: MAT.metal, n: 9, ink: { gap: 0.05, layers: 2, along: 8 }, paint: { size: 0.12 } },
  );
  const y = h - 0.1;
  mk.turned(
    x,
    y,
    z,
    [
      [0, 0.06],
      [0.04, 0.11],
      [0.42, 0.17],
      [0.46, 0.2],
      [0.62, 0.07],
      [0.72, 0.03],
      [0.78, 0.001],
    ],
    { col: '#2f3a38', mat: MAT.metal, n: 6, ink: { gap: 0.05 }, paint: null },
  );
  mk.turned(
    x,
    y + 0.05,
    z,
    [
      [0, 0.118],
      [0.36, 0.168],
    ],
    { col: '#f3e6b8', mat: MAT.lit, n: 6, cap: false, ink: null, paint: null },
  );
}
export function chair(mk, m, col = '#3e5a54') {
  on(mk, m, () => {
    const o = { col, mat: MAT.metal, n: 6, ink: null, paint: { size: 0.07 } };
    for (const s of [-1, 1]) {
      mk.pipe(
        [
          [s * 0.19, 0, 0.2],
          [s * 0.18, 0.45, 0.17],
        ],
        0.012,
        o,
      ).pipe(
        [
          [s * 0.19, 0, -0.22],
          [s * 0.18, 0.46, -0.17],
          [s * 0.17, 0.9, -0.23],
        ],
        0.012,
        o,
      );
    }
    mk.box(-0.2, 0.44, -0.19, 0.4, 0.03, 0.38, { col, mat: MAT.wood, cell: 9, wide: 1.2, ink: null });
    for (const y of [0.62, 0.74, 0.86])
      mk.box(-0.18, y, -0.215 - (y - 0.6) * 0.05, 0.36, 0.05, 0.02, {
        col,
        mat: MAT.wood,
        cell: 9,
        wide: 1,
        ink: null,
      });
  });
}
export function table(mk, x, z, y = 0.74) {
  mk.turned(
    x,
    0,
    z,
    [
      [0, 0.26],
      [0.03, 0.24],
      [0.06, 0.05],
      [y - 0.04, 0.035],
      [y - 0.03, 0.1],
    ],
    { col: '#2f3a38', mat: MAT.metal, n: 8, ink: { gap: 0.06 }, paint: { size: 0.12 } },
  ).turned(
    x,
    y,
    z,
    [
      [0, 0.38],
      [0.025, 0.385],
    ],
    { col: '#e9e0cc', mat: MAT.stone, n: 18, ink: { gap: 0.02, span: 0.5 }, paint: { size: 0.16 } },
  );
  for (const s of [-1, 1])
    mk.turned(
      x + s * 0.16,
      y + 0.025,
      z + s * 0.08,
      [
        [0, 0.05],
        [0.012, 0.065],
        [0.013, 0.03],
        [0.055, 0.042],
        [0.06, 0.038],
        [0.05, 0.02],
      ],
      { col: '#f4efe2', mat: MAT.metal, n: 9, ink: { gap: 0.02, layers: 1 }, paint: { size: 0.05 } },
    );
}

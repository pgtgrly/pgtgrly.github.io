/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The middle of the square: the statue, the trees, a bench under the letters.
import { M } from './gl.js';
import { MAT } from './make.js';
import { tree } from './tree.js';
import { on } from './house.js';

export function middle({ mk, lv, o, tall, wide, half }) {
  // a man on a stone block, in the middle of the square
  o.statue = wide ? [-1.2, 15.6] : tall ? [-8, 16.4] : [-5.4, 16.6];
  {
    const [x, z] = o.statue;
    mk.block(x - 1.1, 0, z - 1.1, 2.2, 0.5, 2.2);
    mk.box(x - 1.3, 0, z - 1.3, 2.6, 0.22, 2.6, { col: '#bfb49c', mat: MAT.stone })
      .box(x - 1, 0.22, z - 1, 2, 0.22, 2, { col: '#c9bfa8', mat: MAT.stone })
      .box(x - 0.62, 0.44, z - 0.62, 1.24, 1.5, 1.24, { col: '#d4cab2', mat: MAT.stone })
      .box(x - 0.75, 1.94, z - 0.75, 1.5, 0.16, 1.5, { col: '#c9bfa8', mat: MAT.stone });
  }
  // trees
  const tr = tall
    ? [
        [-9.9, 1.05, 3],
        [half + 3.7, 3.6, 8],
      ]
    : [
        [-half - 3.55, 1.2, 3],
        [half + 3.3, 3.4, 8],
      ];
  o.trees = tr;
  for (const [i, [x, z, seed]] of [...tr, [8.6, 17.2, 21]].entries()) {
    tree(mk, lv[i], x, z, { seed, trunk: 3.7, size: 1.08, n: seed === 21 ? 4200 : 6200 });
    mk.turned(
      x,
      0,
      z,
      [
        [0, 0.82],
        [0.1, 0.82],
        [0.1, 0.7],
        [0.02, 0.68],
      ],
      { col: '#8f8573', mat: MAT.stone, n: 20, cap: false },
    );
  }
  // a bench under the letters
  o.bench = half * 0.66;
  on(mk, M.all(M.at(o.bench, 0, 0.92)), () => {
    for (const s of [-0.7, 0.7])
      mk.box(s - 0.05, 0, -0.2, 0.1, 0.42, 0.45, { col: '#2f3a38', mat: MAT.metal, cell: 9 }).box(
        s - 0.04,
        0.42,
        -0.24,
        0.08,
        0.45,
        0.06,
        { col: '#2f3a38', mat: MAT.metal, cell: 9 },
      );
    for (let i = 0; i < 4; i++)
      mk.box(-0.95, 0.42, -0.2 + i * 0.115, 1.9, 0.035, 0.095, {
        col: '#6f4a30',
        mat: MAT.wood,
        cell: 9,
        wide: 1.2,
        ink: null,
      });
    for (let i = 0; i < 3; i++)
      mk.box(-0.95, 0.56 + i * 0.115, -0.27, 1.9, 0.095, 0.03, {
        col: '#6f4a30',
        mat: MAT.wood,
        cell: 9,
        wide: 1.2,
        ink: null,
      });
  });
  return { tr };
}

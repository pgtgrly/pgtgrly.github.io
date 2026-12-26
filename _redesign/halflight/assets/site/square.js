/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The square itself: a long wall with a name in it, a workshop, a café, a news stand, trees and lamps.
import { M } from './gl.js';
import { MAT } from './make.js';
import { X, Y, Z, on } from './house.js';
import { wall } from './wall.js';
import { tower } from './tower.js';
import { houses } from './houses.js';
import { stand } from './stand.js';
import { middle } from './middle.js';
import { ground } from './setts.js';
import { chalk } from './chalk.js';

export function square(mk, lv, o) {
  const { lines, tall, wide, rows, studio } = o;
  mk.solid([-60, -1, -60], [60, 0, 60]);
  const { half, H } = wall({ mk, o, lines, tall });
  tower({ mk, o });
  const { west, east } = houses({ mk, lv, tall, studio });
  stand({ mk, o, tall, west, east });
  const { tr } = middle({ mk, lv, o, tall, wide, half });
  ground({ mk, rows, tr });
  chalk({ mk, tall, half, H });
  return o;
}
// the window the last picture is seen from
export const SILL = [0, 7.15, 26];
export function sill(mk) {
  const [x, y, z] = SILL,
    wall = {
      col: '#cdbfa2',
      mat: MAT.plain,
      cell: 1,
      ink: { gap: 0.07, long: 0.6, patch: 0.7 },
      paint: null,
    },
    wood = {
      col: '#e6dcc6',
      mat: MAT.wood,
      cell: 9,
      ink: { gap: 0.04, long: 0.5, layers: 1 },
      paint: null,
      wide: 2,
    },
    J = [],
    bone = () => (mk.bone = ++mk.bones);
  mk.box(x - 4, y - 0.07, z - 0.32, 8, 0.07, 0.72, wood);
  mk.flat([x - 4, y - 3, z + 0.2], X, Y, 8, 2.94, wall);
  for (const s of [-1, 1]) {
    J.push(bone());
    const a = s < 0 ? -3 : 0;
    mk.flat([a, 0, 0], X, Y, 3, 4, { ...wall, edges: s < 0 ? 'e' : 'w' });
    mk.box(s < 0 ? -0.07 : 0, 0, -0.3, 0.07, 4, 0.32, wood);
    on(mk, M.all(M.at(0, 0, 0.03), M.ry(s < 0 ? 0.5 : -0.5)), () => {
      mk.box(s < 0 ? -0.42 : 0, 0.02, 0, 0.42, 3.5, 0.03, { ...wood, col: '#6f8f86' });
      for (let i = 0; i < 34; i++)
        mk.line(
          [s < 0 ? -0.38 : 0.04, 0.1 + i * 0.1, 0.035],
          [s * 0.21, 0.103 + i * 0.1, 0.035],
          [s < 0 ? -0.04 : 0.38, 0.1 + i * 0.1, 0.035],
          Z,
          { wide: 1.6, kind: 1 },
        );
    });
  }
  J.push(bone());
  mk.flat([-4, 0, 0], X, Y, 8, 2, { ...wall, edges: 's' });
  mk.box(-4, -0.07, -0.3, 8, 0.07, 0.32, wood);
  J.push(bone());
  mk.box(-0.03, -0.03, -0.035, 1.06, 1.06, 0.03, {
    col: '#a9825a',
    mat: MAT.wood,
    cell: 9,
    ink: null,
    wide: 2,
    paint: null,
  });
  mk.bone = 0;
  return J;
}

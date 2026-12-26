/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A bell tower behind the wall. Its clock is right. No lamp ever reaches back there.
import { M, TAU } from './gl.js';
import { MAT } from './make.js';
import { X, Y, Z, on } from './house.js';

export function tower({ mk, o }) {
  // a bell tower behind the wall. Its clock is right. No lamp ever reaches back there, so it needs no paint
  mk.dry = true;
  const T = [4.9, -13];
  mk.block(T[0] - 2.1, 0, T[1] - 2.1, 4.2, 15.4, 4.2);
  mk.box(T[0] - 2.1, 0, T[1] - 2.1, 4.2, 11.6, 4.2, {
    col: '#d9c7a0',
    mat: MAT.plain,
    sides: 'flr',
    cell: 2,
    ink: { layers: 2, patch: 1.4, gap: 0.22, long: 1.2, fine: false },
    paint: { size: 0.8 },
  });
  mk.box(T[0] - 2.35, 11.6, T[1] - 2.35, 4.7, 0.35, 4.7, { col: '#cfc2a6', mat: MAT.stone });
  for (const [x, z] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ])
    mk.box(T[0] + x * 1.6 - 0.42, 11.95, T[1] + z * 1.6 - 0.42, 0.84, 2.6, 0.84, {
      col: '#d9c7a0',
      mat: MAT.plain,
      cell: 3,
    });
  mk.box(T[0] - 2.3, 14.5, T[1] - 2.3, 4.6, 0.4, 4.6, { col: '#cfc2a6', mat: MAT.stone });
  mk.turned(
    T[0],
    14.9,
    T[1],
    [
      [0, 2.0],
      [0.5, 1.95],
      [1.1, 1.62],
      [1.6, 1.0],
      [1.95, 0.35],
      [2.3, 0.12],
      [3.1, 0.02],
    ],
    { col: '#7fa39a', mat: MAT.metal, n: 18, ink: { gap: 0.16, span: 0.5, along: 40 }, paint: { size: 0.5 } },
  );
  mk.turned(
    T[0],
    12.15,
    T[1] + 0.4,
    [
      [0, 0.72],
      [0.15, 0.66],
      [0.5, 0.5],
      [0.95, 0.4],
      [1.15, 0.2],
      [1.2, 0.02],
    ],
    { col: '#8d6a35', mat: MAT.metal, n: 14, ink: { gap: 0.08 } },
  );
  o.clock = [T[0], 9.9, T[1] + 2.16];
  mk.loft(
    [
      { p: [T[0], 9.9, T[1] + 2.1], x: 1.18, z: 1.18, f: Y, s: X },
      { p: [T[0], 9.9, T[1] + 2.18], x: 1.18, z: 1.18, f: Y, s: X },
    ],
    { col: '#e9ddc0', mat: MAT.plain, n: 28, ink: null, paint: { size: 0.3 } },
  );
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU,
      q = i % 3 ? 0.1 : 0.2,
      p = (s) => [T[0] + Math.cos(a) * s, 9.9 + Math.sin(a) * s, T[1] + 2.2];
    mk.line(p(1.02 - q), p(1.02 - q / 2), p(1.02), Z, { wide: 2.6, kind: 1 });
    on(mk, M.all(M.at(...p(0.98 - q / 2)), M.rz(a)), () =>
      mk.box(-q / 2, -0.025, 0, q, 0.05, 0.015, {
        col: '#2b2622',
        mat: MAT.plain,
        cell: 9,
        ink: null,
        lines: false,
        sides: 'f',
        paint: null,
      }),
    );
  }
  mk.dry = false;
}

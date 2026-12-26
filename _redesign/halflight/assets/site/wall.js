/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The wall with the name on it, its door, its bricks, and three lamps leaning out over the letters.
import { M, PI } from './gl.js';
import { MAT, sketch, hex } from './make.js';
import { carve, drawName, paintName, inside } from './name.js';
import { X, Y, Z, on, dado, bricks, ROOMS, door } from './house.js';

export function wall({ mk, o, lines, tall }) {
  // the wall with the name
  const hgt = tall ? 2.75 : 2.55,
    c = carve(lines, hgt, 1.34, 1.08, tall ? 0.5 : 1),
    fit = tall ? 9.3 : 14.2,
    k = Math.min(1, fit / c.w),
    C = k < 1 ? carve(lines, hgt * k ** 0.6, 1.34, 1.08, (tall ? 0.5 : 1) * k ** 0.4) : c,
    base = 1.72 + (c.h - C.h) * 0.55,
    half = C.w / 2 - 0.35,
    H = Math.max(8.4, base + C.h + 0.55),
    at = [-C.w / 2, base],
    sd0 = inside(C),
    sd = (x, y) => sd0(x - at[0], y - at[1]);
  o.name = { c: C, at, half, H };
  mk.block(-11, 0, -8, 22, H, 8);
  mk.block(-11.2, H - 0.1, 0, 22.4, 0.5, 0.5);
  const DW = half + 1.3;
  o.door = DW + 0.575;
  mk.flat([-11, 0, 0], X, Y, 22, H, {
    col: '#deb586',
    mat: MAT.name,
    uv: [-11, 0],
    holes: [[DW + 11, 0, 1.15, 2.45]],
    ink: { fine: false, ok: (x, y) => sd(x - 11, y) < 0.01 && !(x > DW + 11 && x < DW + 12.15 && y < 2.45) },
    paint: {
      size: 0.85,
      swing: 0.32,
      tint: dado('#deb586'),
      ok: (x, y) => sd(x - 11, y) < 0.02 && !(x > DW + 11 && x < DW + 12.15 && y < 2.45),
    },
  });
  bricks(
    mk,
    -11,
    22,
    H - 0.2,
    -11,
    mk.worn,
    (x, y) => sd(x, y) > 0.004 || (x < DW + 1.3 && x > DW - 0.1 && y < 2.55),
  );
  drawName(mk, C, at);
  paintName(mk, C, at, [
    [58, 14, 44],
    [128, 26, 34],
    [186, 62, 38],
  ]);
  door(mk, DW, 1.15, 2.45, '#5b3a2a', '#deb586');
  for (const s of [-1, 1])
    mk.flat([s * 11, 0, s < 0 ? -8 : 0], [0, 0, -s], Y, 8, H, {
      col: '#deb586',
      mat: MAT.plaster,
      cell: 3,
      ink: { layers: 2, gap: 0.3, long: 1.3, fine: false },
      paint: null,
    });
  mk.box(-11.12, H - 0.12, 0, 22.24, 0.16, 0.16, { col: '#d9cdb4', mat: MAT.stone, cell: 3 }).box(
    -11.25,
    H + 0.04,
    -0.2,
    22.5,
    0.22,
    0.62,
    { col: '#cfc2a6', mat: MAT.stone, cell: 3 },
  );
  {
    const g = 0.3,
      n = Math.round(22.6 / g);
    for (let i = 0; i < n; i++) {
      const x = -11.3 + ((i + 0.5) * 22.6) / n,
        q = hex('#b4593a').map((v) => Math.min(255, v * (0.82 + mk.r() * 0.3)));
      mk.loft(
        [
          { p: [x, H + 0.26, 0.5], x: 0.13, z: 0.08, f: Y, s: X },
          { p: [x, H + 0.46, -0.3], x: 0.11, z: 0.07, f: Y, s: X },
        ],
        { col: q, mat: MAT.tile, n: 5, from: 0, to: PI, cap: false, ink: null, paint: null },
      );
      mk.line([x - 0.13, H + 0.26, 0.505], [x, H + 0.34, 0.505], [x + 0.13, H + 0.26, 0.505], Z, {
        wide: 1.4,
        kind: 1,
      });
    }
  }
  {
    let i = 0;
    for (const [x, y] of [
      [-10.6, 3.2],
      [-10.4, 6],
      [-9.4, 1.2],
      [half + 1.4, 4.4],
      [half + 1.1, 6.6],
      [-5, 0.1],
      [-1.6, 0.1],
      [2, 0.1],
      [5.2, 0.1],
    ])
      sketch(mk, [x, y, 0], X, Y, ROOMS[(i++ * 5 + 1) % 6], { kind: 2, wide: 2 });
  }
  // three lamps lean out over the letters
  o.signs = [-1, 1].map((s) => s * half * 0.56);
  for (const x of o.signs) {
    mk.pipe(
      [
        [x, H + 0.1, 0.1],
        [x, H + 0.75, 0.3],
        [x, H + 0.95, 1.0],
        [x, H + 0.72, 1.55],
        [x, H + 0.55, 1.7],
      ],
      0.035,
      { col: '#2f3a38', mat: MAT.metal, n: 6, ink: { gap: 0.1 }, paint: null },
    );
    on(mk, M.all(M.at(x, H + 0.5, 1.74), M.rx(0.45)), () => {
      mk.turned(
        0,
        0,
        0,
        [
          [-0.12, 0.3],
          [0, 0.24],
          [0.12, 0.1],
          [0.18, 0.05],
        ],
        { col: '#2f5a50', mat: MAT.metal, n: 14, cap: false, ink: { gap: 0.04 }, paint: null },
      );
      mk.turned(
        0,
        0,
        0,
        [
          [-0.1, 0.1],
          [-0.02, 0.11],
          [0.06, 0.06],
        ],
        { col: '#f3e6b8', mat: MAT.lit, n: 9, ink: null, paint: null },
      );
    });
  }
  return { half, H };
}

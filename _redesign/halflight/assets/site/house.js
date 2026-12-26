/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A house front in the square: bricks, windows, doors, roof tiles, and the rooms you can see into.
import { M, add, unit, TAU, PI } from './gl.js';
import { MAT, sketch, round, hex } from './make.js';

export const X = [1, 0, 0],
  Y = [0, 1, 0],
  Z = [0, 0, 1];
export const FRAME = {
  hall: M.one(),
  west: M.mul(M.at(-13, 0, 11.8), M.ry(PI / 2)),
  east: M.mul(M.at(13, 0, 3), M.ry(-PI / 2)),
  stand: M.mul(M.at(-10.2, 0, 3.85), M.ry(0.36)),
};
export const on = (mk, m, f) => {
  const was = mk.m;
  mk.m = was ? M.mul(was, m) : m;
  f();
  mk.m = was;
};

export const dado = (c) => {
  c = hex(c);
  const low = [c[0] * 0.66, c[1] * 0.4, c[2] * 0.33];
  return (x, y) => (y < 1.22 ? low : c);
};
// where the plaster has come off, the same bricks in pencil
export function bricks(mk, x0, w, h, uvx, at, skip) {
  for (let j = 0; j * 0.078 < h; j++)
    for (let x = 0; x < w; x += 0.24) {
      const y = (j + 0.5) * 0.078,
        U = x + uvx,
        i = Math.floor(U / 0.24 + (j % 2) * 0.5),
        X0 = (i - (j % 2) * 0.5) * 0.24 - uvx,
        c = X0 + 0.12;
      if ((skip && skip(c + x0, y)) || at(c + uvx, y) < 0.668 || c < 0 || c > w) continue;
      const a = c + x0 - 0.11,
        b = c + x0 + 0.11,
        r = mk.r();
      if (r < 0.8)
        mk.line([a, y - 0.036, 0], [c + x0, y - 0.034 + r * 0.004, 0], [b, y - 0.036, 0], Z, {
          wide: 1.2,
          kind: 1,
        });
      if (r > 0.25) mk.line([b, y - 0.036, 0], [b + 0.003, y, 0], [b, y + 0.036, 0], Z, { wide: 1, kind: 1 });
      if (r > 0.7)
        for (let k = 0; k < 3; k++)
          mk.line(
            [a + 0.04 + k * 0.06, y - 0.02, 0],
            [a + 0.06 + k * 0.06, y, 0],
            [a + 0.07 + k * 0.06, y + 0.025, 0],
            Z,
            { wide: 0.9, kind: 0, dark: 0, tone: 0.6 },
          );
    }
}
// what is behind the walls. You only see it by moonlight, white on blue
export const ROOMS = [
  [
    [
      [0, 0],
      [0, 0.3],
      [0.3, 0.3],
      [0.3, 0.6],
      [0.6, 0.6],
      [0.6, 0.9],
      [0.9, 0.9],
      [0.9, 1.2],
      [1.2, 1.2],
      [1.2, 1.5],
      [1.5, 1.5],
    ],
    [
      [0, 0.8],
      [1.5, 2.3],
    ],
    [
      [0, 0.3],
      [0, 0.8],
    ],
    [
      [0.6, 0.9],
      [0.6, 1.4],
    ],
    [
      [1.2, 1.5],
      [1.2, 2],
    ],
  ],
  [
    [
      [0, 0],
      [0, 0.9],
    ],
    [
      [0, 0.35],
      [1.7, 0.35],
      [1.7, 0],
    ],
    round(0.35, 0.62, 0.15),
    [
      [0.5, 0.55],
      [0.9, 0.82],
      [1.3, 0.7],
      [1.6, 0.45],
    ],
    [
      [0.55, 1.1],
      [0.68, 1.1],
      [0.55, 0.98],
      [0.68, 0.98],
    ],
    [
      [0.8, 1.3],
      [1, 1.3],
      [0.8, 1.12],
      [1, 1.12],
    ],
  ],
  [
    [
      [0, 0.7],
      [1.5, 0.7],
    ],
    [
      [0.15, 0.7],
      [0.15, 0],
    ],
    [
      [1.35, 0.7],
      [1.35, 0],
    ],
    round(0.75, 1.02, 0.16, 0.1, 10),
    [
      [0.75, 0.92],
      [0.75, 0.7],
    ],
    [
      [-0.4, 0],
      [-0.4, 0.45],
      [-0.05, 0.45],
    ],
    [
      [-0.4, 0.45],
      [-0.45, 0.95],
    ],
    round(-0.3, 1.2, 0.13),
    [
      [-0.3, 1.07],
      [-0.34, 0.7],
      [-0.3, 0.48],
      [0.02, 0.48],
      [0.05, 0],
    ],
    [
      [-0.32, 0.95],
      [0, 0.78],
      [0.25, 0.8],
    ],
  ],
  [
    [
      [0, 0],
      [0, 1.8],
      [1.1, 1.8],
      [1.1, 0],
    ],
    [
      [0, 0.45],
      [1.1, 0.45],
    ],
    [
      [0, 0.9],
      [1.1, 0.9],
    ],
    [
      [0, 1.35],
      [1.1, 1.35],
    ],
    [
      [0.15, 0.45],
      [0.15, 0.8],
      [0.25, 0.8],
      [0.25, 0.45],
    ],
    [
      [0.35, 0.45],
      [0.35, 0.75],
      [0.42, 0.75],
      [0.42, 0.45],
    ],
    [
      [0.6, 0.9],
      [0.72, 1.25],
      [0.8, 1.22],
      [0.7, 0.9],
    ],
    [
      [0.2, 1.35],
      [0.2, 1.68],
      [0.32, 1.68],
      [0.32, 1.35],
    ],
    round(0.8, 1.5, 0.13),
  ],
  [
    [
      [0, 0],
      [0, 0.9],
      [0.35, 0.9],
      [0.35, 0.6],
      [1.3, 0.6],
      [1.3, 0],
    ],
    [
      [0.35, 0.52],
      [1.3, 0.52],
    ],
    [
      [0.1, 0.9],
      [0.1, 1.5],
      [1.25, 1.5],
      [1.25, 0.6],
    ],
    [
      [1.6, 0],
      [1.6, 0.42],
      [2.1, 0.42],
      [2.1, 0],
    ],
    round(1.82, 1.18, 0.13),
    [
      [1.82, 1.05],
      [1.88, 0.7],
      [1.85, 0.45],
    ],
    [
      [1.84, 0.95],
      [1.5, 0.72],
      [1.2, 0.68],
    ],
  ],
  [
    [
      [0, 0.5],
      [0.1, 0.1],
      [1.5, 0.1],
      [1.6, 0.5],
      [0, 0.5],
    ],
    [
      [0.1, 0.1],
      [0.05, 0],
    ],
    [
      [1.5, 0.1],
      [1.55, 0],
    ],
    round(0.3, 0.72, 0.14),
    [
      [1.35, 0.5],
      [1.4, 0.62],
      [1.5, 0.6],
    ],
    round(0.6, 0.78, 0.06),
    round(0.8, 0.92, 0.08),
    round(1.05, 1.1, 0.05),
    [
      [1.6, 0.5],
      [1.75, 0.85],
      [1.6, 0.9],
    ],
  ],
];
const LEAF_BOX = (mk, lv, x, y, w, n = 40) => {
  for (let i = 0; i < n; i++) {
    const p = [x + mk.r() * w, y + mk.r() * 0.22, 0.1 + mk.r() * 0.16],
      a = mk.r() * TAU,
      q = mk.m ? M.point(mk.m, p) : p,
      N = unit([Math.cos(a) * 0.6, 0.7, 0.6]),
      D = unit([Math.sin(a), 0.4, Math.cos(a)]);
    lv.add(
      q,
      mk.m ? M.turn(mk.m, N) : N,
      mk.m ? M.turn(mk.m, D) : D,
      0.05 + mk.r() * 0.04,
      mk.r(),
      mk.r() * 0.5,
      mk.r() * 0.9,
    );
    if (i % 3 === 0)
      mk.turned(
        p[0],
        p[1] + 0.05,
        p[2] + 0.03,
        [
          [-0.02, 0.012],
          [0.015, 0.034],
          [0.04, 0.012],
        ],
        {
          col: ['#c8322a', '#d9527a', '#c8322a'][((i % 9) / 3) | 0],
          mat: MAT.cloth,
          n: 6,
          ink: null,
          paint: { size: 0.06 },
        },
      );
  }
};
function shutter(mk, x, y, w, h, col) {
  mk.box(x, y, 0.02, w, h, 0.035, {
    col,
    mat: MAT.wood,
    sides: 'flr',
    ink: { gap: 0.05, layers: 1 },
    cell: 9,
    wide: 1.4,
    paint: { size: 0.2 },
  });
  const n = Math.round(h / 0.085);
  for (let i = 1; i < n - 1; i++) {
    const yy = y + (i / n) * h;
    mk.flat([x + 0.045, yy, 0.062], X, unit([0, 1, 0.35]), w - 0.09, (h / n) * 0.92, {
      col,
      mat: MAT.wood,
      cell: 9,
      ink: null,
      lines: false,
      paint: null,
    });
    mk.line([x + 0.045, yy, 0.075], [x + w / 2, yy + 0.003, 0.075], [x + w - 0.045, yy, 0.075], Z, {
      wide: 1,
      kind: 0,
      dark: 0.05,
      tone: 0.6,
    });
  }
}
export function win(
  mk,
  lv,
  x,
  y,
  w,
  h,
  {
    frame = '#efe6d2',
    shut = null,
    box = false,
    sill = true,
    deep = 0.17,
    bars = [2, 3],
    wall = '#d8c4a0',
    lintel = true,
  } = {},
) {
  const r = {
    col: wall,
    mat: MAT.plain,
    cell: 9,
    ink: { gap: 0.05, long: 0.3, patch: 0.3, layers: 2 },
    edges: '',
    paint: { size: 0.2 },
    dark: 0.2,
  };
  mk.flat([x, y, 0], [0, 0, -1], Y, deep, h, r);
  mk.flat([x + w, y, -deep], Z, Y, deep, h, r);
  mk.flat([x, y + h, 0], X, [0, 0, -1], w, deep, { ...r, dark: 0.35 });
  mk.flat([x, y, -deep], X, Z, w, deep, r);
  mk.flat([x, y, -deep], X, Y, w, h, {
    col: '#33404a',
    mat: MAT.glass,
    cell: 9,
    edges: '',
    ink: { gap: 0.05, long: 0.7, patch: 0.6, layers: 2, lean: 0.8 },
    dark: 0.22,
    paint: { size: 0.34, lean: 0.9 },
  });
  const f = 0.05,
    b = {
      col: frame,
      mat: MAT.wood,
      sides: 'flrtu',
      ink: null,
      cell: 9,
      wide: 1.1,
      paint: { size: 0.12, layers: 1 },
    };
  mk.box(x, y, -deep, f, h, 0.05, b);
  mk.box(x + w - f, y, -deep, f, h, 0.05, b);
  mk.box(x, y, -deep, w, f, 0.05, b);
  mk.box(x, y + h - f, -deep, w, f, 0.05, b);
  for (let i = 1; i < bars[0]; i++) mk.box(x + (w * i) / bars[0] - 0.02, y, -deep, 0.04, h, 0.035, b);
  for (let j = 1; j < bars[1]; j++) mk.box(x, y + (h * j) / bars[1] - 0.015, -deep, w, 0.03, 0.035, b);
  if (sill)
    mk.box(x - 0.1, y - 0.1, 0, w + 0.2, 0.1, 0.16, {
      col: '#d9cdb4',
      mat: MAT.stone,
      cell: 9,
      sides: 'flrtu',
    });
  if (lintel)
    mk.box(x - 0.08, y + h, 0, w + 0.16, 0.16, 0.05, {
      col: '#d9cdb4',
      mat: MAT.stone,
      cell: 9,
      sides: 'flru',
    });
  if (shut) {
    shutter(mk, x - w / 2 - 0.06, y, w / 2, h, shut);
    shutter(mk, x + w + 0.06, y, w / 2, h, shut);
  }
  if (box) {
    mk.box(x, y, 0.02, w, 0.2, 0.22, { col: '#8a4a30', mat: MAT.wood, cell: 9 });
    LEAF_BOX(mk, lv, x, y + 0.16, w);
  }
}
export function door(mk, x, w, h, col, wall) {
  const d = 0.28,
    r = {
      col: wall,
      mat: MAT.plain,
      cell: 9,
      ink: { gap: 0.05, long: 0.3, patch: 0.3 },
      edges: '',
      dark: 0.2,
      paint: { size: 0.2 },
    };
  mk.flat([x, 0, 0], [0, 0, -1], Y, d, h, r);
  mk.flat([x + w, 0, -d], Z, Y, d, h, r);
  mk.flat([x, h, 0], X, [0, 0, -1], w, d, r);
  mk.flat([x, 0, -d], X, Y, w, h, { col, mat: MAT.wood, cell: 9, dark: 0.12, paint: { size: 0.3 } });
  for (const s of [0, 1])
    for (const [y0, hh] of [
      [0.2, 0.62],
      [0.98, h - 1.2],
    ])
      mk.box(x + 0.12 + s * (w / 2 - 0.02), y0, -d, w / 2 - 0.22, hh, 0.035, {
        col,
        mat: MAT.wood,
        cell: 9,
        sides: 'flrt',
        ink: null,
        wide: 1.3,
        paint: { size: 0.18 },
      });
  mk.turned(
    x + w / 2 + 0.1,
    1.02,
    -d + 0.07,
    [
      [-0.03, 0.01],
      [0, 0.035],
      [0.03, 0.01],
    ],
    { col: '#c9a24a', mat: MAT.metal, n: 8, ink: null, paint: { size: 0.06 } },
  );
  mk.box(x - 0.16, 0, 0, 0.16, h + 0.16, 0.06, { col: '#d9cdb4', mat: MAT.stone, sides: 'flr', cell: 9 });
  mk.box(x + w, 0, 0, 0.16, h + 0.16, 0.06, { col: '#d9cdb4', mat: MAT.stone, sides: 'flr', cell: 9 });
  mk.box(x - 0.22, h + 0.0, 0, w + 0.44, 0.22, 0.1, { col: '#d9cdb4', mat: MAT.stone, cell: 9 });
  mk.box(x - 0.2, -0.02, 0, w + 0.4, 0.14, 0.42, { col: '#bfb49c', mat: MAT.stone, cell: 9 });
}
// rows of clay tiles, one over the other like scales, down a slope that comes towards you
function tiles(mk, w, h, rise, d, col, near) {
  const over = 0.42,
    L = Math.hypot(rise, d + over),
    up = unit([0, rise, -(d + over)]),
    n = unit([0, d + over, rise]),
    o = [-0.12, h - 0.02, over],
    W = w + 0.24;
  mk.flat(o, X, up, W, L, {
    col,
    mat: MAT.tile,
    cell: 3,
    ink: near ? { gap: 0.16, long: 0.5, layers: 1 } : {},
    dark: 0.15,
    paint: { size: 0.4, lean: 1.55, swing: 0.15 },
  });
  mk.box(-0.12, h - 0.16, over - 0.06, W, 0.1, 0.08, {
    col: '#7d6a55',
    mat: MAT.metal,
    cell: 9,
    sides: 'flru',
  });
  if (!near) return;
  const g = 0.25,
    m = Math.round(W / g),
    rows = Math.round(L / 0.42);
  for (let i = 0; i < m; i++) {
    const x = -0.12 + ((i + 0.5) * W) / m,
      R = [];
    for (let j = 0; j < rows; j++)
      for (const e of [0, 1])
        R.push({
          p: add(add(add(o, X, x + 0.12), up, ((j + e * 0.985) / rows) * L), n, 0.012 + (e ? 0 : 0.022)),
          x: g * 0.36 * (e ? 0.86 : 1),
          z: 0.075 * (e ? 0.9 : 1),
          f: n,
          s: X,
        });
    const c = hex(col).map((v) => v * (0.82 + mk.r() * 0.3));
    mk.loft(R, {
      col: c.map((v) => Math.min(255, v)),
      mat: MAT.tile,
      n: 4,
      from: 0,
      to: PI,
      cap: false,
      ink: null,
      paint: null,
    });
    for (let j = 0; j < rows; j++) {
      const p = R[j * 2],
        P = (a) => add(add(p.p, X, Math.cos(a) * p.x), n, Math.sin(a) * p.z);
      mk.line(P(0), P(PI / 2), P(PI), n, { wide: 1.3, kind: 1 });
      if (mk.r() < 0.3)
        mk.line(add(p.p, X, p.x), add(add(p.p, up, 0.2), X, p.x), add(add(p.p, up, 0.4), X, p.x * 0.9), n, {
          wide: 1,
          kind: 0,
          dark: 0.1,
          tone: 0.6,
        });
    }
  }
}
// a house: w along the street, h to the eaves
export function house(
  mk,
  lv,
  m,
  {
    w,
    h,
    d = 7,
    col,
    roof = '#b4593a',
    rise = 1.9,
    wins = [],
    holes = [],
    shut,
    frame,
    near = true,
    doorAt = null,
    doorCol = '#4d6358',
    side = 'lr',
    rooms = true,
    band = true,
    gap = 0.125,
  },
) {
  on(mk, m, () => {
    mk.block(0, 0, -d, w, h, d);
    if (rooms) {
      let i = (mk.r() * 6) | 0;
      for (let y = 0.25; y < h - 2; y += 2.9)
        for (let x = 0.5; x < w - 2.2; x += 2.7)
          sketch(mk, [x, y, 0], X, Y, ROOMS[i++ % ROOMS.length], { kind: 2, wide: 1.9 });
    }
    const H = [...holes, ...wins.map((q) => [q.x, q.y, q.w, q.h])];
    if (doorAt) H.push([doorAt[0], 0, doorAt[1], doorAt[2]]);
    const ux = (h * 7) % 11;
    if (near)
      bricks(mk, 0, w, h - 0.4, ux, mk.worn, (x, y) =>
        H.some((q) => x > q[0] - 0.1 && x < q[0] + q[2] + 0.1 && y > q[1] - 0.1 && y < q[1] + q[3] + 0.15),
      );
    mk.flat([0, 0, 0], X, Y, w, h, {
      col,
      mat: MAT.plaster,
      holes: H,
      uv: [ux, 0],
      cell: near ? 1 : 3,
      paint: { size: near ? 0.6 : 0.9, swing: 0.3, tint: dado(col) },
      ink: near ? { gap, fine: false } : { layers: 2, gap: 0.32, long: 1.5, fine: false },
    });
    for (const s of side)
      mk.flat(s === 'l' ? [0, 0, -d] : [w, 0, 0], s === 'l' ? Z : [0, 0, -1], Y, d, h, {
        col,
        mat: MAT.plaster,
        cell: 3,
        ink: { layers: 2, gap: near ? 0.24 : 0.32, long: 1.3, fine: false },
        paint: null,
      });
    for (const s of side) {
      const x = s === 'l' ? 0 : w,
        N = [s === 'l' ? -1 : 1, 0, 0];
      mk.poly(
        s === 'l'
          ? [
              [x, h, -d],
              [x, h, 0],
              [x, h + rise, -d / 2],
            ]
          : [
              [x, h, 0],
              [x, h, -d],
              [x, h + rise, -d / 2],
            ],
        N,
        { col, mat: MAT.plaster, uv: (p) => [p[2], p[1]] },
      );
    }
    for (const q of wins) win(mk, lv, q.x, q.y, q.w, q.h, { shut, frame, wall: col, ...q });
    if (doorAt) door(mk, ...doorAt, doorCol, col);
    if (band)
      mk.box(-0.03, h - 0.34, 0, w + 0.06, 0.16, 0.12, {
        col: '#d9cdb4',
        mat: MAT.stone,
        cell: 4,
        sides: 'flru',
      });
    tiles(mk, w, h, rise, d / 2, roof, near);
    mk.flat(
      [w + 0.12, h - 0.02, -d - 0.4],
      [-1, 0, 0],
      unit([0, rise, d / 2 + 0.4]),
      w + 0.24,
      Math.hypot(rise, d / 2 + 0.4),
      { col: roof, mat: MAT.tile, cell: 4, ink: null },
    );
    if (near) {
      mk.pipe(
        [
          [w - 0.15, 0.1, 0.1],
          [w - 0.15, h - 0.2, 0.1],
        ],
        0.045,
        { col: '#7d6a55', mat: MAT.metal, n: 7 },
      );
      on(mk, M.at(w * 0.7, h + rise * 0.55, -d * 0.32), () =>
        mk
          .box(0, 0, 0, 0.7, 1.3, 0.55, { col: '#a86a4e', mat: MAT.plain })
          .box(-0.06, 1.3, -0.06, 0.82, 0.12, 0.67, { col: '#8f8573', mat: MAT.stone }),
      );
    }
  });
}

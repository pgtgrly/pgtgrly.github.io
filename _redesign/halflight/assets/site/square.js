// The square itself: a long wall with a name in it, a workshop, a café, a news stand, trees and lamps.
import { M, add, unit, clamp, noise, TAU, PI, smooth } from './gl.js';
import { MAT, letters, sketch, round, hex } from './make.js';
import { tree } from './tree.js';
import { drawSetts } from './ground.js';
import { carve, drawName, paintName, inside } from './name.js';
const X = [1, 0, 0],
  Y = [0, 1, 0],
  Z = [0, 0, 1];
export const FRAME = {
  hall: M.one(),
  west: M.mul(M.at(-13, 0, 11.8), M.ry(PI / 2)),
  east: M.mul(M.at(13, 0, 3), M.ry(-PI / 2)),
  stand: M.mul(M.at(-10.2, 0, 3.85), M.ry(0.36)),
};
const on = (mk, m, f) => {
  const was = mk.m;
  mk.m = was ? M.mul(was, m) : m;
  f();
  mk.m = was;
};

const dado = (c) => {
  c = hex(c);
  const low = [c[0] * 0.66, c[1] * 0.4, c[2] * 0.33];
  return (x, y) => (y < 1.22 ? low : c);
};
// where the plaster has come off, the same bricks in pencil
function bricks(mk, x0, w, h, uvx, at, skip) {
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
const ROOMS = [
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
function door(mk, x, w, h, col, wall) {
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

export function square(mk, lv, o) {
  const { lines, tall, wide, rows, studio } = o;
  mk.solid([-60, -1, -60], [60, 0, 60]);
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
  // the houses all round
  const west = FRAME.west,
    east = FRAME.east,
    W = (x, y, w = 1.05, h = 1.55, e = {}) => ({ x, y, w, h, ...e });
  const sx = tall ? 0 : 4.15,
    sw = tall ? 8.6 : 4.0;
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
  for (const [x, z, w, h] of [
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
  // the news stand
  on(mk, FRAME.stand, () => {
    mk.block(0, 0, -2, 4.5, 2.9, 2);
    const g = '#2f5a50';
    mk.flat([0, 0, 0], X, Y, 4.5, 2.95, {
      col: g,
      mat: MAT.wood,
      holes: [[3.3, 1.05, 1.0, 1.25]],
      cell: 1,
      paint: { size: 0.4 },
    });
    for (const s of [0, 1])
      mk.flat(s ? [4.5, 0, 0] : [0, 0, -2], s ? [0, 0, -1] : Z, Y, 2, 2.95, {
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
      .box(0.02, 2.72, 0, 3.1, 0.06, 0.1, { col: '#24483f', mat: MAT.wood, cell: 9 })
      .box(-0.02, 0, 0, 0.1, 2.95, 0.08, { col: '#24483f', mat: MAT.wood, cell: 9 })
      .box(3.1, 0, 0, 0.1, 2.95, 0.08, { col: '#24483f', mat: MAT.wood, cell: 9 })
      .box(4.42, 0, 0, 0.1, 2.95, 0.08, { col: '#24483f', mat: MAT.wood, cell: 9 });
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
      mk.edge([-0.25 + (i * 5) / 12, 2.93, 0.5], [-0.25 + (i * 5) / 12, 3.76, -0.98], unit([0, 1.5, 0.85]), {
        twice: false,
        wide: 1.4,
      });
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
  // the ground
  mk.flat([-34, 0, 34], X, [0, 0, -1], 68, 60, {
    col: '#94897a',
    mat: MAT.sett,
    cell: 1.5,
    ink: null,
    edges: '',
    dabs: false,
  });
  mk.paint([-13, 0, 24], X, [0, 0, -1], 26, 24, hex('#94897a'), {
    mat: MAT.sett,
    size: 0.8,
    lean: 0.1,
    swing: 0.3,
    layers: 2,
  });
  drawSetts(mk, rows, -13, 0.02, 13, 24, (x, z) => {
    let t = noise(x * 0.35, z * 0.4, 3) * 1.5 - 0.42;
    t += 0.5 * smooth(1.2, 0.1, z) + 0.35 * smooth(11.6, 12.8, Math.abs(x));
    for (const [a, b] of tr) t += 0.6 * smooth(2.2, 0.8, Math.hypot(x - a, z - b));
    return clamp(t);
  });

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

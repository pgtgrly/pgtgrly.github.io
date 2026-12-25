// The square itself: a long wall with a name in it, a workshop, a café, a news stand, trees and lamps.
import { M, unit, clamp, noise, TAU, PI, smooth } from './gl.js';
import { MAT, letters, sketch, round, hex } from './make.js';
import { tree } from './tree.js';
import { drawSetts } from './ground.js';
import { carve, drawName, paintName, inside } from './name.js';
import { X, Y, Z, FRAME, on, dado, bricks, ROOMS, win, door, house } from './house.js';
import { lantern, chair, table } from './props.js';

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

/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The first line of the map, walked from left to right. Every room is a stroke of a letter and the doors between them are small. */
import { LT, TINT as T } from './pal.js';
import { wall as W, floor as F, drawers, tapes, seats, drape, lock, plush, parquet } from './signs.js';
import { at, strip, leg, ONE } from './ground.js';
export function pranav({ M, lamp, lampAbove, slime, crate, doorway, hidden, doors, things, signs }) {
  /* ---------- P: the boiler house. Brick, slime, and a yard you can see the sky from ---------- */
  const P = at(0, 0),
    brick = {
      f: 0,
      c: 208,
      fs: F('tile'),
      cs: F('roof'),
      light: 11,
      wall: W('brick'),
      up: W('brick'),
      lo: W('brick'),
    };
  const p1 = M.room(
      P([
        [0, 506],
        [176, 506],
        [176, 960],
        [0, 960],
      ]),
      brick,
    ),
    p2 = M.room(
      P([
        [0, 330],
        [176, 330],
        [176, 506],
        [0, 506],
      ]),
      { ...brick, light: 13 },
    );
  M.room(
    P([
      [0, 176],
      [176, 176],
      [176, 330],
      [0, 330],
    ]),
    { ...brick, light: 14 },
  );
  const p4 = M.room(
    P([
      [0, 0],
      [176, 0],
      [176, 176],
      [0, 176],
    ]),
    { ...brick, wall: W('cool') },
  );
  M.room(
    P([
      [176, 0],
      [444, 0],
      [444, 176],
      [176, 176],
    ]),
    { ...brick, wall: W('cool') },
  );
  M.room(
    P([
      [444, 0],
      [620, 0],
      [620, 176],
      [444, 176],
    ]),
    { ...brick, wall: W('rack') },
  );
  M.room(
    P([
      [444, 176],
      [620, 176],
      [620, 330],
      [444, 330],
    ]),
    { ...brick, wall: W('rack'), light: 13 },
  );
  M.room(
    P([
      [444, 330],
      [620, 330],
      [620, 506],
      [444, 506],
    ]),
    { ...brick, wall: W('rack') },
  );
  const p9 = M.room(
    P([
      [176, 330],
      [444, 330],
      [444, 506],
      [176, 506],
    ]),
    brick,
  );
  M.room(
    P([
      [176, 176],
      [444, 176],
      [444, 330],
      [176, 330],
    ]),
    {
      f: 40,
      c: 190,
      fs: F('slab'),
      cs: null,
      light: 22,
      wall: W('stone'),
      lo: W('cool'),
      up: W('stone'),
      yard: true,
    },
  );
  {
    const S = strip(P([[88, 960]])[0], P([[88, 0]])[0]);
    slime(p1, S.box(60, -96, 460, 58));
    lampAbove(p1, S, 150, 26);
    lampAbove(p1, S, 390, 26);
    for (const a of [120, 330, 520]) M.block(S.oct(a, 78, 13), p1, W('post'));
    lampAbove(p2, S, 620, 0, 80);
    const c = S.P(1090, 0);
    lamp(c[0], c[1], 120, 280, 20, T.cobalt);
    crate(p4, S.box(1086, -86, 44, 44), 44, W('iron'));
    crate(p4, S.box(1140, -90, 40, 60), 72, W('iron'));
    const q = P([[532, 90]])[0];
    lamp(q[0], q[1], 130, 280, 24, T.sodium);
    const e = P([[310, 250]])[0];
    lamp(e[0], e[1], 150, 420, 12, T.sodium);
    const g = P([[310, 420]])[0];
    lamp(g[0], g[1], 130, 240, 22, T.red);
    slime(
      p9,
      P([
        [200, 440],
        [420, 440],
        [420, 490],
        [200, 490],
      ]),
    );
  }
  things.push(
    ['leak', 88, 560, 0],
    ['fork', 70, 430, 0],
    ['fork', 110, 250, 0],
    ['watchdog', 300, 90, 0],
    ['orphan', 540, 60, 0],
  );
  /* ---------- R: the coolers ---------- */
  const R = at(684, 0),
    cool = {
      f: 0,
      c: 176,
      fs: F('grate'),
      cs: F('roof'),
      light: 11,
      tint: T.cobalt,
      wall: W('cool'),
      up: W('cool'),
      lo: W('step'),
    };
  {
    const [a, b, c, d] = [...P([[620, 215]]), ...R([[0, 215]]), ...R([[0, 290]]), ...P([[620, 290]])];
    doorway(a, b, c, d, { f: 0 });
  }
  M.room(
    R([
      [0, 0],
      [176, 0],
      [176, 176],
      [0, 176],
    ]),
    cool,
  );
  M.room(
    R([
      [0, 176],
      [176, 176],
      [176, 330],
      [0, 330],
    ]),
    { ...cool, light: 13 },
  );
  M.room(
    R([
      [0, 330],
      [176, 330],
      [176, 506],
      [0, 506],
    ]),
    cool,
  );
  M.room(
    R([
      [0, 520],
      [176, 520],
      [176, 960],
      [0, 960],
    ]),
    { ...cool, c: 128, light: 13, tint: T.sodium, wall: W('brick'), up: W('brick'), fs: parquet() },
  );
  hidden(
    R([
      [0, 506],
      [176, 506],
      [176, 520],
      [0, 520],
    ]),
    { ...cool, wall: W('cool') },
    'coffee',
  );
  M.room(
    R([
      [176, 0],
      [444, 0],
      [444, 176],
      [176, 176],
    ]),
    cool,
  );
  M.room(
    R([
      [444, 0],
      [620, 0],
      [620, 176],
      [444, 176],
    ]),
    cool,
  );
  M.room(
    R([
      [444, 176],
      [620, 176],
      [620, 330],
      [444, 330],
    ]),
    cool,
  );
  M.room(
    R([
      [444, 330],
      [620, 330],
      [620, 506],
      [440, 506],
    ]),
    cool,
  );
  M.room(
    R([
      [176, 330],
      [444, 330],
      [440, 506],
      [250, 506],
      [176, 506],
    ]),
    { ...cool, light: 13 },
  );
  const r10 = M.room(
    R([
      [250, 506],
      [440, 506],
      [640, 960],
      [430, 960],
    ]),
    { ...cool, f: -16, wall: W('rack'), light: 10 },
  );
  M.room(
    R([
      [176, 176],
      [444, 176],
      [444, 330],
      [176, 330],
    ]),
    {
      f: 36,
      c: 150,
      fs: F('slime0'),
      cs: null,
      light: 22,
      tint: T.toxic,
      wall: W('stone'),
      lo: W('stone'),
      up: W('stone'),
      yard: true,
      slime: true,
    },
  );
  {
    const q = R([
      [88, 250],
      [310, 420],
      [430, 690],
      [520, 880],
      [88, 760],
      [310, 90],
      [532, 250],
    ]);
    lamp(...q[0], 120, 280, 24, T.sodium);
    lamp(...q[1], 120, 300, 24, T.cobalt);
    lamp(...q[2], 110, 260, 24, T.toxic);
    lamp(...q[3], 110, 240, 24, T.sodium);
    lamp(...q[5], 100, 300, 18, T.cobalt);
    lamp(...q[6], 100, 260, 18, T.cobalt);
    lamp(...R([[88, 700]])[0], 100, 360, 30, T.sodium);
    const S = strip(R([[345, 506]])[0], R([[535, 960]])[0]);
    for (const a of [120, 300, 480]) for (const c of [-74, 74]) M.block(S.oct(a, c, 12), r10, W('post'));
  }
  things.push(
    ['zombie', 684 + 100, 400, 0],
    ['fork', 684 + 330, 420, 0],
    ['zombie', 684 + 460, 760, 0],
    ['table', 684 + 88, 740, 0],
    ['resting', 684 + 136, 700, 0],
    ['leak', 684 + 532, 420, 0],
  );
  /* ---------- A: the index hall. You come in high up and look out over it ---------- */
  const A = at(1388, 0),
    hall = {
      f: 0,
      c: 330,
      fs: parquet(),
      cs: F('roof'),
      light: 12,
      wall: drawers(),
      up: drawers(),
      lo: drawers(),
    };
  {
    const [a, d] = R([
        [600.4, 870],
        [629, 935],
      ]),
      [b, c] = A([
        [27.2, 870],
        [7.55, 935],
      ]);
    doorway(a, b, c, d, { f: 0, f0: -16, f1: 72 });
  }
  // the left leg from its foot up: a gallery, stairs, the floor of the hall
  M.room(A(leg(960, 790)), { ...hall, f: 72, fs: F('grate'), lo: W('step') });
  for (let i = 0; i < 6; i++)
    M.room(A(leg(790 - i * 15, 775 - i * 15)), { ...hall, f: 60 - i * 12, fs: F('grate'), lo: W('step') });
  M.room(A(leg(700, 600)), hall);
  const a3 = M.room(A(leg(600, 331)), hall),
    a4 = M.room(
      A([
        [190, 331],
        [380, 331],
        [570, 331],
        [470, 0],
        [290, 0],
      ]),
      { ...hall, light: 14 },
    );
  M.room(A(leg(331, 600, false)), hall);
  const a6 = M.room(A(leg(600, 760, false)), hall);
  M.room(A(leg(760, 960, false)), { ...hall, c: 180, wall: tapes(), up: drawers(), light: 11 });
  M.room(
    A([
      [298.75, 600],
      [461.25, 600],
      [509.6, 760],
      [250.4, 760],
    ]),
    { ...hall, c: 200, light: 13 },
  );
  M.room(
    A([
      [380, 331],
      [461.25, 600],
      [298.75, 600],
    ]),
    {
      f: 48,
      c: 330,
      fs: F('slab'),
      cs: null,
      light: 22,
      wall: W('stone'),
      lo: drawers(),
      up: drawers(),
      yard: true,
    },
  );
  {
    const S = strip(A([[95, 960]])[0], A([[385, 0]])[0]);
    signs.job = { S, a: 560, room: a3 };
    for (const [a, c] of [
      [210, 0],
      [420, 0],
      [720, 0],
      [900, 0],
    ])
      lamp(...S.P(a, c), 190, 330, 27, T.sodium);
    for (const a of [560, 660, 760]) crate(a3, S.box(a, a % 200 ? 58 : -100, 60, 42), 52, drawers());
    lampAbove(a4, S, 980, 0, 90, 60);
    const S2 = strip(A([[380, 100]])[0], A([[665, 960]])[0]);
    for (const a of [420, 620, 800, 960]) lamp(...S2.P(a, 0), 150, 280, 24, a > 700 ? T.red : T.sodium);
    things.push(['glass', 1388 + 330, 330, 150]);
    for (const a of [720]) crate(a6, S2.box(a, 40, 50, 50), 46, drawers());
  }
  things.push(
    ['zombie', 1388 + 190, 560, 0],
    ['racer0', 1388 + 250, 430, 0],
    ['racer1', 1388 + 300, 420, 0],
    ['fork', 1388 + 236, 500, 0],
    ['orphan', 1388 + 262, 470, 0],
    ['orphan', 1388 + 330, 330, 0],
    ['racer0', 1388 + 176, 480, 0],
    ['zombie', 1388 + 350, 300, 0],
    ['fork', 1388 + 560, 620, 0],
    ['zombie', 1388 + 640, 860, 0],
    ['orphan', 1388 + 380, 120, 0],
    ['watchdog', 1388 + 380, 220, 0],
  );
  /* ---------- N: the theatre, then the long cable run down to the pumps ---------- */
  const N = at(2212, 0),
    house = { f: 0, c: 250, fs: plush(), cs: F('roof'), light: 9, wall: drape(), up: drape(), lo: W('step') };
  {
    const [a, d] = A([
        [732.8, 870],
        [752.4, 935],
      ]),
      [b, c] = N([
        [0, 870],
        [0, 935],
      ]);
    doorway(a, b, c, d, { f: 40, f0: 0, f1: 60 });
  }
  // the floor falls toward the stage, a step at a time, with a row of seats either side of the aisle on each
  const rake = [
    [960, 790, 60],
    [790, 730, 50],
    [730, 670, 40],
    [670, 610, 30],
    [610, 550, 20],
    [550, 490, 10],
    [490, 290, 0],
  ];
  const rows = rake.map(([a, b, f]) =>
    M.room(
      N([
        [0, b],
        [176, b],
        [176, a],
        [0, a],
      ]),
      { ...house, f },
    ),
  );
  rows.slice(1, 6).forEach((r, i) => {
    const y = rake[i + 1][1] + 22;
    for (const x of [
      [8, 66],
      [110, 168],
    ])
      crate(
        r,
        N([
          [x[0], y],
          [x[1], y],
          [x[1], y + 15],
          [x[0], y + 15],
        ]),
        32,
        seats(),
      );
  });
  M.room(
    N([
      [0, 170],
      [176, 170],
      [176, 290],
      [0, 290],
    ]),
    { ...house, c: 250, light: 13 },
  );
  const stage = M.room(
    N([
      [0, 70],
      [176, 70],
      [176, 170],
      [0, 170],
    ]),
    { ...house, f: 26, fs: parquet(), light: 17, lo: W('step') },
  );
  const KEY = [
    ['cobalt', LT.blue],
    ['brick', LT.red],
    ['gold', LT.amber],
  ];
  KEY.forEach(([n, l], i) => {
    const x = 14 + i * 52;
    const o = { ...house, f: 26, c: 26 + 78, fs: F('grate'), wall: W('iron'), up: lock(n, l), light: 18 };
    const leaf = M.room(
      N([
        [x, 62],
        [x + 44, 62],
        [x + 44, 70],
        [x, 70],
      ]),
      { ...o, c: 26, top: 100, door: true, key: n },
    );
    doors.push({ room: leaf, open: 0, lock: n, x: (2212 + x + 22) * ONE, y: 66 * ONE });
    M.room(
      N([
        [x, 0],
        [x + 44, 0],
        [x + 44, 62],
        [x, 62],
      ]),
      { ...o, c: 120, light: 24, tint: [T.cobalt, T.red, T.sodium][i] },
    );
  });
  {
    const S = strip(N([[88, 960]])[0], N([[88, 0]])[0]);
    signs.talks = { S, a: 1105, room: stage };
    for (const a of [150, 420, 640]) lamp(...S.P(a, 0), 190, 260, 15, T.sodium);
    lamp(...S.P(1040, 0), 120, 340, 26, T.sodium);
    lamp(...S.P(860, 0), 150, 300, 22, T.day);
    lamp(...S.P(900, -60), 60, 200, 18, T.red);
    things.push(['mic', 2212 + 163, 106, 26]);
  }
  const cable = {
    f: -12,
    c: 150,
    fs: F('rusty'),
    cs: F('roof'),
    light: 9,
    tint: T.toxic,
    wall: W('cable'),
    up: W('iron'),
    lo: W('step'),
  };
  M.room(
    N([
      [176, 20],
      [300, 223.9],
      [300, 484],
      [176, 290],
    ]),
    cable,
  );
  const n2 = M.room(
    N([
      [300, 223.9],
      [430, 437.6],
      [430, 678],
      [300, 484],
    ]),
    { ...cable, f: -24 },
  );
  M.room(
    N([
      [430, 437.6],
      [544, 625],
      [544, 895],
      [430, 706],
      [430, 678],
    ]),
    { ...cable, f: -36 },
  );
  const n4 = M.room(
    N([
      [544, 625],
      [720, 625],
      [720, 960],
      [544, 960],
      [544, 895],
    ]),
    { ...cable, f: -48, c: 170, wall: W('iron'), light: 11 },
  );
  M.room(
    N([
      [544, 0],
      [720, 0],
      [720, 560],
      [544, 560],
    ]),
    { ...cable, f: -48, c: 150, wall: W('cable'), tint: T.sodium, light: 13, fs: plush() },
  );
  hidden(
    N([
      [544, 560],
      [720, 560],
      [720, 574],
      [544, 574],
    ]),
    { ...cable, f: -48, wall: W('iron') },
    'init',
  );
  M.room(
    N([
      [544, 574],
      [720, 574],
      [720, 625],
      [544, 625],
    ]),
    { ...cable, f: -48, c: 170, wall: W('iron'), light: 11 },
  );
  {
    const S = strip(N([[176, 155]])[0], N([[544, 760]])[0]);
    for (const a of [80, 280, 480, 700, 860]) lamp(...S.P(a, 0), 90, 230, 25, a === 480 ? T.sodium : T.toxic);
    slime(n2, S.box(376, -18, 90, 60));
    slime(
      n4,
      N([
        [570, 660],
        [694, 660],
        [694, 800],
        [570, 800],
      ]),
    );
    lamp(...N([[632, 880]])[0], 60, 240, 22, T.sodium);
    lamp(...N([[632, 330]])[0], 60, 400, 28, T.sodium);
    lamp(...N([[632, 90]])[0], 60, 300, 26, T.red);
  }
  things.push(
    ['leak', 2212 + 330, 420, 0],
    ['fork', 2212 + 250, 290, 0],
    ['zombie', 2212 + 480, 640, 0],
    ['init', 2212 + 632, 290, 0],
    ['orphan', 2212 + 585, 380, 0],
    ['orphan', 2212 + 680, 390, 0],
    ['orphan', 2212 + 625, 430, 0],
    ['orphan', 2212 + 570, 300, 0],
  );
  /* ---------- A again: tapes ---------- */
  const B = at(2996, 0),
    reel = {
      f: -48,
      c: 170,
      fs: F('tile'),
      cs: F('roof'),
      light: 13,
      tint: T.cobalt,
      wall: tapes(),
      up: W('iron'),
      lo: W('step'),
    };
  {
    const [a, d] = N([
        [720, 870],
        [720, 935],
      ]),
      [b, c] = B([
        [27.2, 870],
        [7.55, 935],
      ]);
    doorway(a, b, c, d, { f: -48 });
  }
  M.room(B(leg(960, 760)), reel);
  M.room(B(leg(760, 600)), reel);
  M.room(B(leg(600, 331)), { ...reel, light: 8 });
  M.room(
    B([
      [190, 331],
      [380, 331],
      [570, 331],
      [470, 0],
      [290, 0],
    ]),
    reel,
  );
  M.room(B(leg(331, 600, false)), reel);
  M.room(B(leg(600, 760, false)), reel);
  M.room(B(leg(760, 960, false)), { ...reel, light: 8 });
  M.room(
    B([
      [298.75, 600],
      [461.25, 600],
      [509.6, 760],
      [250.4, 760],
    ]),
    { ...reel, light: 14 },
  );
  M.room(
    B([
      [380, 331],
      [461.25, 600],
      [298.75, 600],
    ]),
    {
      f: -8,
      c: 150,
      fs: F('slab'),
      cs: null,
      light: 21,
      wall: W('stone'),
      lo: W('cool'),
      up: W('stone'),
      yard: true,
    },
  );
  for (const [x, y, t] of [
    [90, 850, T.sodium],
    [170, 640, T.cobalt],
    [380, 680, T.sodium],
    [590, 650, T.cobalt],
    [560, 460, T.sodium],
    [380, 170, T.toxic],
    [250, 430, T.red],
    [660, 880, T.red],
  ])
    lamp(...B([[x, y]])[0], 80, 280, 24, t);
  things.push(
    ['racer0', 2996 + 380, 680, 0],
    ['racer1', 2996 + 420, 690, 0],
    ['zombie', 2996 + 600, 600, 0],
    ['fork', 2996 + 380, 200, 0],
    ['leak', 2996 + 660, 860, 0],
  );
  /* ---------- V: outside, at last. The same evening the first window showed you ---------- */
  const V = at(3550, 0),
    yard = {
      f: 0,
      c: 150,
      fs: F('slab'),
      cs: null,
      light: 20,
      tint: T.sodium,
      wall: W('stone'),
      up: W('stone'),
      lo: W('edge'),
    };
  {
    const [a, d] = B([
        [599.9, 430],
        [621, 500],
      ]),
      [b, c] = V([
        [129.9, 430],
        [151, 500],
      ]);
    doorway(a, b, c, d, { f: -24, f0: -48, f1: 0 });
  }
  const v1 = M.room(
      V([
        [0, 0],
        [190, 0],
        [380, 629],
        [190, 629],
      ]),
      yard,
    ),
    v2 = M.room(
      V([
        [190, 629],
        [380, 629],
        [570, 629],
        [470, 960],
        [290, 960],
      ]),
      { ...yard, f: -20 },
    );
  M.room(
    V([
      [570, 0],
      [760, 0],
      [570, 629],
      [380, 629],
    ]),
    yard,
  );
  {
    const S = strip(V([[95, 0]])[0], V([[285, 629]])[0]);
    for (const [a, c, l, w, h] of [
      [80, -90, 70, 60, 64],
      [160, 30, 50, 60, 40],
      [660, -84, 60, 50, 56],
    ])
      crate(v1, S.box(a, c, l, w), h, W('iron'));
    slime(
      v2,
      V([
        [300, 700],
        [460, 700],
        [430, 800],
        [330, 800],
      ]),
    );
    lamp(...V([[380, 750]])[0], 20, 300, 16, T.toxic);
    lamp(...V([[380, 930]])[0], 90, 200, 20, T.red);
  }
  things.push(
    ['fork', 3550 + 270, 560, 0],
    ['watchdog', 3550 + 380, 700, 0],
    ['fork', 3550 + 560, 300, 0],
    ['zombie', 3550 + 100, 120, 0],
    ['zombie', 3550 + 610, 120, 0],
  );
}

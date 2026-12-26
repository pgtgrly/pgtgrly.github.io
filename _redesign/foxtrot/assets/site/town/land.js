/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The table: a round board with a street at its rim, a hill in the middle, a crooked town on the hill and a clock on top.
// It is cut into twelve slices like a cake, so that the slices at the back need not be drawn.
import { Bench, KIND } from './cut.js';
import { house, pane } from './houses.js';
import { PLACES, ROOM, STOPS, angle } from './places.js';
import { rng, clamp } from '../kit/shape.js';

export const RIM = 14.4, // the edge of the table
  KERB = 7.95, // where the pavement ends and the street begins
  FRONT = 7.2, // the fronts of the houses along the street
  TOP = 1.95, // how high the hill is
  SLICES = 12;
const TAU = Math.PI * 2;
// is there something else at this angle? wide: half of what wants to stand there
const taken = (a, wide) =>
  STOPS.some(
    (name, k) =>
      ROOM[name] &&
      Math.abs(Math.atan2(Math.sin(a - angle(k)), Math.cos(a - angle(k)))) * FRONT < ROOM[name] + wide,
  );

const step = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const ground = (r, a) => {
  if (r > KERB) return 0;
  if (r > 5.9) return 0.09;
  const bumps =
    0.09 * Math.sin(a * 5 + r) * step(5.8, 4.8, r) + 0.05 * Math.sin(a * 11 - r * 3) * step(5.8, 4.8, r);
  return 0.09 + (TOP - 0.09) * step(5.9, 1.2, r) + bumps * step(1, 2, r);
};

const WALLS = [
    '#e9d3a4',
    '#dd9672',
    '#b9604a',
    '#9dbfa8',
    '#6fa396',
    '#dcae66',
    '#efe0bf',
    '#d59a86',
    '#c98a55',
  ],
  TILES = ['#9c4a35', '#2f6f69', '#7a4d38', '#b06a3c', '#3f5f5c'],
  AWNINGS = [
    ['#b8442f', '#f3e6c6'],
    ['#2b7a73', '#f3e6c6'],
    ['#d99a3c', '#f3e6c6'],
    ['#8c3a2b', '#e9b48c'],
  ];

function lamp(b) {
  // a lamp post with a bow in it, like a flower
  const line = [
    [0, 0, 0],
    [0, 0.5, 0],
    [0.015, 0.95, 0],
    [0.03, 1.28, 0.02],
    [0.07, 1.5, 0.08],
    [0.1, 1.58, 0.2],
  ];
  b.lathe(
    0,
    0,
    0,
    [
      [0.11, 0],
      [0.11, 0.04],
      [0.06, 0.09],
      [0.075, 0.2],
      [0.034, 0.27],
    ],
    '#2d5e59',
    { kind: KIND.metal, sides: 8 },
  );
  b.rod(line, (v) => 0.032 - 0.012 * v, '#2d5e59', { kind: KIND.metal });
  b.lathe(
    0.1,
    1.34,
    0.22,
    [
      [0.02, 0.24],
      [0.13, 0.19],
      [0.14, 0.16],
    ].reverse(),
    '#2d5e59',
    { kind: KIND.metal, sides: 10 },
  );
  b.lump(0.1, 1.44, 0.22, 0.1, '#ffe3a4', { kind: KIND.glass, lit: 1.6, rough: 0, sides: 10 });
}
function tree(b, h, hex, kind = 0) {
  b.rod(
    [
      [0, 0, 0],
      [0.02, h * 0.25, 0],
      [-0.02, h * 0.55, 0],
    ],
    (v) => 0.05 * h * (1.3 - 0.6 * v),
    '#7a5236',
    { kind: KIND.wood },
  );
  if (kind)
    b.lathe(
      0,
      h * 0.24,
      0,
      [
        [0.02, 0],
        [0.2 * h, 0.09 * h],
        [0.24 * h, 0.24 * h],
        [0.17 * h, 0.5 * h],
        [0.08 * h, 0.72 * h],
        [0.0, 0.84 * h],
      ],
      hex,
      { kind: KIND.leaf, sides: 12 },
    );
  else
    for (const [x, y, z, r] of [
      [0, 0.72, 0, 0.3],
      [-0.2, 0.6, 0.05, 0.21],
      [0.21, 0.62, 0.04, 0.22],
      [0.04, 0.92, -0.02, 0.2],
    ])
      b.lump(x * h, y * h, z * h, r * h, hex, { sides: 12 });
}
function hydrant(b) {
  b.lathe(
    0,
    0,
    0,
    [
      [0.11, 0],
      [0.11, 0.05],
      [0.075, 0.06],
      [0.075, 0.28],
      [0.1, 0.29],
      [0.1, 0.33],
      [0.07, 0.38],
      [0.03, 0.42],
      [0.03, 0.45],
      [0, 0.46],
    ],
    '#b8442f',
    { kind: KIND.metal, sides: 10 },
  );
  for (const k of [-1, 1])
    b.rod(
      [
        [k * 0.06, 0.2, 0],
        [k * 0.13, 0.2, 0],
      ],
      0.036,
      '#d99a3c',
      { kind: KIND.metal },
    );
}
function fence(b, w) {
  const n = Math.round(w / 0.13);
  for (let i = 0; i < n; i++)
    b.box(-w / 2 + ((i + 0.5) * w) / n, 0, 0, 0.075, 0.3 + 0.05 * b.r(), 0.025, '#efe2c2', { taper: 0.7 });
  for (const y of [0.09, 0.2]) b.box(0, y, -0.02, w, 0.035, 0.02, '#efe2c2');
}
function tower(b) {
  // the clock on the hill: the biggest thing in town, and the crossest
  const bend = ([x, y, z]) => {
    const t = y / 2;
    return [
      x * (1 - 0.16 * Math.sin(Math.min(1, t * 0.8) * Math.PI) + 0.14 * t) + 0.09 * t * t,
      y,
      z * (1 - 0.14 * Math.sin(Math.min(1, t * 0.8) * Math.PI) + 0.14 * t),
    ];
  };
  b.bend = bend;
  b.box(0, 0, 0, 0.86, 0.14, 0.86, '#a89878', { kind: KIND.slab });
  b.box(0, 0.1, 0, 0.66, 1.0, 0.66, '#d9a066', { kind: KIND.brick, nu: 3, nv: 6 });
  b.box(0, 1.08, 0, 0.8, 0.06, 0.8, '#efe2c2');
  b.box(0, 1.14, 0, 0.7, 0.62, 0.7, '#e4b57c', { nu: 3, nv: 4 });
  b.box(0, 1.76, 0, 0.86, 0.07, 0.86, '#efe2c2');
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    b.bend = ([x, y, z]) => bend([x * Math.cos(a) + z * Math.sin(a), y, z * Math.cos(a) - x * Math.sin(a)]);
    b.sheet(
      (u, v) => {
        const r = 0.27 * v,
          t = -u * TAU;
        return [Math.sin(t) * -r, 1.45 + Math.cos(t) * r, 0.366];
      },
      1,
      1,
      '#f3e6c6',
      { kind: KIND.face, nu: 24, nv: 1 },
    );
    b.sheet(
      (u, v) => {
        const r = 0.27 + 0.05 * v,
          t = -u * TAU;
        return [Math.sin(t) * -r, 1.45 + Math.cos(t) * r, 0.385 - 0.02 * v];
      },
      1.7,
      0.05,
      '#b8442f',
      { nu: 24 },
    );
    pane(b, 0, 0.62, 0.33, 0.16, 0.3, { lit: 0.8, arch: 0.05 });
  }
  b.bend = bend;
  b.lathe(
    0.02,
    1.83,
    0,
    [
      [0.62, 0],
      [0.4, 0.2],
      [0.22, 0.46],
      [0.1, 0.8],
      [0, 1.05],
    ],
    '#2f6f69',
    { kind: KIND.shingle, sides: 16 },
  );
  b.bend = null;
}
// a cloud cut out of card, on two threads
function cloud(b, w, h) {
  const n = 40,
    edge = (u) => {
      const a = u * TAU,
        s = 1 + 0.13 * Math.abs(Math.sin(a * 3.5 + 0.6)) - 0.05;
      return [
        Math.sin(a) * w * 0.5 * s,
        Math.max(-0.42, Math.cos(a) * (Math.cos(a) > 0 ? 1 : 0.7)) * h * 0.55 * s,
      ];
    };
  for (const [z, hex, k, dy] of [
    [0, '#d9cfb4', 1, 0],
    [0.05, '#f4ead0', 0.88, -0.03],
  ])
    b.sheet(
      (u, v) => {
        const [x, y] = edge(1 - u);
        return [x * v * k, y * v * k + dy, z];
      },
      w,
      h * 0.6,
      hex,
      { nu: n, nv: 2, tint: 0.01 },
    );
  for (const k of [-0.3, 0.32])
    b.rod(
      [
        [w * k, h * 0.3, 0],
        [w * k, 9, 0],
      ],
      0.006,
      '#e8dcbc',
      { sides: 3 },
    );
}

// the dice are thrown for every house, also for those that are not built: so the rest of the street stays as it was
const build = (b, free, o) => {
  if (free) return house(b, o);
  const spare = new Bench();
  spare.r = b.r;
  house(spare, o);
};

export function town() {
  const slices = Array.from({ length: SLICES }, () => new Bench()),
    r = rng(1933),
    pick = (list) => list[Math.floor(r() * list.length)];
  // put something on the table at angle a, radius d, turned by t. dance: how much it bounces
  const put = (
    a,
    d,
    make,
    {
      y = ground(d, a),
      dance = 0,
      turn = 0,
      phase = 0,
      b = slices[Math.floor((((a / TAU) % 1) + 1) * SLICES) % SLICES],
    } = {},
  ) => {
    const s = Math.sin(a),
      c = Math.cos(a),
      ts = Math.sin(turn),
      tc = Math.cos(turn);
    b.place = ([x, yy, z]) => {
      const X = x * tc + z * ts,
        Z = z * tc - x * ts;
      return [s * (d + Z) + c * X, y + yy, c * (d + Z) - s * X];
    };
    b.foot = [0, 0, 0, dance];
    b.beat = phase;
    make(b);
    b.place = null;
  };

  // the board itself
  const rings = [
      [RIM, 0],
      [12.2, 0],
      [11, 0],
      [10, 0],
      [9, 0],
      [KERB + 0.001, 0],
    ],
    slopes = [5.9, 5.4, 4.9, 4.4, 3.9, 3.4, 2.9, 2.4, 1.9, 1.4, 0.9, 0.4, 0];
  slices.forEach((b, k) => {
    b.foot = [0, 0, 0, 0];
    b.place = (q) => q;
    const a0 = (k / SLICES) * TAU,
      da = TAU / SLICES,
      N = 10,
      p = (rad, u, y) => [Math.sin(a0 + u * da) * rad, y, Math.cos(a0 + u * da) * rad],
      way = (f, w, h, hex, o) => b.sheet(f, w, h, hex, { nu: N, tint: 0, ...o });
    way((u, v) => p(RIM + (KERB - RIM) * v, u, 0), da * 10, RIM - KERB, '#c4a878', {
      kind: KIND.cobble,
      nv: rings.length,
    });
    for (const q of [9.95, 10.55])
      way((u, v) => p(q + 0.05 - 0.1 * v, u, 0.006), da * 10, 0.1, '#8f8a78', { kind: KIND.metal }); // tram lines
    way((u, v) => p(KERB, u, 0.1 * v), da * KERB, 0.1, '#cfc09c', { kind: KIND.slab });
    way((u, v) => p(KERB - 0.13 * v, u, 0.1), da * KERB, 0.13, '#cbbb92', { kind: KIND.slab });
    way((u, v) => p(KERB - 0.13 - (KERB - 6) * v, u, 0.095), da * 7, KERB - 6, '#bfa67a', {
      kind: KIND.slab,
      nv: 2,
    });
    way(
      (u, v) => {
        const s = v * (slopes.length - 1),
          i = Math.min(slopes.length - 2, Math.floor(s)),
          rad = slopes[i] + (slopes[i + 1] - slopes[i]) * (s - i);
        return p(rad, u, ground(rad, a0 + u * da));
      },
      da * 4,
      6,
      '#a9b47c',
      { kind: KIND.grass, nv: slopes.length - 1 },
    );
    // the edge of the table
    way((u, v) => p(RIM, u, -0.55 + 0.55 * v), da * RIM, 0.55, '#7a4d30', { kind: KIND.wood });
    way((u, v) => p(RIM + 0.05, u, -0.16 + 0.1 * v), da * RIM, 0.1, '#5d3823', { kind: KIND.wood });
    b.place = null;
  });

  // houses along the street, leaving a gap now and then for a lane up the hill
  const count = 27;
  let last = '';
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.5) / count) * TAU;
    if (i % 7 === 0) {
      // a lane: steps up between two fences
      for (let k = 0; k < 9; k++)
        put(
          a,
          6.9 - k * 0.42,
          (b) => b.box(0, 0, 0, 0.72 - k * 0.02, 0.07, 0.3, '#e0cfa8', { kind: KIND.slab }),
          { y: ground(6.9 - k * 0.42, a) - 0.02 },
        );
      continue;
    }
    let wall = pick(WALLS);
    while (wall === last) wall = pick(WALLS);
    last = wall;
    const shop = r() < 0.42,
      tall = r();
    const roof = shop
        ? pick(['front_wall', 'mansard', 'side', 'front_wall'])
        : pick(['front', 'side', 'mansard', 'hat', 'front']),
      w = 1.18 + r() * 0.34;
    const free = !taken(a, w * 0.45);
    put(
      a,
      FRONT - 0.55,
      (b) =>
        build(b, free, {
          w,
          d: 1.1,
          wall,
          roof,
          tiles: pick(TILES),
          h: (shop ? 1.55 : 1.15) + tall * (shop ? 0.75 : 0.95),
          floors: shop ? (tall > 0.55 ? 2 : 1) : tall > 0.7 ? 3 : 2,
          rise: roof === 'hat' ? 1.25 : roof === 'front_wall' ? 0.42 : 0.72,
          kind: pick([KIND.wash, KIND.wash, KIND.brick, KIND.board]),
          doors: pick(['#2f6f69', '#a03d2b', '#7a4d38', '#d99a3c']),
          shutters: r() < 0.4 ? pick(['#2f6f69', '#a03d2b', '#6fa396']) : null,
          shop: shop ? pick(AWNINGS) : null,
          lean: (r() - 0.5) * 0.36,
          belly: -0.05 - r() * 0.16,
          top: 1.04 + r() * 0.2,
          nod: r() * 0.09,
          twist: (r() - 0.5) * 0.22,
        }),
      { dance: 1, phase: i % 2 },
    );
  }
  // the ones on the hill
  for (const [rad, n, big, off] of [
    [4.75, 13, 0.74, 0.4],
    [3.2, 8, 0.66, 0.1],
    [2.0, 5, 0.6, 0.5],
  ])
    for (let i = 0; i < n; i++) {
      const a = ((i + off + (r() - 0.5) * 0.3) / n) * TAU,
        roof = pick(['front', 'hat', 'side', 'front']);
      put(
        a,
        rad,
        (b) => {
          const was = b.place;
          b.place = ([x, y, z]) => was([x * big, y * big, z * big]);
          house(b, {
            w: 1 + r() * 0.3,
            d: 1,
            h: 1 + r() * 0.7,
            floors: r() < 0.5 ? 1 : 2,
            wall: pick(WALLS),
            roof,
            tiles: pick(TILES),
            rise: roof === 'hat' ? 1.3 : 0.75,
            doors: pick(['#2f6f69', '#a03d2b']),
            lean: (r() - 0.5) * 0.24,
            belly: (r() - 0.4) * 0.12,
            top: 1 + r() * 0.15,
            twist: (r() - 0.5) * 0.3,
          });
        },
        { y: ground(rad + 0.3, a) - 0.05, dance: 0.7, phase: i % 2, turn: (r() - 0.5) * 0.5 },
      );
      const ta = a + (0.42 + r() * 0.16) * (TAU / n);
      put(
        ta,
        rad + 0.5 * r(),
        (b) =>
          tree(b, 0.75 + r() * 0.5, pick(['#7f9a63', '#5f8f7c', '#c98a4a', '#94a566']), r() < 0.45 ? 1 : 0),
        { dance: 1.4, phase: (i + 1) % 2 },
      );
    }
  STOPS.forEach((name, k) => {
    if (!PLACES[name]) return;
    // the pieces of one place may lie in two slices, so it goes into the slice of its middle
    put(angle(k), name === 'talks' ? 8.75 : FRONT - 0.02, PLACES[name], {
      y: name === 'talks' ? 0 : 0.09,
      dance: name === 'talks' ? 0.5 : 0.25,
      phase: name === 'job' ? 2 : 0,
    });
  });
  const clock = new Bench(); // apart, because it comes down from its hill
  put(0, 0, tower, { y: TOP - 0.06, dance: 0.8, b: clock });
  // brass pegs all round the edge of the table, one for every picture
  for (let i = 0; i < 72; i++)
    put(
      (i / 72) * TAU,
      RIM + 0.02,
      (b) =>
        b.lathe(
          0,
          -0.42,
          0.05,
          [
            [0.075, 0],
            [0.075, 0.07],
            [0.045, 0.1],
            [0.045, 0.2],
            [0, 0.22],
          ],
          '#d99a3c',
          { kind: KIND.metal, sides: 8 },
        ),
      { y: 0 },
    );
  // the street's own furniture
  for (let i = 0; i < 18; i++) {
    const a = ((i + 0.02) / 18) * TAU;
    if (!taken(a, 0)) put(a, KERB - 0.24, lamp, { dance: 1.6, phase: i % 2 });
    if (i % 3 === 1 && !taken(a + 0.11, 0)) put(a + 0.11, KERB - 0.24, hydrant, { dance: 1.2, phase: 1 });
    if (i % 3 === 0 && !taken(a + 0.2, 0))
      put(a + 0.2, KERB - 0.4, (b) => tree(b, 1.15, '#7f9a63', 0), { dance: 1.4, phase: 1 });
    if (i % 4 === 2 && !taken(a + 0.17, 0.4)) put(a + 0.17, KERB - 0.3, (b) => fence(b, 0.9), {});
  }
  for (let i = 0; i < 7; i++)
    put((i / 7) * TAU + 0.3, 5.2 + r() * 1.4, (b) => cloud(b, 1.5 + r() * 0.8, 0.8), {
      y: 2.55 + r() * 0.45,
      dance: 0.5,
      phase: i % 2,
    });
  return { slices: slices.map((b) => b.done()), clock: clock.done() };
}

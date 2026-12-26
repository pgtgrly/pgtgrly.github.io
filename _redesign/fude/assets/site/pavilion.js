/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A roadside pavilion with a slate roof, and in it a storyteller's scrolls: one for every talk, each with a picture that paints itself.
import { BROAD, DAB, GROWS, LINE, SWELL, TAPER, pigment } from './brush.js';
import { dice, mix } from './chance.js';
import { PAPER, SLATE, WALL, from, panel } from './farm.js';

const BLUE = pigment('#2d5f92');
const GREEN = pigment('#2f7a5c');
const ROSE = pigment('#d5644a');
const GOLD = pigment('#e3a23c');
const WOOD = pigment('#7b4f35');

// what is on the scrolls: strokes [places, half width, more] on a square from -1 to 1
const PICTURES = [
  // two mountains, a sun between them, and mist
  (roll) => [
    [
      [
        [-0.95, -0.5],
        [-0.6, 0.15],
        [-0.38, 0.62],
        [-0.2, 0.3],
        [0.05, -0.3],
      ],
      0.04,
    ],
    [
      [
        [-0.4, 0.55],
        [-0.33, 0.1],
        [-0.3, -0.35],
      ],
      0.2,
      { dye: BLUE, kind: TAPER, tone: 0.9 },
    ],
    [
      [
        [-0.62, 0.1],
        [-0.66, -0.1],
        [-0.7, -0.4],
      ],
      0.14,
      { dye: BLUE, kind: TAPER, tone: 0.7 },
    ],
    [
      [
        [0.0, -0.45],
        [0.35, 0.02],
        [0.55, 0.28],
        [0.75, 0],
        [0.98, -0.4],
      ],
      0.034,
    ],
    [
      [
        [0.52, 0.22],
        [0.56, -0.05],
        [0.6, -0.4],
      ],
      0.16,
      { dye: GREEN, kind: TAPER },
    ],
    [
      [
        [0.24, 0.62],
        [0.4, 0.62],
      ],
      0.12,
      { dye: ROSE, kind: DAB, tone: 1 },
    ],
    [
      [
        [-0.9, -0.62],
        [-0.2, -0.56],
        [0.5, -0.64],
      ],
      0.03,
      { kind: SWELL, tone: 0.5 },
    ],
    [
      [
        [-0.5, -0.8],
        [0.2, -0.74],
        [0.9, -0.8],
      ],
      0.03,
      { kind: SWELL, tone: 0.5 },
    ],
    ...[0, 1, 2].map((i) => [
      [
        [-0.1 + i * 0.12, 0.8 - (i % 2) * 0.08],
        [-0.04 + i * 0.12, 0.76 - (i % 2) * 0.08],
        [0.02 + i * 0.12, 0.82 - (i % 2) * 0.08],
      ],
      0.018,
      { short: true, seed: roll() },
    ]),
  ],
  // a carp, turning
  (roll) => [
    [
      [
        [0.62, 0.42],
        [0.2, 0.5],
        [-0.22, 0.22],
        [-0.3, -0.2],
        [0.02, -0.55],
      ],
      0.24,
      { dye: ROSE, kind: SWELL, tone: 1 },
    ],
    [
      [
        [0.7, 0.42],
        [0.3, 0.74],
        [-0.25, 0.5],
        [-0.52, 0],
        [-0.3, -0.48],
        [0.05, -0.62],
      ],
      0.034,
    ],
    [
      [
        [0.7, 0.4],
        [0.35, 0.28],
        [0.08, 0.08],
        [-0.02, -0.3],
        [0.05, -0.6],
      ],
      0.026,
    ],
    [
      [
        [0.05, -0.58],
        [0.3, -0.62],
        [0.5, -0.8],
      ],
      0.075,
      { kind: TAPER, dye: ROSE },
    ],
    [
      [
        [0.05, -0.6],
        [0.02, -0.78],
        [0.12, -0.95],
      ],
      0.065,
      { kind: TAPER, dye: ROSE },
    ],
    [
      [
        [-0.45, 0.2],
        [-0.7, 0.28],
        [-0.85, 0.12],
      ],
      0.06,
      { kind: TAPER },
    ],
    [
      [
        [0.16, 0.15],
        [0.34, 0],
        [0.42, -0.14],
      ],
      0.05,
      { kind: TAPER },
    ],
    [
      [
        [0.5, 0.5],
        [0.52, 0.52],
      ],
      0.045,
      { kind: DAB, tone: 2 },
    ],
    ...Array.from({ length: 9 }, (_, i) => [
      [
        [-0.18 + 0.1 * Math.sin(i * 2), 0.36 - i * 0.09],
        [-0.1 + 0.1 * Math.sin(i * 2), 0.3 - i * 0.09],
      ],
      0.018,
      { short: true, tone: 1, seed: roll() },
    ]),
    [
      [
        [-0.95, -0.7],
        [-0.6, -0.62],
        [-0.3, -0.74],
      ],
      0.022,
      { dye: BLUE, kind: SWELL },
    ],
    [
      [
        [0.45, 0.02],
        [0.7, 0.1],
        [0.98, -0.02],
      ],
      0.022,
      { dye: BLUE, kind: SWELL },
    ],
  ],
  // bamboo in the wind, and a small bird
  (roll) => [
    ...[-0.35, 0.28].flatMap((x, k) =>
      [0, 1, 2, 3].map((i) => [
        [
          [x + 0.05 * i, -0.95 + i * 0.47],
          [x + 0.05 * i + 0.045, -0.53 + i * 0.47],
        ],
        k ? 0.055 : 0.085,
        { kind: BROAD, dye: GREEN, tone: k ? 0.8 : 1.1, load: 0.95 },
      ]),
    ),
    ...Array.from({ length: 15 }, (_, i) => {
      const [x, y] = [roll.in(-0.55, 0.65), roll.in(-0.1, 0.8)];
      return [
        [
          [x, y],
          [x + 0.16, y - 0.1],
          [x + 0.36, y - 0.3],
        ],
        0.05,
        { kind: TAPER, dye: i % 3 ? GREEN : undefined, short: true, tone: roll.in(0.8, 1.4) },
      ];
    }),
    [
      [
        [-0.02, -0.28],
        [0.1, -0.24],
        [0.2, -0.36],
      ],
      0.09,
      { kind: SWELL, dye: GOLD },
    ],
    [
      [
        [-0.06, -0.2],
        [0.06, -0.12],
        [0.2, -0.24],
        [0.42, -0.42],
      ],
      0.022,
    ],
    [
      [
        [-0.02, -0.21],
        [-0.12, -0.23],
      ],
      0.02,
      { kind: TAPER, short: true },
    ],
  ],
  // a boat by itself on the water
  () => [
    [
      [
        [-0.6, -0.12],
        [-0.3, -0.34],
        [0.2, -0.34],
        [0.6, -0.08],
      ],
      0.05,
    ],
    [
      [
        [-0.6, -0.12],
        [0, -0.16],
        [0.6, -0.08],
      ],
      0.03,
    ],
    [
      [
        [-0.4, -0.24],
        [0.38, -0.24],
      ],
      0.08,
      { dye: WOOD, kind: BROAD, tone: 0.8 },
    ],
    [
      [
        [0.02, -0.14],
        [0.04, 0.82],
      ],
      0.026,
    ],
    [
      [
        [0.08, 0.76],
        [0.4, 0.4],
        [0.12, -0.04],
      ],
      0.03,
    ],
    [
      [
        [0.14, 0.52],
        [0.18, 0.2],
        [0.14, 0],
      ],
      0.13,
      { dye: GOLD, kind: SWELL },
    ],
    ...[-0.5, -0.66, -0.84].map((y, i) => [
      [
        [-0.9 + i * 0.2, y],
        [-0.3, y + 0.05],
        [0.3, y - 0.03],
        [0.95 - i * 0.25, y + 0.03],
      ],
      0.026,
      { dye: BLUE, kind: SWELL },
    ]),
  ],
  // a heron on one leg
  () => [
    [
      [
        [-0.1, -0.05],
        [0.2, 0.08],
        [0.5, -0.1],
      ],
      0.17,
      { dye: BLUE, kind: SWELL, tone: 0.8 },
    ],
    [
      [
        [-0.2, 0.0],
        [-0.3, 0.3],
        [-0.12, 0.52],
        [-0.26, 0.72],
      ],
      0.05,
    ],
    [
      [
        [-0.26, 0.74],
        [-0.5, 0.68],
        [-0.78, 0.62],
      ],
      0.045,
      { kind: TAPER },
    ],
    [
      [
        [-0.2, 0.78],
        [-0.02, 0.8],
        [0.18, 0.7],
      ],
      0.03,
      { kind: TAPER },
    ],
    [
      [
        [-0.2, -0.05],
        [0.1, -0.2],
        [0.45, -0.16],
        [0.75, -0.3],
      ],
      0.034,
    ],
    [
      [
        [0.08, -0.18],
        [0.06, -0.55],
        [0.1, -0.92],
      ],
      0.026,
    ],
    [
      [
        [0.2, -0.18],
        [0.32, -0.42],
        [0.1, -0.5],
      ],
      0.024,
    ],
    [
      [
        [-0.7, -0.9],
        [0.1, -0.94],
        [0.8, -0.88],
      ],
      0.03,
      { dye: BLUE, kind: SWELL },
    ],
  ],
  // the moon behind a pine
  (roll) => [
    [
      Array.from({ length: 8 }, (_, i) => [
        0.1 + 0.5 * Math.cos(1 + i * 0.86),
        0.25 + 0.5 * Math.sin(1 + i * 0.86),
      ]),
      0.04,
      { dye: GOLD, kind: LINE },
    ],
    [
      [
        [-0.7, -0.95],
        [-0.45, -0.4],
        [-0.55, 0.1],
        [-0.2, 0.5],
      ],
      0.08,
      { kind: BROAD, load: 0.9 },
    ],
    ...Array.from({ length: 5 }, (_, i) => [
      [
        [-0.75 + i * 0.16, -0.05 + i * 0.17],
        [-0.45 + i * 0.17, 0.05 + i * 0.17],
        [-0.12 + i * 0.18, -0.04 + i * 0.17],
      ],
      0.09,
      { dye: GREEN, kind: SWELL, seed: roll() },
    ]),
  ],
];

// at: the middle of its floor. turn: which way its front looks. count: how many scrolls hang in it. words: whether the page puts words on them
export function pavilion(pad, solid, { at, turn, count, words, seed = 6 }) {
  const roll = dice(seed);
  const wide = count > 4 ? 2.7 : count > 3 ? 3.5 : 4.3; // a scroll
  const gap = wide * 0.16;
  const W = Math.max(5.2, (count * (wide + gap)) / 2 + 0.9);
  const [D, H] = [3.4, 9.3];
  const P = from(at, turn);
  const p3 = (...a) => P(...a).slice(0, 3);
  const o = { at: [at[0], at[2]], asleep: 0.75 };
  const line = (places, more) =>
    pad.put(places, { ...o, w: 0.075, tone: 1.35, load: 1.05, seed: roll(), ...more });
  // its floor: two steps of stone
  for (const [k, y] of [
    [1.16, 0.35],
    [1.07, 0.75],
  ]) {
    const [w, d] = [W * k, D * k + 0.3];
    panel(solid, [p3(-w, y, -d), p3(w, y, -d), p3(w, y, d), p3(-w, y, d)], WALL, 0.5 + k * 0.1, 0.1, at);
    panel(
      solid,
      [p3(-w, y, d), p3(w, y, d), p3(w, y - 0.5, d), p3(-w, y - 0.5, d)],
      WALL,
      0.52 + k * 0.1,
      0.45,
      at,
    );
    line([P(-w, y, d), P(-w * 0.3, y, d), P(w * 0.4, y, d), P(w, y, d)], { w: 0.07 });
    line([P(-w, y - 0.45, d), P(0, y - 0.5, d), P(w, y - 0.45, d)], { w: 0.05, load: 0.85 });
  }
  // the roof: its edge hangs a little in the middle and lifts at the corners
  const edge = (u, side) => {
    const lift = Math.abs(u) ** 4 * 0.9;
    return side
      ? [side * (W + 1.7), H - 0.35 + lift, u * (D + 1.6)]
      : [u * (W + 1.7), H - 0.35 + lift, D + 1.6];
  };
  const ridge = (u) => [u * W * 0.62, H + 3.3 + Math.abs(u) ** 3 * 0.35, 0];
  const slope = (a, b, v) =>
    [0, 1, 2].map((i) => mix(a[i], b[i], v) - (i === 1 ? Math.sin(v * 3.14) * 0.62 : 0));
  const face = (top, foot, n, id, shade) => {
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 4; j++) {
        const q = (u, v) => p3(...slope(top(u), foot(u), v));
        const [u0, u1] = [mix(-1, 1, i / n), mix(-1, 1, (i + 1) / n)];
        panel(
          solid,
          [q(u0, j / 4), q(u1, j / 4), q(u1, (j + 1) / 4), q(u0, (j + 1) / 4)],
          SLATE,
          id,
          shade,
          at,
        );
      }
    for (let i = 0; i <= n * 2; i++) {
      const u = mix(-1, 1, i / (n * 2));
      line(
        [0.04, 0.35, 0.68, 1].map((v) => P(...slope(top(u), foot(u), v))),
        { w: i % 2 ? 0.05 : 0.085, load: roll.in(0.7, 1.05), asleep: i % 2 ? 0.25 : 0.65, tone: 1.15 },
      );
    }
    line(
      Array.from({ length: 8 }, (_, i) => P(...foot(mix(-1, 1, i / 7)))),
      { w: 0.15, tone: 1.5, load: 1.15 },
    );
    line(
      Array.from({ length: 8 }, (_, i) => {
        const [x, y, z] = foot(mix(-1, 1, i / 7));
        return P(x, y - 0.32, z);
      }),
      { w: 0.06, load: 0.9 },
    );
  };
  face(ridge, (u) => edge(u, 0), 9, 0.7, 0.2);
  for (const side of [-1, 1])
    face(
      () => ridge(side),
      (u) => edge(u, side),
      4,
      side > 0 ? 0.76 : 0.79,
      side > 0 ? 0.85 : 0.1,
    );
  line(
    Array.from({ length: 8 }, (_, i) => P(...ridge(mix(-1.04, 1.04, i / 7)))),
    { w: 0.24, kind: BROAD, tone: 1.4 },
  );
  // posts, the beam behind the scrolls, and the dark of the inside
  for (const x of [-W, W])
    for (const z of [D, -D]) {
      line([P(x, H - 0.3, z), P(x, H * 0.5, z), P(x, 0.7, z)], {
        w: 0.2,
        kind: BROAD,
        dye: WOOD,
        tone: 1.6,
        asleep: 0.9,
      });
      line([P(x + 0.18, H - 0.3, z), P(x + 0.18, 0.7, z)], { w: 0.05 });
    }
  for (const [y, w] of [
    [H - 0.55, 0.16],
    [H - 1.15, 0.07],
  ])
    line([P(-W, y, D), P(-W * 0.3, y, D), P(W * 0.3, y, D), P(W, y, D)], {
      w,
      kind: w > 0.1 ? BROAD : LINE,
      tone: 1.5,
    });
  line([P(-W, 2.1, -D), P(0, 2.1, -D), P(W, 2.1, -D)], { w: 0.06 });
  // the scrolls
  const [high, low] = [H - 1.25, 1.35];
  const scrolls = Array.from({ length: count }, (_, i) => {
    const x = (i - (count - 1) / 2) * (wide + gap);
    const [l, r, z] = [x - wide / 2, x + wide / 2, D + 0.12];
    panel(
      solid,
      [p3(l, high, z), p3(r, high, z), p3(r, low, z), p3(l, low, z)],
      PAPER,
      0.9 + i * 0.012,
      0.03,
      at,
    );
    for (const y of [high, low])
      line([P(l - 0.18, y, z + 0.05), P(x, y, z + 0.05), P(r + 0.18, y, z + 0.05)], { w: 0.11, tone: 1.5 });
    for (const e of [l, r])
      line([P(e, high, z, 0.8), P(e, (high + low) / 2, z, 1), P(e, low, z, 0.8)], { w: 0.03, load: 0.85 });
    line([P(x - wide * 0.3, high, z), P(x, high + 0.62, z), P(x + wide * 0.3, high, z)], {
      w: 0.03,
      short: true,
    });
    // the picture fills the upper part; the words stand under it
    const size = wide * (words ? 0.38 : 0.46);
    const mid = words ? high - 0.35 - size * 0.86 : (high + low) / 2;
    PICTURES[i % PICTURES.length](roll).forEach(([places, w, more], n, all) =>
      line(
        places.map(([a, b, c]) => P(x + a * size, mid + b * size * 0.86, z + 0.08, c)),
        {
          w: w * size,
          flags: GROWS,
          turn: Math.min(1, 0.12 * i + (0.7 * n) / all.length),
          at: [at[0] - 3 + i, at[2] + 6],
          ...more,
        },
      ),
    );
    const foot = mid - size * 1.05;
    return {
      corners: [
        p3(l + 0.2, foot, z),
        p3(r - 0.2, foot, z),
        p3(r - 0.2, low + 0.2, z),
        p3(l + 0.2, low + 0.2, z),
      ],
      wide: wide - 0.4,
      high: foot - low - 0.2,
    };
  });
  return {
    scrolls,
    sides: words
      ? [P(-W - 2.6, 0, D + 1.6), P(W + 1.7, 0, D + 2.6)]
      : [P(-W * 0.5, 0, D + 7), P(W * 0.42, 0, D + 7.6)],
  };
}

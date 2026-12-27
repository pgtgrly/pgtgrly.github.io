/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's things: a small round one with a wick, letter tiles, a wind-up toy for every app, and the boxes they come in.
import { arc, curve, mix, round, rounded, TAU } from '../forge.js';
import { loops } from '../marks.js';
import { spell } from './letters.js';
import { wheel } from './play.js';

const { sin, cos, PI, max, sqrt, hypot } = Math;

// where the wick goes, from the cap to its tip: the spark comes back along it
export const WICK = curve(
  [
    [0.62, 1.62, 0],
    [0.86, 2.06, 0.05],
    [1.32, 2.3, 0.05],
    [1.62, 2.06, 0],
    [2.02, 1.98, 0],
    [2.3, 2.36, 0],
  ],
  8,
);

const heart = (s) =>
  Array.from({ length: 34 }, (_, i) => {
    const t = (i / 34) * TAU;
    return [
      (s * 16 * sin(t) ** 3) / 17,
      (s * (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t))) / 17,
    ];
  });

// him. An iron shell, thin as an egg; paper streamers, confetti and a heart inside; and a face that is glad to be here. Radius 1.6
export function bomb(f) {
  f.lump('iron', 0, 0, 0, 3.2, 3.2, 3.2, 1, { n: 48 }).lump('iron', 0, 0, 0, 3.06, 3.06, 3.06, 1, {
    n: 48,
    hollow: true,
  });
  f.put({ rz: -0.36 }, () => {
    f.lathe(
      'tin',
      [
        [0.5, 1.44],
        [0.52, 1.72],
        [0.46, 1.78],
        [0.3, 1.78],
        [0.3, 1.5],
      ],
      32,
      { loop: true },
    );
    f.pipe('tin', 0.56, 0.48, 1.5, 1.6, 34);
  });
  // the wick: three strands
  for (let k = 0; k < 3; k++)
    f.wire(
      'wax',
      WICK.map(([x, y, z], i) => [
        x + 0.05 * cos(i * 0.9 + (k / 3) * TAU),
        y + 0.05 * sin(i * 0.9 + (k / 3) * TAU),
        z,
      ]),
      0.05,
      6,
    );
  f.wire('copper', WICK, 0.014, 4);
  // the face
  for (const k of [-1, 1]) {
    f.put({ x: k * 0.46, y: 0.24, z: 1.46, ry: k * 0.28, rx: -0.14 }, () =>
      f.plate('brass', round(0.17, 26, 0.27), 0, 0.09, [round(0.055, 12, 0.07, 0.05, 0.1)]),
    );
    f.put({ x: k * 0.86, y: -0.22, z: 1.3, ry: k * 0.6 }, () =>
      f.plate('food', round(0.19, 20, 0.13), 0, 0.2),
    );
  }
  f.put({ y: -0.2, z: 1.5, rx: 0.12 }, () =>
    f.plate(
      'brass',
      [...arc(0, 0, 0.42, 0.46, PI, TAU, 18), ...arc(0, 0, 0.42, 0.08, 0, PI, 10).slice(1, -1)].map(
        ([x, y]) => [x, y],
      ),
      0,
      0.08,
    ),
  );
  // a crack, mended
  const crack = [
    [-1.3, 0.86],
    [-1.02, 0.78],
    [-0.98, 1.0],
    [-0.7, 0.86],
    [-0.6, 1.12],
    [-0.36, 1.0],
  ].map(([x, y]) => [x, y, sqrt(max(0, 1.61 ** 2 - x * x - y * y))]);
  f.wire('brass', crack, 0.03, 5);
  for (const i of [1, 3])
    f.put({ x: crack[i][0], y: crack[i][1], z: crack[i][2], rz: 1.2 }, () =>
      f.box('cloth', 0, 0, 0, 0.5, 0.16, 0.06, 0.03),
    );
  // what he is full of
  f.put({ x: -0.5, y: -0.72, z: -0.2, rz: 0.3 }, () => f.plate('food', heart(0.36), -0.22, 0.22));
  for (const [x, y, r, a] of [
    [0.72, 0.62, 0.36, 0.4],
    [-0.78, 0.36, 0.32, 1.9],
    [0.62, -0.86, 0.3, 3.3],
  ])
    f.put({ x, y, z: -0.5, rz: a }, () => {
      const line = Array.from({ length: 90 }, (_, i) => [
        (0.08 + (r - 0.08) * (i / 89)) * cos(i * 0.42),
        (0.08 + (r - 0.08) * (i / 89)) * sin(i * 0.42),
        0,
      ]);
      f.sweep(
        'paper',
        line.concat(
          [
            [r + 0.1, -0.12, 0],
            [r + 0.22, 0.02, 0],
            [r + 0.34, -0.14, 0],
            [r + 0.46, 0.0, 0],
          ].map(([x, y, z]) => [
            x * cos(89 * 0.42) - y * sin(89 * 0.42),
            x * sin(89 * 0.42) + y * cos(89 * 0.42),
            z,
          ]),
        ),
        rounded(0.02, 0.5),
      );
    });
  for (let i = 0; i < 46; i++) {
    const b = Math.acos(1 - (2 * (i + 0.5)) / 46),
      a = i * 2.4,
      r = 0.5 + 0.8 * ((i * 0.618) % 1);
    f.put({ x: r * sin(b) * cos(a), y: r * cos(b), z: r * sin(b) * sin(a), rx: i, ry: i * 1.7 }, () =>
      f.plate('paper', round(0.075, 10), -0.02, 0.02),
    );
  }
}
// the spark on the wick: an asterisk
export function spark(f, r = 0.42) {
  for (let i = 0; i < 3; i++)
    f.put({ rz: (i / 3) * PI + PI / 6 }, () => f.box('brass', 0, 0, 0, 0.15, 2 * r, 0.12, 0.05));
}
// a wooden tile with its letter let in, in brass
export function tile(f, letter, s = 1.2) {
  f.box('beech', 0, 0, 0, s, s, s * 0.24, s * 0.13);
  f.wire(
    'wood',
    rounded(s * 0.86, s * 0.86, s * 0.09, 4).map(([x, y]) => [x, y, s * 0.12]),
    s * 0.012,
    5,
    { closed: true },
  );
  spell(f, 'brass', letter, s * 0.86, s * 0.06, s * 0.13, { most: s * 0.78, holds: true });
}

// loops drawn one inside another, as solid parts with holes
function solids(all) {
  const area = (r) =>
      r.reduce((s, a, i) => s + a[0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * a[1], 0) / 2,
    inside = ([x, y], r) =>
      r.reduce((odd, a, i) => {
        const b = r[(i + 1) % r.length];
        return a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0] ? !odd : odd;
      }, false),
    deep = all.map(
      (r) => all.filter((q) => q !== r && Math.abs(area(q)) > Math.abs(area(r)) && inside(r[0], q)).length,
    );
  return all.flatMap((r, i) =>
    deep[i] % 2 ? [] : [{ line: r, holes: all.filter((q, j) => deep[j] === deep[i] + 1 && inside(q[0], r)) }],
  );
}
// a wind-up toy in the shape of an app's own picture: painted wood on wheels, a spring in a barrel, a train of cogs, a key. About `s` across
export function windup(f, app, s = 4) {
  const parts = solids(loops(app, 3));
  for (const { line, holes } of parts) {
    const at = (k) => (r) => r.map(([x, y]) => [x * s * k, y * s * k + s * 0.08]);
    f.plate('beech', at(1)(line), -0.3, 0.3, holes.map(at(1)));
    f.wire(
      'shellac',
      at(1)(line).map(([x, y]) => [x, y, 0.31]),
      0.035,
      5,
      { closed: true },
    );
  }
}
export function clockwork(f, s = 4) {
  f.put({ y: -s * 0.02, z: -0.42 }, () => {
    f.put({ rx: PI / 2 }, () =>
      f.pipe('brass', 0.56, 0.52, -0.14, 0.14, 40).rod('steel', 0.06, -0.3, 0.9, 10),
    );
    f.sweep(
      'steel',
      Array.from({ length: 190 }, (_, i) => [
        (0.08 + i * 0.00225) * cos(i * 0.24),
        (0.08 + i * 0.00225) * sin(i * 0.24),
        0,
      ]),
      rounded(0.014, 0.22),
    );
    for (const [x, y, r, n, k] of [
      [0.86, 0.12, 0.36, 28, 5],
      [1.36, -0.22, 0.27, 22, 4],
      [-0.9, -0.1, 0.4, 32, 5],
      [-1.32, -0.5, 0.22, 18, 0],
    ])
      f.put({ x, y, z: 0.04 }, () => {
        wheel(f, 'brass', r, n, 0.06, k, 0.28);
        f.put({ rx: PI / 2 }, () => f.rod('steel', 0.04, -0.2, 0.2, 8));
      });
  });
  // the frame underneath, two axles, four wheels, and a string to pull it by
  const y = -s * 0.5;
  f.box('wood', 0, y, 0, s * 0.92, 0.2, 0.9, 0.06);
  for (const k of [-1, 1]) {
    const x = k * s * 0.32;
    f.put({ x, y: y - 0.2, rx: PI / 2 }, () => f.rod('steel', 0.045, -0.72, 0.72, 10));
    for (const z of [-0.6, 0.6])
      f.put({ x, y: y - 0.2, z }, () =>
        f.put({ rx: PI / 2 }, () =>
          f
            .lathe(
              'shellac',
              [
                [0.32, -0.07],
                [0.36, -0.04],
                [0.36, 0.04],
                [0.32, 0.07],
              ],
              30,
            )
            .pipe('brass', 0.1, 0.05, -0.1, 0.1, 14),
        ),
      );
  }
  f.wire(
    'cloth',
    curve(
      [
        [-s * 0.46, y, 0],
        [-s * 0.6, y - 0.1, 0.2],
        [-s * 0.66, y + 0.6, 0.3],
        [-s * 0.56, y + 1.0, 0.3],
        [-s * 0.64, y + 1.5, 0.2],
      ],
      7,
    ),
    0.035,
    5,
  ).ball('wood', -s * 0.64, y + 1.56, 0.2, 0.13, 12);
}
// the key that winds it, by itself, so that it can turn
export function windkey(f, s = 1) {
  f.put({ s }, () => {
    f.rod('steel', 0.07, -0.7, 0.2, 10);
    for (const k of [-1, 1])
      f.put({ x: k * 0.3, y: 0.36 }, () =>
        f.plate('brass', round(0.3, 22, 0.24), -0.035, 0.035, [round(0.16, 16, 0.11, k * 0.03, 0)]),
      );
    f.box('brass', 0, 0.3, 0, 0.18, 0.34, 0.08, 0.03);
  });
}
// a penguin for the bath, with a key in the back
export function penguin(f, s = 1) {
  f.put({ s }, () => {
    const body = [
      [0.3, -1.1],
      [0.66, -0.9],
      [0.78, -0.4],
      [0.68, 0.2],
      [0.5, 0.56],
      [0.54, 0.86],
      [0.44, 1.18],
      [0.14, 1.34],
    ];
    const side = curve(
      body.map(([a, b]) => [a, b, 0]),
      5,
    ).map(([a, b]) => [a, b]);
    f.lathe('teal', side, 32).lathe(
      'teal',
      side.map(([a, b]) => [max(0.01, a - 0.06), b * 0.96]),
      32,
      { hollow: true },
    );
    f.put({ z: 0.3 }, () => f.lump('ivory', 0, -0.36, 0.2, 0.96, 1.24, 0.6, 1, { n: 22 }));
    for (const k of [-1, 1]) {
      f.put({ x: k * 0.2, y: 0.9, z: 0.46 }, () =>
        f
          .lump('ivory', 0, 0, 0, 0.26, 0.32, 0.1, 1, { n: 14 })
          .lump('lamp', k * -0.02, -0.02, 0.05, 0.11, 0.16, 0.08, 1, { n: 10 }),
      );
      f.put({ x: k * 0.76, y: 0.02, rz: k * 0.4 }, () =>
        f
          .lump('teal', 0, -0.2, 0, 0.18, 0.9, 0.4, 0.9, { n: 14 })
          .put({ y: 0.2, rx: PI / 2 }, () => f.rod('steel', 0.04, -0.2, 0.2, 8)),
      );
      f.put({ x: k * 0.32, y: -1.16, z: 0.2 }, () =>
        f.lump('shellac', 0, 0, 0, 0.52, 0.16, 0.7, 0.8, { n: 16 }),
      );
    }
    f.put({ y: 0.74, z: 0.58 }, () => f.lump('shellac', 0, 0, 0, 0.3, 0.16, 0.36, 0.9, { n: 12 }));
    f.put({ y: -0.3, z: -0.2 }, () => {
      f.put({ rx: PI / 2 }, () => f.pipe('brass', 0.3, 0.27, -0.1, 0.1, 26));
      f.sweep(
        'steel',
        Array.from({ length: 100 }, (_, i) => [
          (0.05 + i * 0.0021) * cos(i * 0.32),
          (0.05 + i * 0.0021) * sin(i * 0.32),
          0,
        ]),
        rounded(0.012, 0.16),
      );
      f.put({ x: 0.34, y: -0.26 }, () => wheel(f, 'brass', 0.2, 16, 0.05, 4));
    });
  });
}

// a cardboard box: two sheets with a wave between them on each side, four flaps, tape
export function carton(f, w, h, d) {
  const wave = (l) => {
    const n = Math.round(l * 9);
    return Array.from({ length: n * 2 + 1 }, (_, i) => [
      mix(-l / 2, l / 2, i / (n * 2)),
      i % 2 ? 0.045 : -0.045,
      0,
    ]);
  };
  for (const [x, y, a, l] of [
    [0, h / 2, 0, w],
    [0, -h / 2, 0, w],
    [w / 2, 0, PI / 2, h],
    [-w / 2, 0, PI / 2, h],
  ])
    f.put({ x, y, rz: a }, () => {
      f.box('card', 0, 0.055, 0, l + 0.1, 0.022, d).box('card', 0, -0.055, 0, l + 0.1, 0.022, d);
      f.sweep('card', wave(l), rounded(0.014, d * 0.98));
    });
  for (const z of [-d / 2, d / 2 - 0.02])
    for (const k of [-1, 1])
      f.box('card', 0, k * h * 0.252, z, w, h * 0.494, 0.05).box(
        'card',
        k * w * 0.36,
        0,
        z - 0.06,
        w * 0.26,
        h,
        0.04,
      );
  for (const z of [-d / 2 - 0.05, d / 2 + 0.04]) f.box('nylon', 0, 0, z, w * 1.02, 0.44, 0.012);
  for (let i = 0; i < 4; i++)
    for (const k of [-1, 1])
      f.wire(
        'steel',
        [
          [k * (w / 2 - 0.16), (i - 1.5) * h * 0.2 - 0.1, d / 2],
          [k * (w / 2 - 0.16), (i - 1.5) * h * 0.2 + 0.1, d / 2],
        ],
        0.022,
        5,
      );
}
// a loose bit of confetti, and one streamer let go
export const flake = (f, i) =>
  i % 3
    ? f.plate('horn', round(0.14, 12), -0.05, 0.05)
    : f.box(i % 2 ? 'board' : 'nylon', 0, 0, 0, 0.32, 0.17, 0.16, 0.02);
export function streamer(f, l = 2.6, r = 0.3) {
  f.sweep(
    'paper',
    Array.from({ length: 80 }, (_, i) => [
      r * (1 - (i / 79) * 0.4) * cos(i * 0.42),
      mix(-l / 2, l / 2, i / 79),
      r * (1 - (i / 79) * 0.4) * sin(i * 0.42),
    ]),
    rounded(0.03, 0.24),
    { up: [0, 1, 0] },
  );
}
export const far = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);

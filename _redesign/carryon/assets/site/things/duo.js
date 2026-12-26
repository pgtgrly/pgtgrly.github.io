/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two of them, as the machine sees them: springs, cogs and somebody's sandwich in the robot, and everything the dog has eaten in the dog.
import { arc, coil, curve, round, rounded, TAU } from '../forge.js';
import { spoon, wedge } from './table.js';
import { clip, coin, duck, keys, wheel } from './play.js';
import { ball } from './trip.js';

const { PI } = Math;
const bolt = (f, x, y, z = 0, r = 0.08) =>
  f.put({ x, y, z, rx: PI / 2 }, () =>
    f.lathe(
      'steel',
      [
        [r * 0.5, -0.2],
        [r * 0.5, 0.04],
        [r, 0.05],
        [r * 0.8, 0.1],
      ],
      12,
    ),
  );

// ---- the robot, on his back, from the front. His middle is at (0, 0) and he is about 7 high
export function robot(f) {
  // the head: a rounded box, most of it a screen
  f.put({ y: 2.35 }, () => {
    f.lump('shellac', 0, 0, 0, 3.7, 2.7, 2.3, 0.42, { n: 40 }).lump(
      'shellac',
      0,
      0,
      0,
      3.56,
      2.56,
      2.16,
      0.42,
      { n: 40, hollow: true },
    );
    f.box('slate', 0, 0, 1.0, 2.7, 1.72, 0.16, 0.3).plate('tin', rounded(2.9, 1.92, 0.38), 0.94, 1.1, [
      rounded(2.7, 1.72, 0.3),
    ]);
    f.box('board', 0, 0, 0.62, 2.3, 1.36, 0.04, 0.05);
    for (let i = 0; i < 14; i++)
      f.box(
        i % 3 ? 'tin' : 'steel',
        -1.0 + ((i * 0.618) % 1) * 2,
        -0.56 + ((i * 0.41) % 1) * 0.34,
        0.56,
        0.16,
        0.1,
        0.05,
      );
    f.sweep(
      'nylon',
      curve(
        [
          [-0.3, -0.5, 0.5],
          [-0.4, -0.9, 0.2],
          [0.1, -1.2, 0],
          [0, -1.6, 0],
        ],
        7,
      ),
      rounded(0.42, 0.03),
    );
    for (const k of [-1, 1]) {
      // an ear is a small loudspeaker
      f.put({ x: k * 1.9, rz: (k * PI) / 2 }, () => {
        f.lathe(
          'shellac',
          [
            [0.3, -0.02],
            [0.62, 0],
            [0.62, -0.2],
            [0.5, -0.36],
            [0.26, -0.4],
          ],
          32,
        );
        f.pipe('magnet', 0.3, 0.18, 0.02, 0.22, 26)
          .rod('steel', 0.12, 0.0, 0.26, 16)
          .spring('copper', 0.15, 0.012, -0.04, 0.16, 6, 16, 4);
        f.lathe(
          'paper',
          [
            [0.14, 0.1],
            [0.44, -0.12],
            [0.44, -0.15],
            [0.14, 0.07],
          ],
          28,
          { loop: true },
        );
      });
      for (const y of [-1.02, 1.02]) bolt(f, k * 1.42, y, 0.9);
    }
    // the bent aerial, with its square tip
    f.wire(
      'steel',
      curve(
        [
          [-0.62, 1.2, 0],
          [-0.68, 1.75, 0],
          [-1.02, 2.15, 0],
          [-1.08, 2.6, 0],
        ],
        8,
      ),
      0.05,
      8,
    );
    f.put({ x: -0.66 }, () => f.spring('steel', 0.13, 0.024, 1.36, 1.7, 4)).put({ x: -0.62, y: 1.32 }, () =>
      f.lathe(
        'tin',
        [
          [0.22, -0.06],
          [0.16, 0.1],
        ],
        18,
      ),
    );
    f.box('shellac', -1.1, 2.82, 0, 0.5, 0.5, 0.46, 0.07).box('lamp', -1.1, 2.82, 0, 0.2, 0.2, 0.2, 0.03);
  });
  // the neck
  f.pipe('tin', 0.34, 0.28, 0.72, 1.12, 24);
  f.wire('steel', coil(0.4, 0.74, 1.1, 3.5, 16), 0.035, 6);
  // the body, round in front
  f.lump('shellac', 0, -0.35, 0, 2.5, 2.5, 1.9, 0.62, { n: 34 }).lump(
    'shellac',
    0,
    -0.35,
    0,
    2.38,
    2.38,
    1.78,
    0.62,
    { n: 34, hollow: true },
  );
  f.plate('ivory', round(0.88, 36, 0.94, 0, -0.32), 0.92, 1.0).plate(
    'tin',
    round(0.96, 38, 1.02, 0, -0.32),
    0.9,
    0.98,
    [round(0.88, 36, 0.94, 0, -0.32)],
  );
  f.put({ x: -0.04, y: -0.34, z: 0.1, rz: -0.2 }, () => wedge(f, 0.74)); // it was there when they opened him
  f.box('cell', 0.0, -1.22, -0.4, 0.9, 0.34, 0.34, 0.06);
  f.put({ x: 0.78, y: 0.42, z: -0.5 }, () => wheel(f, 'brass', 0.3, 20, 0.08, 5, 0.3))
    .put({ x: 0.42, y: 0.62, z: -0.5 }, () => wheel(f, 'brass', 0.19, 13, 0.08, 0))
    .put({ x: -0.8, y: 0.42, z: -0.5 }, () => wheel(f, 'brass', 0.24, 16, 0.08, 4, 0.3));
  // short legs on springs, flat feet
  for (const k of [-1, 1])
    f.put({ x: k * 0.66, y: -1.5 }, () => {
      f.spring('steel', 0.2, 0.035, -0.42, 0.2, 5, 14, 6).rod('steel', 0.07, -0.5, 0.3, 10);
      f.lump('shellac', k * 0.1, -0.68, 0.1, 1.06, 0.62, 1.3, 0.6, { n: 24 }).lump(
        'shellac',
        k * 0.1,
        -0.66,
        0.1,
        0.94,
        0.5,
        1.18,
        0.6,
        { n: 24, hollow: true },
      );
      f.box('rubber', k * 0.1, -0.98, 0.1, 1.06, 0.1, 1.2, 0.04);
      for (const x of [-0.24, 0.24])
        f.put({ x: k * 0.1 + x, y: -0.8 }, () => f.rod('steel', 0.04, -0.14, 0.16, 8));
    });
  // the arm that holds on to the mug
  f.put({ x: 1.2, y: 0.16 }, () => {
    f.ball('tin', 0, 0, 0, 0.24, 16);
    f.wire(
      'shellac',
      curve(
        [
          [0.1, -0.08, 0],
          [0.5, -0.4, 0.1],
          [0.62, -0.86, 0.3],
        ],
        7,
      ),
      0.17,
      12,
    );
    f.wire(
      'steel',
      curve(
        [
          [0.1, -0.08, 0],
          [0.5, -0.4, 0.1],
          [0.62, -0.86, 0.3],
        ],
        7,
      ),
      0.05,
      8,
    );
    f.lump('shellac', 0.66, -0.98, 0.36, 0.5, 0.46, 0.5, 0.8, { n: 16 });
    f.put({ x: 1.12, y: -0.96, z: 0.4 }, () => {
      f.lathe(
        'stone',
        [
          [0, -0.5],
          [0.4, -0.5],
          [0.44, -0.42],
          [0.44, 0.5],
          [0.38, 0.5],
          [0.38, -0.38],
          [0, -0.42],
        ],
        32,
      );
      f.lathe(
        'water',
        [
          [0, -0.42],
          [0.38, -0.38],
          [0.38, 0.28],
          [0, 0.28],
        ],
        28,
      );
      f.wire(
        'stone',
        curve(
          [
            [0.42, 0.28, 0],
            [0.7, 0.3, 0],
            [0.78, 0, 0],
            [0.66, -0.26, 0],
            [0.42, -0.24, 0],
          ],
          6,
        ),
        0.055,
        8,
      );
    });
  });
}
// his eyes, by themselves, so that he can blink. How he looks: 'awake' two tall lights, 'glad' two arches
export function eyes(f, how = 'awake') {
  for (const k of [-1, 1])
    f.put({ x: k * 0.52, y: 2.35, z: 1.12 }, () =>
      how === 'glad'
        ? f.sweep('lamp', arc(0, -0.2, 0.3, 0.42, 0.2, PI - 0.2, 14), rounded(0.16, 0.12))
        : f.box('lamp', 0, 0, 0, 0.36, 0.86, 0.12, 0.05),
    );
}
// the arm he waves with: the shoulder is at (0, 0)
export const SHOULDER = [-1.2, 0.2];
export function arm(f) {
  const line = curve(
    [
      [0, 0, 0],
      [-0.62, 0.22, 0.1],
      [-0.96, 0.86, 0.2],
    ],
    8,
  );
  f.ball('tin', 0, 0, 0, 0.24, 16).wire('shellac', line, 0.18, 12).wire('steel', line, 0.05, 8);
  f.put({ x: -0.62, y: 0.22, z: 0.1, rx: PI / 2 }, () =>
    f.rod('steel', 0.1, -0.24, 0.24, 14).pipe('tin', 0.2, 0.12, -0.2, 0.2, 18),
  );
  f.put({ x: -1.04, y: 1.06, z: 0.2, rz: 0.3 }, () => {
    f.lump('shellac', 0, 0.06, 0, 0.56, 0.56, 0.4, 0.8, { n: 18 });
    for (const [x, y, a] of [
      [-0.22, 0.26, 0.5],
      [0, 0.36, 0],
      [0.22, 0.26, -0.5],
    ])
      f.put({ x, y, rz: a }, () =>
        f.lump('shellac', 0, 0.08, 0, 0.19, 0.42, 0.22, 0.8, { n: 10 }).rod('steel', 0.03, -0.12, 0.2, 6),
      );
    f.put({ x: 0.3, y: -0.02, rz: -1.1 }, () =>
      f.lump('shellac', 0, 0.06, 0, 0.19, 0.36, 0.22, 0.8, { n: 10 }),
    );
  });
}

// ---- the dog, from the side, looking to the right. About 7 long and 6 high; the middle of the back half is near (0, 0)
export function dog(f) {
  const body = (k) =>
    curve(
      [
        [-2.0, 0.02, 0.5],
        [-1.7, 0.05, 0.86],
        [-0.7, 0.02, 1.02],
        [0.5, 0.04, 1.02],
        [1.3, 0.12, 0.92],
        [1.75, 0.22, 0.6],
      ],
      6,
    ).map(([x, y, r]) =>
      round(Math.max(0.05, r - k), 30, Math.max(0.05, r * 0.96 - k)).map(([a, b]) => [
        x * (1 - k * 0.5),
        y + b,
        a,
      ]),
    );
  f.loft('ivory', body(0)).loft('ivory', body(0.07), { hollow: true });
  f.loft(
    'teal',
    body(-0.02)
      .slice(2, -4)
      .map((ring) => ring.map(([x, y, z]) => [x, y < -0.1 ? y : -0.1 + (y + 0.1) * 0.04, z])),
  ).loft(
    'teal',
    body(0.05)
      .slice(2, -4)
      .map((ring) => ring.map(([x, y, z]) => [x, y < -0.14 ? y : -0.14 + (y + 0.14) * 0.04, z])),
    { hollow: true },
  ); // the lower half
  // the pad on the hip, shaped like a plus
  f.put({ x: -1.24, y: -0.28, z: 0.98 }, () => {
    const a = 0.13,
      b = 0.4;
    f.plate(
      'tin',
      [
        [-a, -b],
        [a, -b],
        [a, -a],
        [b, -a],
        [b, a],
        [a, a],
        [a, b],
        [-a, b],
        [-a, a],
        [-b, a],
        [-b, -a],
        [-a, -a],
      ],
      -0.02,
      0.1,
    );
    f.put({ rx: PI / 2 }, () => f.pipe('rubber', 0.62, 0.52, -0.02, 0.05, 32));
  });
  // legs on springs
  for (const [x, z, far] of [
    [-1.3, 0.55, 0],
    [1.22, 0.55, 0],
    [-0.86, -0.55, 1],
    [1.58, -0.55, 1],
  ])
    f.put({ x, y: -0.82, z }, () => {
      f.lathe(
        'ivory',
        [
          [0.32, -0.36],
          [0.36, 0],
          [0.3, 0.24],
        ],
        20,
      ).pipe('steel', 0.11, 0.07, -1.3, 0, 12);
      f.spring('steel', 0.2, 0.03, -1.1, -0.36, 6, 14, 5);
      f.lathe(
        'tin',
        [
          [0.24, -1.16],
          [0.26, -1.08],
          [0.24, -1.02],
        ],
        18,
      );
      f.lump(far ? 'teal' : 'ivory', 0.16, -1.36, 0, 0.92, 0.48, 0.66, 0.6, { n: 20 }).box(
        'rubber',
        0.16,
        -1.6,
        0,
        0.86,
        0.07,
        0.6,
        0.02,
      );
      bolt(f, 0, -0.04, 0.2, 0.1);
    });
  // a small motor for the tail, cells, a cog or two
  f.put({ x: -1.62, y: 0.42, rz: PI / 2 }, () =>
    f
      .pipe('tin', 0.27, 0.23, -0.3, 0.3, 22)
      .pipe('magnet', 0.22, 0.16, -0.2, 0.2, 20)
      .rod('steel', 0.04, -0.42, 0.46, 8)
      .spring('copper', 0.12, 0.018, -0.16, 0.16, 8, 12, 5),
  );
  f.put({ x: 1.32, y: 0.46, z: -0.3 }, () => wheel(f, 'brass', 0.28, 18, 0.08, 5, 0.3));
  // the collar, with its bell
  f.put({ x: 1.72, y: 0.72, rz: -0.62 }, () => {
    f.pipe('shellac', 0.72, 0.64, -0.14, 0.14, 34);
    f.put({ x: 0.72, y: -0.22 }, () =>
      f
        .ball('brass', 0, 0, 0, 0.2, 16)
        .lump('brass', 0, 0, 0, 0.33, 0.33, 0.33, 1, { n: 14, hollow: true })
        .ball('steel', 0.02, -0.04, 0, 0.06, 8),
    );
    f.wire('steel', coil(0.5, -0.3, 0.3, 3, 16), 0.035, 6);
  });
}
// the head by itself, so that it can tilt: the neck is at (0, 0)
export const NECK = [2.02, 1.12];
export function doghead(f) {
  f.put({ x: 0.3, y: 0.72 }, () => {
    f.lump('ivory', 0, 0, 0, 2.0, 1.76, 1.6, 0.6, { n: 32 }).lump('ivory', 0, 0, 0, 1.88, 1.64, 1.48, 0.6, {
      n: 32,
      hollow: true,
    });
    f.lump('ivory', 1.18, -0.42, 0, 1.3, 0.76, 1.0, 0.6, { n: 26 }).lump(
      'ivory',
      1.14,
      -0.42,
      0,
      1.2,
      0.64,
      0.88,
      0.6,
      { n: 26, hollow: true },
    );
    f.lump('rubber', 1.82, -0.2, 0, 0.26, 0.24, 0.32, 0.9, { n: 14 });
    f.box('slate', 0.2, 0.1, 0.76, 1.24, 1.0, 0.12, 0.2).plate(
      'tin',
      rounded(1.36, 1.12, 0.26).map(([x, y]) => [x + 0.2, y + 0.1]),
      0.7,
      0.8,
      [rounded(1.24, 1.0, 0.2).map(([x, y]) => [x + 0.2, y + 0.1])],
    );
    f.box('board', -0.1, 0.0, 0.0, 0.9, 0.9, 0.04, 0.05);
    for (let i = 0; i < 9; i++)
      f.box(
        i % 2 ? 'steel' : 'tin',
        -0.4 + (i % 3) * 0.28,
        -0.3 + Math.floor(i / 3) * 0.26,
        -0.05,
        0.12,
        0.09,
        0.05,
      );
    f.wire(
      'nylon',
      curve(
        [
          [1.72, -0.62, 0.36],
          [1.3, -0.74, 0.46],
          [0.8, -0.6, 0.5],
        ],
        6,
      ),
      0.03,
      5,
    ); // the mouth
    f.wire(
      'steel',
      [
        [0.04, 0.84, 0],
        [0.04, 1.32, 0],
      ],
      0.045,
      8,
    )
      .box('shellac', 0.04, 1.5, 0, 0.42, 0.42, 0.4, 0.06)
      .box('lamp', 0.04, 1.5, 0, 0.16, 0.16, 0.16, 0.02);
    // one ear, and it flops
    const ear = curve(
      [
        [-0.5, 0.86],
        [-0.86, 0.9],
        [-1.14, 0.5],
        [-1.2, -0.24],
        [-0.96, -0.62],
        [-0.7, -0.3],
        [-0.62, 0.3],
      ].map(([x, y]) => [x, y, 0]),
      5,
      true,
    ).map(([x, y]) => [x, y]);
    f.plate('teal', ear, 0.72, 0.92).wire(
      'steel',
      curve(
        [
          [-0.6, 0.74, 0.82],
          [-0.92, 0.6, 0.82],
          [-0.98, -0.1, 0.82],
          [-0.92, -0.42, 0.82],
        ],
        6,
      ),
      0.035,
      6,
    );
    f.put({ x: -0.56, y: 0.78, z: 0.84, rx: PI / 2 }, () => f.rod('shellac', 0.14, -0.16, 0.16, 16));
  });
}
export function dogeyes(f, how = 'awake') {
  for (const x of [0.22, 0.78])
    f.put({ x, y: 0.84, z: 0.84 }, () =>
      how === 'glad'
        ? f.sweep('lamp', arc(0, -0.1, 0.17, 0.24, 0.2, PI - 0.2, 12), rounded(0.11, 0.1))
        : f.box('lamp', 0, 0, 0, 0.2, 0.5, 0.1, 0.04),
    );
}
// the tail: it starts at (0, 0)
export const RUMP = [-1.96, 0.42];
export function tail(f) {
  const line = curve(
    [
      [0, 0, 0],
      [-0.42, 0.14, 0],
      [-0.7, 0.62, 0],
      [-0.78, 1.3, 0],
    ],
    8,
  );
  f.wire('steel', line, 0.06, 8).wire('teal', line, 0.11, 9);
  f.box('ivory', -0.79, 1.44, 0, 0.36, 0.36, 0.34, 0.06);
}
// what he has eaten so far: [what, where it lies, how it is made]
export const MEALS = [
  ['duck', { x: -0.38, y: -0.3, z: 0.1, rz: 0.16 }, (f) => duck(f, 0.62)],
  ['ball', { x: 0.7, y: -0.4, z: -0.3 }, (f) => ball(f, 0.46)],
  ['spoon', { x: 0.0, y: 0.42, z: 0.25, rz: -1.42 }, (f) => spoon(f, 2.3, 0.42)],
  ['keys', { x: 1.24, y: 0.08, z: 0.2, rz: 0.3 }, (f) => keys(f, 0.42)],
  ['coin', { x: 0.2, y: -0.76, z: 0.3 }, (f) => coin(f, 0.19, 'brass')],
  ['coin', { x: -1.28, y: -0.62, z: -0.2 }, (f) => coin(f, 0.15)],
  ['clip', { x: 1.2, y: -0.62, z: 0.36, rz: 1.1 }, (f) => clip(f, 0.5)],
  [
    'sock',
    { x: -1.36, y: 0.02, z: -0.4, rz: 0.4 },
    (f) => {
      const o = curve(
        [
          [-0.2, 0.5, 0],
          [0.12, 0.5, 0],
          [0.12, 0.0, 0],
          [0.5, -0.24, 0],
          [0.42, -0.5, 0],
          [0.0, -0.46, 0],
          [-0.24, -0.2, 0],
        ],
        5,
        true,
      ).map(([x, y]) => [x, y]);
      f.plate('wool', o, -0.09, 0.09);
      for (let i = 0; i < 4; i++) f.box('wool', -0.04, 0.4 - i * 0.09, 0, 0.34, 0.035, 0.24);
    },
  ],
];
export const bone = (f, l = 1.8) => {
  f.rod('stone', 0.16, -l * 0.36, l * 0.36, 14);
  for (const k of [-1, 1]) for (const q of [-1, 1]) f.ball('stone', q * 0.17, k * l * 0.4, 0, 0.24, 14);
};
export const turns = TAU;

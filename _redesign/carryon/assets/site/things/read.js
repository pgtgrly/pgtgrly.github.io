/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bag of reading: a book for every post, with its title on the spine and something kept between the pages, a notebook, pens.
import { arc, coil, curve, round, rounded, TAU } from '../forge.js';
import { spell } from './letters.js';
import { coin, clip, keys } from './play.js';

const { sin, cos, PI, max } = Math;

// what somebody left in it to find the place: a pressed flower, a leaf, a feather, a key, a photograph of a dog, a ticket
const KEPT = [
  (f) => {
    f.wire(
      'leaf',
      curve(
        [
          [0, -1.6, 0],
          [0.12, -0.4, 0],
          [0, 0.6, 0],
        ],
        8,
      ),
      0.05,
      5,
    );
    for (let i = 0; i < 9; i++)
      f.put({ y: 0.9, rz: (i / 9) * TAU }, () =>
        f.plate(
          'food',
          curve(
            [
              [0, 0.18, 0],
              [0.2, 0.5, 0],
              [0, 0.92, 0],
              [-0.2, 0.5, 0],
            ],
            5,
            true,
          ).map(([x, y]) => [x, y]),
          -0.05,
          0.05,
        ),
      );
    f.put({ y: 0.9 }, () => f.plate('horn', round(0.24, 20), -0.06, 0.06));
    for (const k of [-1, 1])
      f.plate(
        'food',
        curve(
          [
            [0, -0.9, 0],
            [k * 0.4, -0.7, 0],
            [k * 0.9, -0.3, 0],
            [k * 0.3, -0.5, 0],
          ],
          5,
          true,
        ).map(([x, y]) => [x, y]),
        -0.04,
        0.04,
      );
  },
  (f) => {
    const n = 26,
      side = Array.from({ length: n + 1 }, (_, i) => [
        0.95 * sin((i / n) * PI) ** 0.8 * (i % 2 ? 0.88 : 1),
        -1.2 + (i / n) * 2.6,
      ]);
    f.plate(
      'food',
      [
        ...side,
        ...side
          .slice(1, -1)
          .reverse()
          .map(([x, y]) => [-x, y]),
      ],
      -0.04,
      0.04,
    ).wire(
      'horn',
      [
        [0, -1.9, 0],
        [0, 1.4, 0],
      ],
      0.035,
      5,
    );
    for (let i = 0; i < 6; i++)
      for (const k of [-1, 1])
        f.wire(
          'horn',
          [
            [0, -0.9 + i * 0.34, 0],
            [k * 0.7 * sin(((i + 1.4) / 7.4) * PI), -0.5 + i * 0.34, 0],
          ],
          0.02,
          4,
        );
  },
  (f) => {
    f.wire(
      'horn',
      curve(
        [
          [0.1, -2, 0],
          [0, -0.6, 0],
          [0.1, 1.7, 0],
        ],
        9,
      ),
      0.045,
      6,
    );
    for (let i = 0; i < 46; i++)
      for (const k of [-1, 1])
        f.wire(
          'horn',
          [
            [0.02, -1.0 + i * 0.056, 0],
            [k * (0.2 + 0.42 * sin((i / 46) * PI)), -0.7 + i * 0.058, 0],
          ],
          0.02,
          4,
        );
  },
  (f) => f.put({ y: 0.7, s: 1.5 }, () => keys(f, 1)),
  (f) => {
    f.plate('card', rounded(2.4, 3), -0.03, 0.03).plate(
      'tin',
      rounded(2.0, 2.0).map(([x, y]) => [x, y + 0.3]),
      0.03,
      0.045,
    );
    f.put({ y: 0.2, z: 0.05 }, () => {
      f.plate(
        'steel',
        curve(
          [
            [-0.5, 0.2, 0],
            [-0.5, 0.66, 0],
            [0.2, 0.66, 0],
            [0.3, 0.2, 0],
            [0.8, 0.12, 0],
            [0.76, -0.12, 0],
            [0.1, -0.16, 0],
            [-0.4, -0.1, 0],
          ],
          4,
          true,
        ).map(([x, y]) => [x, y]),
        0,
        0.04,
        [round(0.07, 10, 0.12, -0.1, 0.3), round(0.07, 10, 0.12, 0.14, 0.3)],
      );
      f.plate(
        'steel',
        curve(
          [
            [-0.56, 0.6, 0],
            [-0.84, 0.5, 0],
            [-0.8, -0.1, 0],
            [-0.6, 0.1, 0],
          ],
          4,
          true,
        ).map(([x, y]) => [x, y]),
        0,
        0.05,
      );
    });
    f.put({ x: 0.9, y: 1.4, z: 0.1 }, () => clip(f, 0.9));
  },
  (f) => {
    f.plate('card', rounded(1.5, 3.4, 0.05), -0.04, 0.04, [round(0.16, 16, 0.16, 0, 1.4)]).wire(
      'nylon',
      curve(
        [
          [0, 1.4, 0],
          [0.2, 2.0, 0],
          [-0.1, 2.5, 0],
          [0.3, 3.0, 0],
        ],
        7,
      ),
      0.05,
      5,
    );
    f.put({ y: -0.2, z: 0.05, s: 3 }, () => coin(f, 0.17, 'brass'));
  },
];

// a book standing with its spine to you: `w` thick, `h` high, `d` deep. Turn it a quarter and the machine looks through its pages
export function book(f, title, i, { w = 1.3, h = 7, d = 4.6 } = {}) {
  const z = d / 2,
    cloth = i % 3 === 1 ? 'leather' : 'card';
  // boards, back, and the hinge between them
  for (const k of [-1, 1])
    f.box(cloth, k * (w / 2 - 0.035), 0, -0.05, 0.075, h, d - 0.25).box(
      'nylon',
      k * (w / 2 - 0.035),
      0,
      z - 0.22,
      0.05,
      h,
      0.12,
    );
  f.sweep(
    cloth,
    curve(
      [
        [-w / 2, 0, z - 0.2],
        [-w * 0.3, 0, z - 0.04],
        [w * 0.3, 0, z - 0.04],
        [w / 2, 0, z - 0.2],
      ],
      5,
    ),
    [
      [-h / 2, -0.03],
      [h / 2, -0.03],
      [h / 2, 0.03],
      [-h / 2, 0.03],
    ].map(([a, b]) => [b, a]),
    { up: [0, 1, 0] },
  );
  // the pages, in gatherings, each sewn with thread
  const n = max(5, Math.round((w - 0.2) / 0.105)),
    gap = (w - 0.17) / n;
  for (let k = 0; k < n; k++) {
    const x = -(w - 0.17) / 2 + (k + 0.5) * gap;
    f.box('leaf', x, 0, -0.12, gap * 0.52, h - 0.28, d - 0.46);
    for (const y of [-0.36, -0.12, 0.12, 0.36]) f.box('nylon', x, y * h, z - 0.34, gap * 0.3, 0.3, 0.05);
  }
  for (const y of [-1, 1])
    f.wire(
      'nylon',
      curve(
        [
          [-w * 0.38, y * (h / 2 - 0.12), z - 0.24],
          [0, y * (h / 2 - 0.1), z - 0.14],
          [w * 0.38, y * (h / 2 - 0.12), z - 0.24],
        ],
        5,
      ),
      0.05,
      6,
    );
  // the title, stamped in metal, and two lines above and below it
  f.put({ z: z + 0.01, rz: -PI / 2 }, () =>
    spell(f, 'brass', title, Math.min(0.92, w * 0.62), 0, 0.1, { most: h - 1.5, weight: 800 }),
  );
  for (const y of [-1, 1])
    for (const q of [0.24, 0.36]) f.box('brass', 0, y * (h / 2 - q), z + 0.02, w * 0.8, 0.045, 0.05);
  // a ribbon, and what was kept
  f.sweep(
    'nylon',
    curve(
      [
        [0.1, h / 2 - 0.1, z - 0.6],
        [0.12, 0, -z + 0.8],
        [0.1, -h / 2 - 0.1, -z + 1.0],
        [0.24, -h / 2 - 0.6, -z + 1.1],
      ],
      7,
    ),
    rounded(0.16, 0.02),
  );
  f.put({ y: 0.2, ry: PI / 2, s: h / 6.4, sz: [3.4, 3.4, 3.4, 0.7, 1, 1][i % 6] }, () =>
    KEPT[i % KEPT.length](f),
  );
}
// a pen with a spring in it
export function pen(f, l = 4) {
  f.put({ s: l / 4 }, () => {
    f.lathe(
      'plastic',
      [
        [0.06, -1.86],
        [0.16, -1.4],
        [0.2, -0.6],
        [0.2, 1.5],
        [0.17, 1.6],
        [0.1, 1.6],
        [0.15, 1.46],
        [0.16, -0.6],
        [0.12, -1.38],
        [0.045, -1.84],
      ],
      24,
      { loop: true },
    );
    f.pipe('steel', 0.215, 0.19, -0.2, -0.06, 22).lathe(
      'steel',
      [
        [0.02, -2.02],
        [0.045, -1.8],
        [0.06, -1.4],
        [0.06, -1.3],
      ],
      12,
    );
    f.pipe('plastic', 0.07, 0.05, -1.36, 1.0, 14)
      .rod('nylon', 0.05, -1.34, 0.42, 12)
      .ball('steel', 0, -2.02, 0, 0.026, 8);
    f.spring('steel', 0.1, 0.014, -1.5, -0.7, 10, 12, 5);
    f.pipe('brass', 0.12, 0.08, 1.0, 1.3, 14)
      .rod('steel', 0.075, 1.24, 1.98, 14)
      .ball('steel', 0, 1.96, 0, 0.08, 12);
    f.sweep(
      'steel',
      curve(
        [
          [0, 1.52, 0.2],
          [0, 1.5, 0.34],
          [0, 0.6, 0.27],
          [0, 0.4, 0.3],
        ],
        6,
      ),
      rounded(0.13, 0.03),
      { up: [0, 0, 1] },
    );
  });
}
// a notebook on a wire, half of it written in
export function notebook(f, w = 5, h = 6.6) {
  f.box('card', 0.1, 0, -0.26, w, h, 0.07, 0.2).box('card', 0.1, 0, 0.22, w, h, 0.07, 0.2);
  for (let i = 0; i < 5; i++)
    f.put({ rz: (i - 2) * 0.004, x: 0.08 + i * 0.012 }, () =>
      f.box('paper', 0, 0, -0.18 + i * 0.08, w - 0.14, h - 0.16, 0.045, 0.14),
    );
  const n = Math.round(h / 0.27);
  for (let i = 0; i < n; i++) {
    const y = -h / 2 + 0.24 + i * ((h - 0.48) / (n - 1));
    f.wire(
      'steel',
      arc(-w / 2 + 0.16, 0, 0.24, 0.34, 0.25, TAU - 0.25, 16).map(([x, q]) => [x, y, q]),
      0.028,
      5,
    );
  }
  // somebody has been drawing in it, with a pencil pressed hard
  for (let i = 0; i < 9; i++)
    f.wire(
      'lead',
      Array.from({ length: 40 }, (_, k) => [
        -w * 0.32 + (k / 39) * w * (i === 4 || i === 8 ? 0.36 : 0.74),
        h * 0.4 - i * 0.36 + 0.06 * sin(k * 2.1 + i) * cos(k * 0.7),
        0.27,
      ]),
      0.017,
      4,
    );
  f.put({ x: 0.3, y: -h * 0.28, z: 0.27 }, () => {
    f.wire('lead', arc(0, 0, 0.8, 0.8, 0, TAU, 40), 0.022, 4).wire(
      'lead',
      coil(0.05, 0.8, 1.2, 1.5, 9).map(([x, y]) => [x + 0.5, y]),
      0.022,
      4,
    );
    for (const k of [-1, 1])
      f.wire(
        'lead',
        [
          [k * 0.26, 0.05, 0],
          [k * 0.26, 0.32, 0],
        ],
        0.04,
        5,
      );
    f.wire('lead', arc(0, -0.08, 0.42, 0.36, PI + 0.3, TAU - 0.3, 14), 0.025, 4);
  });
}
export function sharpener(f, s = 1) {
  f.put({ s }, () => {
    f.plate(
      'tin',
      [
        [-0.36, -0.5],
        [0.36, -0.5],
        [0.3, 0.5],
        [-0.3, 0.5],
      ],
      -0.2,
      0.12,
    );
    f.put({ rz: 0.09, z: 0.15 }, () =>
      f.plate('steel', rounded(0.44, 1.0, 0.03), 0, 0.03, [round(0.08, 14)]),
    );
    f.put({ z: 0.16, rx: PI / 2 }, () =>
      f.lathe(
        'brass',
        [
          [0.07, -0.3],
          [0.07, 0.02],
          [0.13, 0.03],
          [0.1, 0.08],
        ],
        14,
      ),
    );
    for (let i = 0; i < 6; i++)
      for (const k of [-1, 1]) f.box('tin', k * 0.36, -0.4 + i * 0.15, -0.04, 0.05, 0.06, 0.3);
  });
}
// a cloth bag with two long handles
export function tote(f, w, h) {
  for (const z of [-0.6, 0.6]) {
    f.sheet(
      'cloth',
      (u, v) => [
        (u - 0.5) * w * (1 + 0.02 * sin(v * 5)),
        (v - 0.5) * h + 0.06 * sin(u * 9 + z),
        z + 0.08 * sin(u * 8 + v * 3),
      ],
      22,
      18,
      0.1,
    );
    f.box('cloth', 0, h / 2 - 0.3, z, w * 1.005, 0.6, 0.12, 0.05);
    f.sweep(
      'nylon',
      curve(
        [
          [-w * 0.26, h / 2 - 0.7, z],
          [-w * 0.27, h / 2 + 0.8, z],
          [-w * 0.12, h / 2 + 2.1, z * 0.6],
          [w * 0.12, h / 2 + 2.1 + z * 0.3, z * 0.6],
          [w * 0.27, h / 2 + 0.8, z],
          [w * 0.26, h / 2 - 0.7, z],
        ],
        9,
      ),
      rounded(0.44, 0.07, 0.03, 2),
    );
    for (const k of [-1, 1])
      f.put({ x: k * w * 0.26, y: h / 2 - 0.42, z: z + 0.08 }, () =>
        f.wire(
          'nylon',
          [
            [-0.2, -0.2, 0],
            [0.2, 0.2, 0],
            [0.2, -0.2, 0],
            [-0.2, 0.2, 0],
          ],
          0.03,
          4,
          { closed: true },
        ),
      );
  }
  f.wire(
    'cloth',
    [
      [-w / 2, h / 2, 0],
      [-w / 2, -h / 2 + 0.2, 0],
      [-w / 2 + 0.2, -h / 2, 0],
      [w / 2 - 0.2, -h / 2, 0],
      [w / 2, -h / 2 + 0.2, 0],
      [w / 2, h / 2, 0],
    ],
    0.16,
    6,
  );
}

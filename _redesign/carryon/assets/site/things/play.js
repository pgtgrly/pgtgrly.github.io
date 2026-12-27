/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Things to play with, and things that tick: a wooden railway, a clock, a duck, a music box, keys, coins, a kite reel.
import { curve, mix, round, rounded, TAU } from '../forge.js';

const { sin, cos, PI, max } = Math;

export function wheel(f, mat, r, teeth, thick, spokes = 5, bore = 0.25) {
  const out = [];
  for (let i = 0; i < teeth; i++)
    for (const [k, q] of [
      [0, 0.93],
      [0.22, 1.04],
      [0.48, 1.04],
      [0.7, 0.93],
    ])
      out.push([r * q * cos(((i + k) / teeth) * TAU), r * q * sin(((i + k) / teeth) * TAU)]);
  const holes = [];
  if (spokes)
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * TAU,
        g = 0.2,
        e = TAU / spokes - g,
        big = Array.from({ length: 9 }, (_, k) => [
          r * 0.8 * cos(a + (k / 8) * e),
          r * 0.8 * sin(a + (k / 8) * e),
        ]),
        small = Array.from({ length: 5 }, (_, k) => [
          r * bore * cos(a + e * 0.12 + (1 - k / 4) * e * 0.76),
          r * bore * sin(a + e * 0.12 + (1 - k / 4) * e * 0.76),
        ]);
      holes.push([...big, ...small]);
    }
  f.plate(mat, out, -thick / 2, thick / 2, holes);
}

// the wheels of the clock: where, how big, how many teeth, how high, how many spokes, and how fast it goes round (the balance swings instead)
export const COGS = [
  [-0.36, 0.3, 0.42, 44, 0.0, 5, 0.12],
  [0.2, 0.16, 0.24, 26, 0.05, 4, -0.2],
  [0.44, -0.2, 0.3, 34, -0.04, 5, 0.16],
  [0.02, -0.4, 0.2, 22, 0.06, 0, -0.24],
  [-0.44, -0.36, 0.33, 36, -0.07, 6, 0.15],
];
export const cog = (f, i, r = 1.2) =>
  f.put({ s: r / 1.2 }, () => {
    const [, , q, n, , k] = COGS[i];
    wheel(f, 'brass', q, n, 0.045, k, 0.26);
    f.put({ rx: PI / 2 }, () => f.rod('steel', 0.03, -0.2, 0.2, 10));
    f.put({ z: 0.06 }, () => wheel(f, 'steel', q * 0.24, 9, 0.07, 0));
  });
export const BALANCE = [0.36, 0.52];
export const balance = (f, r = 1.2) =>
  f.put({ s: r / 1.2 }, () => {
    f.hoop('brass', 0, 0, 0.08, 0.25, 0.022, { n: 36 });
    f.box('brass', 0, 0, 0.08, 0.48, 0.04, 0.03);
    f.wire(
      'steel',
      Array.from({ length: 110 }, (_, i) => [
        (0.03 + i * 0.0014) * cos(i * 0.3),
        (0.03 + i * 0.0014) * sin(i * 0.3),
        0.1,
      ]),
      0.006,
      4,
    );
    f.put({ rx: PI / 2 }, () => f.rod('steel', 0.02, -0.2, 0.2, 8));
  });
// a travelling clock with its back off: a rim, a train of brass wheels, two springs, and the balance. `still`: with its wheels in it
export function clock(f, r = 1.2, still = true) {
  f.put({ s: r / 1.2 }, () => {
    f.put({ rx: PI / 2 }, () => {
      f.lathe(
        'steel',
        [
          [1.06, -0.3],
          [1.2, -0.26],
          [1.2, 0.26],
          [1.1, 0.32],
          [1.06, 0.3],
          [1.14, 0.22],
          [1.14, -0.24],
          [1.06, -0.28],
        ],
        72,
        { loop: true },
      );
      f.pipe('brass', 1.09, 1.03, 0.2, 0.28, 60);
      f.rod('glass', 1.05, 0.27, 0.285, 48);
      f.rod('steel', 1.13, -0.27, -0.262, 48);
    });
    for (let i = 0; i < 12; i++)
      f.put({ rz: (i / 12) * TAU }, () =>
        f.box('brass', 0, 0.9, 0.2, i % 3 ? 0.035 : 0.07, i % 3 ? 0.1 : 0.18, 0.05),
      );
    if (still) {
      COGS.forEach(([x, y, , , z], i) => f.put({ x, y, z }, () => cog(f, i)));
      f.put({ x: BALANCE[0], y: BALANCE[1] }, () => balance(f));
    }
    // the mainspring, wound tight in its barrel
    f.sweep(
      'steel',
      Array.from({ length: 200 }, (_, i) => [
        -0.36 + (0.08 + i * 0.00145) * cos(i * 0.21),
        0.3 + (0.08 + i * 0.00145) * sin(i * 0.21),
        -0.12,
      ]),
      rounded(0.01, 0.14),
    );
    // ten past ten
    f.put({ rz: 0.96, z: 0.22 }, () =>
      f.plate(
        'steel',
        [
          [-0.05, -0.12],
          [0.05, -0.12],
          [0.07, 0.36],
          [0, 0.56],
          [-0.07, 0.36],
        ],
        -0.015,
        0.015,
      ),
    );
    f.put({ rz: -1.05, z: 0.25 }, () =>
      f.plate(
        'steel',
        [
          [-0.035, -0.16],
          [0.035, -0.16],
          [0.045, 0.6],
          [0, 0.84],
          [-0.045, 0.6],
        ],
        -0.015,
        0.015,
      ),
    );
    f.put({ rx: PI / 2 }, () => f.rod('brass', 0.07, 0.1, 0.3, 14));
    f.put({ x: 0.1, y: -0.1, z: -0.36 }, () =>
      f
        .plate(
          'steel',
          [...round(0.15, 14, 0.12, -0.17), [-0.05, 0.03], [0.05, 0.03]].slice(0, 14),
          -0.02,
          0.02,
        )
        .plate('steel', round(0.15, 14, 0.12, 0.17), -0.02, 0.02)
        .put({ rx: PI / 2 }, () => f.rod('steel', 0.05, -0.02, 0.2, 10)),
    );
  });
}

// wooden railway: a bent piece of track with a knob at one end and a hole for the next one at the other
export function track(f, line, w = 0.62) {
  const q = w / 2,
    g = q * 0.62,
    d = q * 0.17;
  f.sweep('beech', line, [
    [-q, -0.17],
    [q, -0.17],
    [q, 0.17],
    [g + d, 0.17],
    [g + d, 0.05],
    [g - d, 0.05],
    [g - d, 0.17],
    [-g + d, 0.17],
    [-g + d, 0.05],
    [-g - d, 0.05],
    [-g - d, 0.17],
    [-q, 0.17],
  ]);
  const [a, b] = [line.at(-1), line.at(-2)],
    t = Math.atan2(a[1] - b[1], a[0] - b[0]);
  f.put({ x: a[0], y: a[1], rz: t }, () => {
    f.box('beech', 0.06, 0, 0, 0.14, 0.09, 0.3);
    f.put({ x: 0.17, rx: PI / 2 }, () => f.rod('beech', 0.09, -0.15, 0.15, 18));
  });
}

// the engine, on its side: boiler, chimney, cab, wheels on steel axles, magnets at both ends. It points to the left
export function engine(f, l = 1.9) {
  f.put({ s: l / 1.9 }, () => {
    f.box('beech', 0, -0.2, 0, 1.7, 0.2, 0.46, 0.05);
    f.put({ x: -0.3, y: 0.1, rz: PI / 2 }, () =>
      f.lathe(
        'wood',
        [
          [0.2, -0.62],
          [0.24, -0.56],
          [0.24, 0.5],
          [0.2, 0.55],
        ],
        26,
      ),
    );
    f.box('beech', 0.55, 0.18, 0, 0.55, 0.6, 0.46, 0.03);
    f.box('wood', 0.55, 0.52, 0, 0.72, 0.1, 0.56, 0.04);
    f.put({ x: 0.55, y: 0.24 }, () => f.lump('beech', 0, 0, 0, 0.3, 0.28, 0.48, 0.2, { hollow: true }));
    f.put({ x: -0.62, y: 0.3 }, () =>
      f.lathe(
        'wood',
        [
          [0.07, 0],
          [0.07, 0.2],
          [0.13, 0.32],
          [0.1, 0.32],
          [0.05, 0.2],
          [0.05, 0],
        ],
        18,
        { loop: true },
      ),
    );
    f.put({ x: -0.22, y: 0.32 }, () =>
      f.lathe(
        'brass',
        [
          [0.09, 0],
          [0.09, 0.06],
          [0.05, 0.13],
          [0, 0.15],
        ],
        16,
      ),
    );
    for (const x of [-0.55, -0.05, 0.5]) {
      f.put({ x, y: -0.34, rx: PI / 2 }, () => f.rod('steel', 0.035, -0.33, 0.33, 10));
      for (const z of [-0.27, 0.27])
        f.put({ x, y: -0.34, z, rx: PI / 2 }, () =>
          f.lathe(
            'beech',
            [
              [0.17, -0.05],
              [0.2, -0.03],
              [0.2, 0.04],
              [0.17, 0.05],
              [0.12, 0.02],
            ],
            24,
          ),
        );
      f.put({ x, y: -0.34, z: 0.34, rx: PI / 2 }, () =>
        f.lathe(
          'steel',
          [
            [0.06, 0],
            [0.05, 0.03],
          ],
          12,
        ),
      );
    }
    f.wire(
      'steel',
      [
        [-0.55, -0.34, 0.37],
        [-0.05, -0.34, 0.37],
        [0.5, -0.34, 0.37],
      ],
      0.022,
      6,
    );
    for (const x of [-0.89, 0.89])
      f.put({ x, y: -0.2, rz: PI / 2 }, () =>
        f.rod('magnet', 0.09, -0.05, 0.05, 16).rod('steel', 0.03, -0.18, 0.18, 8),
      );
    f.put({ x: -0.88, y: 0.1, rz: PI / 2 }, () =>
      f.lathe(
        'glass',
        [
          [0.1, 0],
          [0.09, 0.05],
          [0, 0.08],
        ],
        16,
      ),
    );
  });
}

// a rubber duck, quite hollow, with a whistle in the bottom
export function duck(f, s = 1) {
  f.put({ s }, () => {
    const body = (k, hollow) => {
      f.loft(
        'rubber',
        curve(
          [
            [-0.78, 0.34, 0.02],
            [-0.7, 0.3, 0.12],
            [-0.45, 0.06, 0.38],
            [0, -0.04, 0.5],
            [0.42, 0.0, 0.44],
            [0.66, 0.06, 0.22],
            [0.72, 0.08, 0.03],
          ],
          5,
        ).map(([x, y, r]) =>
          round(max(0.012, r - k), 22, max(0.012, r * 0.86 - k)).map(([a, b]) => [
            x * (1 - k * 0.4),
            y + b,
            a * 0.92,
          ]),
        ),
        { hollow },
      );
      f.lump('rubber', 0.36, 0.62, 0, 0.66 - 2 * k, 0.62 - 2 * k, 0.62 - 2 * k, 0.95, { hollow });
    };
    body(0, false);
    body(0.05, true);
    f.lump('plastic', 0.76, 0.56, 0, 0.34, 0.13, 0.36, 0.8);
    for (const z of [-1, 1]) f.ball('stone', 0.52, 0.72, z * 0.24, 0.06, 10);
    f.sheet(
      'rubber',
      (u, v) => [mix(-0.5, 0.2, u), mix(-0.1, 0.22, v) * sin(u * PI) ** 0.5 + 0.02, 0.44],
      14,
      5,
      0.05,
    );
    f.put({ y: -0.47 }, () => f.pipe('tin', 0.12, 0.08, 0, 0.12, 16).rod('steel', 0.09, 0.05, 0.065, 14));
  });
}

// a bunch of keys on a ring, with a small brass bell
export function keys(f, s = 1) {
  f.put({ s }, () => {
    f.hoop('steel', 0, 0, 0, 0.42, 0.028, { n: 50 });
    f.hoop('steel', 0.02, 0.015, 0.05, 0.42, 0.028, { n: 50 });
    const key = (kind) => {
      const bow = kind === 1 ? rounded(0.52, 0.46, 0.09, 4) : round(0.27, 26, kind ? 0.27 : 0.23);
      f.plate('brass', bow, -0.03, 0.03, [round(0.075, 12, 0.075, 0, 0.12)]);
      if (kind === 2) {
        f.put({ y: -0.24 }, () => f.rod('steel', 0.055, -1.05, 0, 12)); // an old one
        f.plate(
          'steel',
          [
            [0.03, -1.0],
            [0.3, -1.0],
            [0.3, -1.08],
            [0.22, -1.08],
            [0.22, -1.14],
            [0.3, -1.14],
            [0.3, -1.24],
            [0.03, -1.24],
          ],
          -0.03,
          0.03,
        );
      } else {
        const cut = [
          [-0.08, -0.2],
          [0.09, -0.2],
        ];
        for (let i = 0; i < 8; i++)
          cut.push([
            0.09 - [0, 0.05, 0.02, 0.07, 0.03, 0.06, 0.01, 0.05][(i + kind * 3) % 8],
            -0.32 - i * 0.09,
          ]);
        cut.push([0, -1.08], [-0.08, -1.0]);
        f.plate('brass', cut, -0.028, 0.028);
        f.box('brass', -0.02, -0.6, 0.02, 0.025, 0.76, 0.03);
      }
    };
    [
      [-2.5, 0],
      [-1.7, 2],
      [-0.95, 1],
    ].forEach(([a, kind], i) =>
      f.put({ x: 0.42 * cos(a), y: 0.42 * sin(a), z: 0.05 * i, rz: a + PI / 2 }, () =>
        f.put({ y: -0.12 }, () => key(kind)),
      ),
    );
    f.put({ x: 0.3, y: 0.42 }, () => {
      f.lump('brass', 0.1, 0.18, 0, 0.42, 0.42, 0.42, 1, { n: 22 }).lump(
        'brass',
        0.1,
        0.18,
        0,
        0.38,
        0.38,
        0.38,
        1,
        { hollow: true, n: 22 },
      );
      f.ball('steel', 0.06, 0.1, 0, 0.07, 10);
    });
  });
}

export function coin(f, r = 0.26, mat = 'copper') {
  f.put({ rx: PI / 2 }, () =>
    f.lathe(
      mat,
      [
        [r * 0.86, -0.012],
        [r * 0.88, -0.03],
        [r, -0.03],
        [r, 0.03],
        [r * 0.88, 0.03],
        [r * 0.86, 0.012],
      ],
      34,
    ),
  );
  f.plate(
    mat,
    Array.from({ length: 10 }, (_, i) => [
      r * (i % 2 ? 0.24 : 0.56) * cos((i / 10) * TAU + PI / 2),
      r * (i % 2 ? 0.24 : 0.56) * sin((i / 10) * TAU + PI / 2),
    ]),
    0.012,
    0.03,
  );
}

export function clip(f, l = 0.6, wire = 0.016) {
  const w = l * 0.13,
    p = [
      [-w * 0.6, l * 0.1],
      [-w * 0.6, -l * 0.3],
      [0, -l * 0.4],
      [w * 0.6, -l * 0.3],
      [w * 0.6, l * 0.36],
      [-0.1 * w, l * 0.5],
      [-w, l * 0.36],
      [-w, -l * 0.42],
      [0.1 * w, -l * 0.56],
      [w * 1.1, -l * 0.42],
      [w * 1.1, l * 0.2],
    ];
  f.wire('steel', curve(p, 5), wire, 5);
}

// a music box: a drum with pins, a comb of steel teeth, a wind-up spring, a handle
export function musicbox(f, s = 1) {
  f.put({ s }, () => {
    f.plate('wood', rounded(2.1, 1.3, 0.05), -0.42, 0.42, [rounded(1.92, 1.12, 0.03)]).plate(
      'wood',
      rounded(2.1, 1.3, 0.05),
      0.42,
      0.48,
    );
    f.box('brass', 0, 0, -0.3, 1.8, 1.0, 0.03, 0.03);
    f.put({ x: 0.12, y: -0.18, rz: PI / 2 }, () => {
      f.pipe('brass', 0.2, 0.18, -0.55, 0.45, 30);
      f.rod('steel', 0.03, -0.7, 0.62, 8);
      for (let i = 0; i < 120; i++)
        f.put({ y: -0.5 + ((i * 37) % 50) * 0.018, ry: i * 2.399 }, () =>
          f.put({ rz: -PI / 2 }, () => f.rod('steel', 0.008, 0.2, 0.235, 4)),
        );
      f.put({ y: 0.52, rx: PI / 2 }, () => wheel(f, 'brass', 0.26, 30, 0.04, 5));
    });
    const comb = [
      [-0.35, 0.44],
      [0.67, 0.44],
      [0.67, 0.28],
    ];
    for (let i = 0; i < 18; i++)
      comb.push(
        [0.655 - i * 0.056, 0.26],
        [0.655 - i * 0.056, 0.04],
        [0.62 - i * 0.056, 0.04],
        [0.62 - i * 0.056, 0.26],
      );
    comb.push([-0.35, 0.28]);
    f.plate('steel', comb, 0.0, 0.04);
    for (const x of [-0.2, 0.16, 0.52])
      f.put({ x, y: 0.36, rx: PI / 2 }, () => f.rod('steel', 0.05, -0.02, 0.09, 12));
    f.put({ x: -0.68, y: 0 }, () => {
      f.put({ rx: PI / 2 }, () => f.pipe('brass', 0.32, 0.3, -0.16, 0.16, 32));
      f.sweep(
        'steel',
        Array.from({ length: 170 }, (_, i) => [
          (0.05 + i * 0.0014) * cos(i * 0.22),
          (0.05 + i * 0.0014) * sin(i * 0.22),
          0,
        ]),
        rounded(0.011, 0.24),
      );
    });
    f.wire(
      'steel',
      curve(
        [
          [1.0, -0.18, 0],
          [1.24, -0.18, 0],
          [1.3, -0.16, 0],
          [1.3, 0.22, 0],
        ],
        6,
      ),
      0.03,
      7,
    );
    f.put({ x: 1.3, y: 0.3 }, () => f.lump('wood', 0, 0, 0, 0.17, 0.3, 0.17, 0.9, { n: 14 }));
  });
}

// a wagon seen from above, with three logs in it
export function wagon(f, l = 0.95) {
  f.put({ s: l / 0.95 }, () => {
    f.box('beech', 0, 0, 0.3, 0.86, 0.5, 0.12, 0.05);
    for (const x of [-0.26, 0.26]) {
      f.put({ x, z: 0.24 }, () => f.rod('steel', 0.03, -0.32, 0.32, 8));
      for (const k of [-1, 1])
        f.put({ x, y: k * 0.27, z: 0.24 }, () => f.rod('beech', 0.13, -0.04, 0.04, 18));
    }
    for (const x of [-0.45, 0.45])
      f.put({ x, z: 0.3, rz: PI / 2 }, () =>
        f.rod('magnet', 0.075, -0.045, 0.045, 14).rod('steel', 0.022, -0.14, 0.14, 6),
      );
    for (const [y, z] of [
      [-0.12, 0.47],
      [0.12, 0.47],
      [0, 0.66],
    ])
      f.put({ y, z, rz: PI / 2 }, () => f.rod('wood', 0.11, -0.34, 0.34, 14));
  });
}

/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What people wear, and carry when it rains: an umbrella, a belt, a shoe, a shirt, socks, glasses.
import { arc, curve, mix, round, rounded, TAU } from '../forge.js';

const { sin, cos, PI, max, abs } = Math;

// a folding umbrella: a shaft of three tubes, eight ribs folded twice, a spring, and the cloth wrapped round
export function umbrella(f, l, w = 0.62) {
  const s = w / 0.62;
  f.put({ s }, () => {
    const h = l / s / 2;
    f.lathe(
      'rubber',
      [
        [0.18, -h],
        [0.23, -h + 0.05],
        [0.21, -h + 0.45],
        [0.24, -h + 0.8],
        [0.19, -h + 0.92],
        [0.09, -h + 0.92],
        [0.09, -h + 0.06],
        [0.16, -h + 0.05],
      ],
      24,
      { ripple: (a, y) => 1 + 0.025 * sin(y * 70) },
    );
    f.rod('plastic', 0.17, -h + 0.0, -h + 0.05, 20);
    f.lump('plastic', 0, -h + 0.62, 0.22, 0.13, 0.2, 0.07, 0.6);
    f.wire(
      'nylon',
      curve(
        [
          [0.03, -h + 0.02, 0],
          [0.1, -h - 0.16, 0.1],
          [0.42, -h - 0.12, 0.12],
          [0.46, -h + 0.36, 0.14],
          [0.3, -h + 0.7, 0.2],
          [0.14, -h + 0.3, 0.26],
          [-0.03, -h + 0.02, 0],
        ],
        8,
      ),
      0.022,
      6,
    );
    f.pipe('steel', 0.085, 0.07, -h + 0.1, h * 0.3, 18);
    f.pipe('steel', 0.066, 0.053, -h + 0.5, h * 0.62, 16);
    f.pipe('steel', 0.049, 0.036, -h + 0.9, h - 0.12, 14);
    f.spring('steel', 0.103, 0.012, -h + 1.0, h * 0.12, 17);
    for (const [y, k] of [
      [-h + 0.98, 1],
      [h * 0.16, 0.9],
      [h - 0.2, 0.8],
    ]) {
      f.pipe('steel', 0.15 * k, 0.09 * k, y - 0.07, y + 0.07, 16);
      f.lathe(
        'plastic',
        [
          [0.13 * k, y - 0.13],
          [0.17 * k, y - 0.1],
          [0.17 * k, y - 0.07],
          [0.09, y - 0.07],
          [0.09, y - 0.13],
        ],
        16,
        { loop: true },
      );
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.2,
        at = (r, y, d = 0) => [r * cos(a + d), y, r * sin(a + d)],
        low = -h + 1.06;
      f.wire('steel', [at(0.12, h - 0.2), at(0.2, h * 0.5), at(0.215, low + 0.5)], 0.016, 5);
      f.wire(
        'steel',
        [at(0.215, low + 0.5, 0.18), at(0.17, h * 0.1, 0.18), at(0.18, h * 0.62, 0.18)],
        0.014,
        5,
      );
      f.wire('steel', [at(0.18, h * 0.62, 0.32), at(0.24, 0, 0.32), at(0.25, low - 0.02, 0.32)], 0.012, 5);
      f.wire('steel', [at(0.14, -h + 1.0), at(0.17, low + 0.8, 0.09), at(0.2, h * 0.5)], 0.01, 4);
      for (const [r, y, d] of [
        [0.215, low + 0.5, 0.09],
        [0.18, h * 0.62, 0.25],
      ])
        f.ball('steel', ...at(r, y, d), 0.026, 8);
      f.ball('brass', ...at(0.25, low - 0.04, 0.32), 0.024, 8);
    }
    const folds = (r) => (a, y) => 1 + 0.1 * cos(a * 8 + y * 0.6) + 0.03 * cos(a * 24 - y);
    for (const k of [0, 1, 2])
      f.lathe(
        'nylon',
        [
          [0.16, h - 0.16],
          [0.28 - k * 0.03, h * 0.6],
          [0.3 - k * 0.03, 0],
          [0.28 - k * 0.03, -h + 1.02],
          [0.272 - k * 0.03, -h + 1.02],
          [0.292 - k * 0.03, 0],
          [0.272 - k * 0.03, h * 0.6],
          [0.15, h - 0.16],
        ],
        72,
        { loop: true, ripple: folds() },
      );
    f.lathe(
      'nylon',
      [
        [0.31, -h + 1.2],
        [0.32, -h + 1.36],
        [0.305, -h + 1.36],
        [0.295, -h + 1.2],
      ],
      40,
      { loop: true },
    );
    f.put({ x: 0.05, y: -h + 1.28, z: 0.32 }, () =>
      f.put({ rx: PI / 2 }, () => f.rod('steel', 0.05, -0.02, 0.02, 14)),
    );
    f.lathe(
      'plastic',
      [
        [0.12, h - 0.22],
        [0.15, h - 0.1],
        [0.1, h],
        [0.04, h],
      ],
      18,
    );
    f.rod('steel', 0.03, h - 0.16, h + 0.06, 8);
  });
}

// a leather belt rolled up, standing on its edge: turns of strap, and the buckle at the end. A ring w by h
export function belt(f, w, h, deep = 0.42) {
  const turns = 3.15,
    n = 190,
    line = Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n,
        a = PI * 0.86 - t * turns * TAU,
        k = mix(0.42, 0, t);
      return [(w / 2 - 0.05 - k) * cos(a), (h / 2 - 0.05 - k) * sin(a), 0];
    });
  f.sweep('leather', line, [
    [-0.036, -deep / 2],
    [0.036, -deep / 2],
    [0.036, deep / 2],
    [-0.036, deep / 2],
  ]);
  for (const z of [-0.42, 0.42])
    for (let i = 3; i < n - 3; i += 1) f.box('cloth', line[i][0], line[i][1], z * deep, 0.06, 0.06, 0.02);
  // the buckle: a frame, its pin, a keeper
  const [x, y] = line[n],
    b = line[n - 6],
    a = Math.atan2(y - b[1], x - b[0]);
  f.put({ x: x + 0.12 * cos(a), y: y + 0.12 * sin(a), rz: a }, () => {
    f.put({ rx: PI / 2 }, () => {
      f.wire(
        'brass',
        rounded(0.44, deep + 0.22, 0.09, 4).map(([p, q]) => [p, q, 0]),
        0.05,
        9,
        { closed: true },
      );
      f.rod('brass', 0.03, -deep / 2 - 0.05, deep / 2 + 0.05, 8);
    });
    f.wire(
      'brass',
      [
        [-0.02, 0, 0],
        [0.12, 0.07, 0],
        [0.26, 0.06, 0],
      ],
      0.03,
      7,
    );
  });
  const k = line[n - 22];
  f.put({ x: k[0], y: k[1], rz: a - 0.5 }, () =>
    f.put({ rx: PI / 2 }, () =>
      f.wire(
        'brass',
        rounded(0.18, deep + 0.1, 0.04, 3).map(([p, q]) => [p, q, 0]),
        0.024,
        6,
        { closed: true },
      ),
    ),
  );
}

// a leather shoe seen from the side: toe to the right, sole down. Nails in the heel, a steel shank, eyelets, laces
export function shoe(f, l = 3) {
  const s = l / 3;
  f.put({ s }, () => {
    // for each place along the shoe: the underside, the top, half the width
    const cut = [
        [-1.42, -0.18, 0.62, 0.2],
        [-1.36, -0.24, 0.8, 0.31],
        [-1.1, -0.26, 0.86, 0.38],
        [-0.75, -0.25, 0.86, 0.4],
        [-0.45, -0.21, 0.84, 0.4],
        [-0.15, -0.2, 0.66, 0.4],
        [0.2, -0.24, 0.46, 0.44],
        [0.55, -0.29, 0.32, 0.49],
        [0.9, -0.3, 0.22, 0.49],
        [1.2, -0.28, 0.12, 0.42],
        [1.38, -0.24, 0.02, 0.26],
        [1.44, -0.18, -0.08, 0.1],
      ],
      smooth = curve(
        cut.map(([x, a, b]) => [x, a, b]),
        4,
      ).map((p, i) => [
        ...p,
        curve(
          cut.map((c) => [c[3], 0, 0]),
          4,
        )[i][0],
      ]),
      shell = (k) =>
        smooth.map(([x, a, b, w]) => {
          const m = (a + b) / 2,
            o = max(0.02, (b - a) / 2 - k);
          return Array.from({ length: 26 }, (_, j) => {
            const t = (j / 26) * TAU,
              e = 0.72;
            return [
              x * (1 - k * 0.3),
              m + o * Math.sign(sin(t)) * abs(sin(t)) ** e,
              max(0.01, w - k) * Math.sign(cos(t)) * abs(cos(t)) ** e * (sin(t) > 0 ? 1 - 0.35 * sin(t) : 1),
            ];
          });
        });
    f.loft('leather', shell(0)).loft('leather', shell(0.045), { hollow: true });
    f.loft('cloth', shell(0.05)).loft('cloth', shell(0.09), { hollow: true });
    // sole and heel
    const under = smooth.map(([x, a]) => [x, a]);
    f.plate(
      'rubber',
      [
        ...under.map(([x, a]) => [x * 1.03, a + 0.02]),
        ...[...under].reverse().map(([x, a]) => [x * 1.03, a - 0.07]),
      ],
      -0.44,
      0.44,
    );
    f.plate(
      'leather',
      [
        ...under.map(([x, a]) => [x * 0.96, a + 0.06]),
        ...[...under].reverse().map(([x, a]) => [x * 0.96, a + 0.03]),
      ],
      -0.38,
      0.38,
    );
    for (let i = 0; i < 4; i++)
      f.plate(
        'leather',
        [
          [-1.44 + i * 0.015, -0.32 - i * 0.075],
          [-0.62 - i * 0.02, -0.32 - i * 0.075],
          [-0.62 - i * 0.02, -0.385 - i * 0.075],
          [-1.44 + i * 0.015, -0.385 - i * 0.075],
        ],
        -0.36,
        0.36,
      );
    f.plate(
      'rubber',
      [
        [-1.4, -0.62],
        [-0.68, -0.62],
        [-0.68, -0.7],
        [-1.4, -0.7],
      ],
      -0.35,
      0.35,
    );
    for (let i = 0; i < 8; i++) {
      const x = -1.32 + (i % 4) * 0.2 + (i > 3 ? 0.06 : 0),
        z = i > 3 ? 0.2 : -0.2;
      f.put({ x, z }, () =>
        f.lathe(
          'steel',
          [
            [0.006, -0.2],
            [0.022, -0.26],
            [0.022, -0.62],
            [0.05, -0.64],
            [0.05, -0.66],
          ],
          8,
        ),
      );
    }
    f.sweep(
      'steel',
      curve(
        [
          [-0.95, -0.22, 0],
          [-0.4, -0.16, 0],
          [0.05, -0.17, 0],
          [0.4, -0.25, 0],
        ],
        6,
      ),
      rounded(0.03, 0.2, 0.01, 2),
    );
    for (let i = 0; i < 44; i++)
      f.wire(
        'cloth',
        [
          [-1.38 + i * 0.064, -0.27, 0.43],
          [-1.35 + i * 0.064, -0.2, 0.45],
        ],
        0.012,
        4,
      );
    // toe cap, eyelets and laces
    f.sweep(
      'leather',
      curve(
        [
          [0.78, 0.27, 0],
          [0.86, 0.0, 0],
          [0.8, -0.26, 0],
        ],
        6,
      ),
      rounded(0.05, 0.9, 0.02, 2),
    );
    const row = [
      [-0.42, 0.72],
      [-0.24, 0.62],
      [-0.06, 0.52],
      [0.12, 0.42],
      [0.3, 0.33],
    ];
    for (const k of [-1, 1])
      for (const [x, y] of row)
        f.put({ x, y: y - 0.08, z: k * 0.26, rx: PI / 2 + k * 0.5 }, () =>
          f.pipe('brass', 0.055, 0.03, -0.025, 0.025, 14),
        );
    row.forEach(([x, y], i) => {
      const n = row[i + 1];
      if (n)
        for (const k of [-1, 1])
          f.wire(
            'cloth',
            curve(
              [
                [x, y - 0.05, k * 0.27],
                [(x + n[0]) / 2 + 0.02, (y + n[1]) / 2 + 0.08, 0],
                [n[0], n[1] - 0.05, -k * 0.27],
              ],
              4,
            ),
            0.026,
            5,
          );
    });
    for (const k of [-1, 1]) {
      f.wire(
        'cloth',
        curve(
          [
            [-0.44, 0.74, 0],
            [-0.3, 1.0, k * 0.2],
            [-0.02, 1.02, k * 0.42],
            [0.02, 0.84, k * 0.3],
            [-0.42, 0.76, 0],
          ],
          7,
        ),
        0.026,
        5,
      );
      f.wire(
        'cloth',
        curve(
          [
            [-0.44, 0.74, 0],
            [-0.62, 0.92, k * 0.3],
            [-0.72, 0.7, k * 0.45],
            [-0.6, 0.46, k * 0.46],
          ],
          6,
        ),
        0.026,
        5,
      );
      f.put({ x: -0.6, y: 0.42, z: k * 0.46 }, () => f.rod('steel', 0.03, -0.08, 0.06, 6));
    }
    f.wire(
      'cloth',
      curve(
        [
          [-1.36, 0.74, 0],
          [-1.1, 0.85, 0.3],
          [-0.72, 0.86, 0.3],
          [-0.5, 0.82, 0],
          [-0.72, 0.86, -0.3],
          [-1.1, 0.85, -0.3],
        ],
        6,
        true,
      ),
      0.06,
      8,
      { closed: true },
    );
  });
}

// a shirt, folded for a journey: soft sheets on sheets, a collar with its stays, buttons and pins
export function shirt(f, w, h) {
  const wave = (a, b, c, k) => (u, v) => [
    (u - 0.5) * w * a,
    (v - 0.5) * h * b,
    c + k * 0.05 * sin(u * 9 + c * 11) * cos(v * 7 + c * 5),
  ];
  for (let i = 0; i < 4; i++)
    f.sheet('cloth', wave(1 - i * 0.03, 1 - i * 0.02, -0.3 + i * 0.12, 1), 18, 18, 0.05);
  for (const k of [-1, 1]) {
    f.sheet(
      'cloth',
      (u, v) => [k * mix(0.2, 0.47, u) * w, mix(-0.47, 0.44, v) * h, 0.2 + 0.03 * sin(v * 12 + u * 3)],
      6,
      16,
      0.05,
    );
    f.sheet(
      'cloth',
      (u, v) => [k * mix(0.02, 0.2, u) * w * mix(1, 0.8, v), h * mix(0.33, 0.49, v) - u * h * 0.08, 0.32],
      6,
      6,
      0.2,
    ); // the collar
    f.put({ x: k * w * 0.13, y: h * 0.36, z: 0.36, rz: k * 0.7 }, () =>
      f.box('plastic', 0, 0, 0, 0.09, 0.42, 0.02, 0.04),
    );
  }
  f.sheet('cloth', (u, v) => [mix(-0.045, 0.045, u) * w, mix(-0.49, 0.36, v) * h, 0.3], 2, 14, 0.2);
  for (let i = 0; i < 6; i++) button(f, 0, h * (0.28 - i * 0.145), 0.4, 0.13);
  // the folded edge, where there is most of it, and a pocket on the chest with a stitched hem
  const edge = (a, b, r) => rounded(a, b, r).map(([x, y]) => [x, y, 0]);
  f.sweep('cloth', edge(w * 0.96, h * 0.96, 0.4), rounded(0.2, 0.22), { closed: true });
  f.put({ x: w * 0.24, y: h * 0.12, z: 0.36 }, () => {
    f.sweep('cloth', edge(w * 0.22, h * 0.2, 0.12), rounded(0.06, 0.16), { closed: true });
    f.box('cloth', 0, h * 0.085, 0, w * 0.21, 0.24, 0.16, 0.02);
  });
}
export const button = (f, x, y, z, r = 0.085) =>
  f.put({ x, y, z }, () =>
    f.plate(
      'stone',
      round(r, 20),
      -0.018,
      0.018,
      [
        [1, 1],
        [-1, 1],
        [-1, -1],
        [1, -1],
      ].map(([a, b]) => round(r * 0.14, 6, r * 0.14, a * r * 0.27, b * r * 0.27)),
    ),
  );

// a pair of socks rolled into a ball
export function socks(f, r = 0.8) {
  for (let i = 0; i < 4; i++)
    f.put({ rz: i * 0.35 }, () =>
      f
        .lump('wool', 0, 0, 0, 2 * r * (1 - i * 0.2), 1.7 * r * (1 - i * 0.22), 1.3 * r * (1 - i * 0.2), 0.8)
        .lump(
          'wool',
          0.03,
          0,
          0,
          2 * r * (0.93 - i * 0.2),
          1.7 * r * (0.92 - i * 0.22),
          1.3 * r * (0.92 - i * 0.2),
          0.8,
          { hollow: true },
        ),
    );
  for (let i = -5; i <= 5; i++)
    f.wire(
      'wool',
      curve(
        [
          [i * r * 0.1, -r * 0.8, 0.3 * r],
          [i * r * 0.12 + 0.05, 0, r * 0.66],
          [i * r * 0.1, r * 0.8, 0.3 * r],
        ],
        6,
      ),
      0.022,
      5,
    );
}

// a pair of glasses, open, from above: round lenses, wire frame, the arms folded behind
export function glasses(f, w = 2) {
  const r = w * 0.2;
  for (const k of [-1, 1]) {
    f.hoop('steel', k * w * 0.265, 0, 0, r, 0.026, { n: 44 });
    f.put({ x: k * w * 0.265, rx: PI / 2 }, () =>
      f.lathe(
        'glass',
        [
          [0, -0.05],
          [r * 0.95, -0.015],
          [r * 0.95, 0.03],
          [0, 0.0],
        ],
        36,
      ),
    );
    f.wire(
      'steel',
      curve(
        [
          [k * w * 0.465, r * 0.3, 0],
          [k * w * 0.51, r * 0.34, -0.03],
          [k * w * 0.5, r * 0.3, -0.14],
          [0, r * 0.12, -0.17 - 0.05 * k],
          [-k * w * 0.36, r * 0.05, -0.17 - 0.05 * k],
          [-k * w * 0.46, -r * 0.5, -0.17 - 0.05 * k],
        ],
        8,
      ),
      0.022,
      6,
    );
    f.wire(
      'plastic',
      curve(
        [
          [-k * w * 0.3, r * 0.06, -0.17 - 0.05 * k],
          [-k * w * 0.4, 0, -0.17 - 0.05 * k],
          [-k * w * 0.46, -r * 0.5, -0.17 - 0.05 * k],
        ],
        6,
      ),
      0.05,
      8,
    );
    f.put({ x: k * w * 0.5, y: r * 0.32, z: -0.05 }, () => f.rod('steel', 0.03, -0.06, 0.06, 8));
    f.lump('rubber', k * w * 0.075, -r * 0.18, -0.06, 0.06, 0.14, 0.03, 1, { n: 12 });
    f.wire(
      'steel',
      curve(
        [
          [k * w * 0.09, r * 0.05, 0],
          [k * w * 0.07, -r * 0.02, -0.04],
          [k * w * 0.075, -r * 0.18, -0.05],
        ],
        4,
      ),
      0.012,
      4,
    );
  }
  f.wire('steel', arc(0, -r * 0.18, w * 0.085, r * 0.5, 0.35, PI - 0.35, 14), 0.026, 6);
}

// trousers, folded in half: a waistband, a zip, a brass button, rivets, pockets with something left in one
export function trousers(f, w, h) {
  const X = w / 2,
    Y = h / 2;
  for (let i = 0; i < 4; i++)
    f.sheet(
      'cloth',
      (u, v) => [
        mix(-X, X * mix(1, 0.72, 1 - v), u),
        mix(-Y, Y, v),
        -0.3 + i * 0.13 + 0.04 * sin(u * 7 + i + v * 4),
      ],
      14,
      16,
      0.05,
    );
  f.box('cloth', 0, Y - 0.24, 0.24, w, 0.5, 0.16, 0.06);
  for (const x of [-0.72, -0.24, 0.3, 0.76]) f.box('cloth', x * X, Y - 0.24, 0.36, 0.2, 0.62, 0.09, 0.03);
  // the zip
  for (let i = 0; i < 26; i++)
    f.box(
      'brass',
      X * 0.86 + (i % 2 ? 0.05 : -0.05) - i * 0.012,
      Y - 0.62 - i * 0.085,
      0.3,
      0.1,
      0.045,
      0.06,
    );
  f.put({ x: X * 0.86, y: Y - 0.66, z: 0.36 }, () =>
    f.box('brass', 0, 0, 0, 0.26, 0.24, 0.08, 0.06).plate(
      'brass',
      rounded(0.13, 0.4, 0.05).map(([x, y]) => [x, y - 0.26]),
      0.02,
      0.06,
      [round(0.03, 8, 0.05, 0, -0.38)],
    ),
  );
  f.wire(
    'nylon',
    curve(
      [
        [X * 0.86 - 0.5, Y - 0.5, 0.3],
        [X * 0.86 - 0.52, Y - 2.1, 0.3],
        [X * 0.86 - 0.36, Y - 3.0, 0.3],
      ],
      7,
    ),
    0.025,
    4,
  );
  f.put({ x: X * 0.86, y: Y - 0.24, z: 0.38 }, () =>
    f.put({ rx: PI / 2 }, () =>
      f.lathe(
        'brass',
        [
          [0.05, -0.12],
          [0.05, 0],
          [0.18, 0.02],
          [0.18, 0.06],
          [0.06, 0.05],
        ],
        22,
      ),
    ),
  );
  // the pocket: its bag, its edge, a rivet at each end, and a coin nobody missed
  const mouth = curve(
    [
      [-X * 0.5, Y - 0.5, 0.32],
      [-X * 0.44, Y - 1.2, 0.32],
      [-X * 0.86, Y - 1.7, 0.32],
    ],
    8,
  );
  f.wire('nylon', mouth, 0.035, 5).wire(
    'nylon',
    mouth.map(([x, y, z]) => [x + 0.09, y - 0.07, z]),
    0.022,
    4,
  );
  f.sheet('cloth', (u, v) => [mix(-X * 0.9, -X * 0.1, u), mix(Y - 3.4, Y - 0.6, v), 0.24], 8, 8, 0.06);
  for (const p of [mouth[0], mouth.at(-1)])
    f.put({ x: p[0], y: p[1], z: 0.36, rx: PI / 2 }, () =>
      f.lathe(
        'copper',
        [
          [0.03, -0.08],
          [0.09, 0],
          [0.09, 0.03],
          [0.03, 0.05],
        ],
        14,
      ),
    );
  for (const k of [-1, 1])
    f.wire(
      'nylon',
      [
        [k * X * 0.985, Y - 0.6, 0.2],
        [k > 0 ? X * 0.7 : -X * 0.985, -Y + 0.1, 0.2],
      ],
      0.024,
      4,
    );
}

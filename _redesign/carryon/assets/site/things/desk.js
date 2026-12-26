/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// From the desk drawer: a charger, a torch, a tripod, compasses, a folding rule, pencils, headphones.
import { coil, curve, mix, round, rounded, dist, TAU } from '../forge.js';

const { sin, cos, PI, max, min, atan2, hypot } = Math;
// makes `thing` lie from a to b
export const between = (f, a, b, thing, z = 0) =>
  f.put({ x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z, rz: atan2(b[1] - a[1], b[0] - a[0]) - PI / 2 }, () =>
    thing(f, dist(a, b)),
  );

// two twisted copper cores in a rubber sleeve
export function cable(f, line, r = 0.06, twist = 9) {
  f.wire('rubber', line, r, 9);
  const n = line.length;
  for (const k of [0, PI])
    f.wire(
      'copper',
      line.map((p, i) => {
        const [a, b] = [line[max(0, i - 1)], line[min(n - 1, i + 1)]],
          d = hypot(b[0] - a[0], b[1] - a[1]) || 1,
          t = (i / n) * TAU * twist + k;
        return [
          p[0] - ((b[1] - a[1]) / d) * r * 0.42 * cos(t),
          p[1] + ((b[0] - a[0]) / d) * r * 0.42 * cos(t),
          (p[2] || 0) + r * 0.42 * sin(t),
        ];
      }),
      r * 0.27,
      5,
    );
}

// the brick of a laptop charger, with everything in it
export function brick(f, w = 1.7, h = 0.8, d = 0.5) {
  f.box('plastic', 0, 0, 0, w, h, d, 0.12);
  f.put({}, () => f.lump('plastic', 0, 0, 0, w - 0.08, h - 0.08, d - 0.06, 0.12, { hollow: true }));
  f.box('board', 0, 0, -d * 0.32, w - 0.16, h - 0.16, 0.03, 0.04);
  const X = (t) => (t - 0.5) * (w - 0.3);
  // the transformer: an iron core with copper wound round its middle
  f.put({ x: X(0.52) }, () => {
    f.plate('ferrite', rounded(0.46, 0.5, 0.02), -0.12, 0.12, [
      rounded(0.1, 0.34).map(([x, y]) => [x - 0.12, y]),
      rounded(0.1, 0.34).map(([x, y]) => [x + 0.12, y]),
    ]);
    for (let k = 0; k < 3; k++)
      f.put({ y: 0 }, () => f.spring('copper', 0.095 + k * 0.022, 0.011, -0.16, 0.16, 13, 10, 4));
  });
  // capacitors: rolled foil in a can
  for (const [x, y, r, l] of [
    [0.14, 0.12, 0.13, 0.42],
    [0.86, -0.14, 0.09, 0.3],
    [0.86, 0.16, 0.09, 0.3],
  ])
    f.put({ x: X(x), y: y * h, rz: PI / 2 }, () => {
      f.pipe('tin', r, r - 0.012, -l / 2, l / 2, 18);
      f.wire(
        'tin',
        Array.from({ length: 60 }, (_, i) => {
          const a = (i / 59) * TAU * 4;
          return [(0.02 + (i / 59) * (r - 0.04)) * cos(a), 0, (0.02 + (i / 59) * (r - 0.04)) * sin(a)];
        }),
        0.01,
        4,
      );
      f.rod('paper', r - 0.015, -l / 2 + 0.03, l / 2 - 0.03, 16);
    });
  // a ring with wire round it
  f.put({ x: X(0.15), y: -h * 0.26 }, () => {
    f.hoop('ferrite', 0, 0, 0, 0.1, 0.035, { n: 24 });
    f.wire(
      'copper',
      Array.from({ length: 170 }, (_, i) => {
        const a = (i / 170) * TAU * 0.86,
          c = (i / 170) * TAU * 17,
          q = 0.1 + 0.05 * cos(c);
        return [q * cos(a), q * sin(a), 0.05 * sin(c)];
      }),
      0.009,
      4,
    );
  });
  // a comb of metal to lose the heat, and small parts
  f.plate(
    'tin',
    (() => {
      const o = [[X(0.7) - 0.05, -h * 0.36]];
      for (let i = 0; i < 6; i++)
        o.push(
          [X(0.7) + 0.07, -h * 0.36 + i * h * 0.12],
          [X(0.7) + 0.07, -h * 0.36 + (i + 0.5) * h * 0.12],
          [X(0.7) - 0.02, -h * 0.36 + (i + 0.5) * h * 0.12],
          [X(0.7) - 0.02, -h * 0.36 + (i + 1) * h * 0.12],
        );
      o.push([X(0.7) - 0.05, h * 0.36]);
      return o;
    })(),
    -0.12,
    0.1,
  );
  for (let i = 0; i < 9; i++)
    f.box('steel', X(0.28 + (i % 3) * 0.055), (Math.floor(i / 3) - 1) * h * 0.2, -0.1, 0.03, 0.09, 0.03);
}
export const plug = (f) => {
  f.lathe(
    'plastic',
    [
      [0.09, -0.4],
      [0.13, -0.3],
      [0.2, -0.1],
      [0.24, 0.12],
      [0.2, 0.16],
    ],
    22,
  );
  for (const k of [-1, 1]) {
    f.rod('plastic', 0.045, 0, 0, 3);
    f.put({ x: k * 0.11 }, () =>
      f
        .lathe(
          'brass',
          [
            [0.035, -0.1],
            [0.035, 0.56],
            [0.015, 0.6],
          ],
          12,
        )
        .pipe('plastic', 0.042, 0.035, 0.16, 0.34, 12)
        .box('brass', 0, -0.12, 0, 0.08, 0.12, 0.05),
    );
  }
};

// a torch: batteries nose to tail, a spring behind them, a bulb in a mirror
export function torch(f, l, w = 0.72) {
  const s = w / 0.72;
  f.put({ s }, () => {
    const h = l / s / 2,
      neck = h - 0.95,
      cells = 3,
      c = (neck - 0.02 + h - 0.3) / cells;
    f.lathe(
      'tin',
      [
        [0.24, -h + 0.14],
        [0.24, neck],
        [0.27, neck + 0.1],
        [0.36, neck + 0.5],
        [0.36, h - 0.04],
        [0.33, h],
        [0.31, h - 0.03],
        [0.325, neck + 0.5],
        [0.23, neck + 0.12],
        [0.215, neck],
        [0.215, -h + 0.14],
      ],
      30,
      { loop: true },
    );
    f.lathe(
      'tin',
      [
        [0, -h],
        [0.2, -h],
        [0.26, -h + 0.05],
        [0.26, -h + 0.28],
        [0.242, -h + 0.28],
        [0.242, -h + 0.06],
        [0, -h + 0.05],
      ],
      26,
    );
    f.wire(
      'steel',
      coil((t) => mix(0.17, 0.06, t), -h + 0.07, -h + 0.32, 4.5, 14),
      0.016,
      5,
    );
    for (let i = 0; i < cells; i++)
      f.put({ y: -h + 0.32 + i * c }, () => {
        f.pipe('steel', 0.19, 0.176, 0.02, c - 0.08, 24);
        f.pipe('cell', 0.174, 0.12, 0.04, c - 0.1, 22);
        f.rod('lead', 0.045, 0.08, c - 0.06, 10);
        f.rod('steel', 0.18, 0.01, 0.03, 22);
        f.lathe(
          'steel',
          [
            [0.17, c - 0.09],
            [0.17, c - 0.07],
            [0.06, c - 0.06],
            [0.055, c],
          ],
          18,
        );
        f.wire(
          'brass',
          [
            [0, 0.03, 0],
            [0, c * 0.66, 0],
          ],
          0.018,
          6,
        );
      });
    f.lathe(
      'tin',
      Array.from({ length: 9 }, (_, i) => [
        0.05 + 0.25 * Math.sqrt(i / 8),
        neck + 0.36 + (i / 8) * 0.42,
      ]).concat(
        Array.from({ length: 9 }, (_, i) => [
          0.035 + 0.25 * Math.sqrt(1 - i / 8),
          neck + 0.36 + (1 - i / 8) * 0.42,
        ]),
      ),
      28,
      { loop: true },
    );
    f.lathe(
      'brass',
      [
        [0.05, neck + 0.12],
        [0.07, neck + 0.16],
        [0.07, neck + 0.34],
        [0.05, neck + 0.38],
      ],
      14,
    );
    f.lathe(
      'glass',
      [
        [0.045, neck + 0.36],
        [0.075, neck + 0.5],
        [0.05, neck + 0.62],
        [0, neck + 0.64],
        [0, neck + 0.62],
        [0.035, neck + 0.6],
        [0.06, neck + 0.5],
        [0.03, neck + 0.37],
      ],
      14,
    );
    f.wire(
      'copper',
      curve(
        [
          [-0.02, neck + 0.36, 0],
          [-0.03, neck + 0.52, 0],
          [0, neck + 0.54, 0.01],
          [0.03, neck + 0.52, 0],
          [0.02, neck + 0.36, 0],
        ],
        4,
      ),
      0.006,
      4,
    );
    f.rod('glass', 0.325, h - 0.12, h - 0.08, 30);
    f.pipe('rubber', 0.335, 0.31, h - 0.08, h - 0.05, 30);
    for (let i = 0; i < 9; i++)
      f.put({ y: -h + 0.55 + i * 0.09 }, () =>
        f.lathe(
          'rubber',
          [
            [0.24, -0.03],
            [0.265, 0],
            [0.24, 0.03],
          ],
          24,
        ),
      );
    f.put({ x: 0, y: neck - 0.45, z: 0.25 }, () =>
      f.lump('rubber', 0, 0, 0, 0.17, 0.3, 0.1, 0.6).box('copper', 0, 0, -0.05, 0.05, 0.34, 0.012),
    );
  });
}

// one leg of a tripod: three tubes inside each other, a clip at each step, a rubber foot
function leg(f, l) {
  const h = l / 2;
  [
    [0.17, 0.14, -h * 0.1, h],
    [0.125, 0.1, -h * 0.62, h * 0.12],
    [0.088, 0.066, -h + 0.12, -h * 0.4],
  ].forEach(([r, b, a, z]) => f.pipe('tin', r, b, a, z, 18));
  for (const [y, r] of [
    [-h * 0.1, 0.19],
    [-h * 0.62, 0.145],
  ]) {
    f.pipe('plastic', r + 0.03, r - 0.05, y - 0.13, y + 0.13, 18);
    f.box('plastic', r + 0.05, y, 0, 0.08, 0.3, 0.13, 0.03);
    f.put({ y, x: r, rx: PI / 2 }, () => f.rod('steel', 0.025, -0.13, 0.13, 8));
    f.wire(
      'steel',
      [
        [r + 0.05, y - 0.1, 0],
        [r + 0.05, y + 0.1, 0],
      ],
      0.014,
      5,
    );
  }
  f.lathe(
    'rubber',
    [
      [0.05, -h],
      [0.13, -h + 0.05],
      [0.12, -h + 0.22],
      [0.08, -h + 0.26],
    ],
    16,
  );
  f.rod('steel', 0.03, -h + 0.06, -h + 0.34, 8);
  f.lathe(
    'foam',
    [
      [0.21, h * 0.3],
      [0.23, h * 0.34],
      [0.23, h * 0.84],
      [0.21, h * 0.88],
      [0.172, h * 0.88],
      [0.172, h * 0.3],
    ],
    18,
    { loop: true },
  );
}
export function tripod(f, w, h) {
  const top = [0, h / 2 - 0.62],
    feet = [
      [-w / 2 + 0.12, -h / 2],
      [w / 2 - 0.12, -h / 2],
    ];
  feet.forEach((p, i) => between(f, p, [top[0] + (i ? 0.17 : -0.17), top[1]], leg));
  f.lathe(
    'tin',
    [
      [0.12, top[1] - 0.12],
      [0.33, top[1] - 0.05],
      [0.33, top[1] + 0.14],
      [0.14, top[1] + 0.2],
    ],
    24,
  );
  for (const k of [-1, 1])
    f.put({ x: k * 0.2, y: top[1], rx: PI / 2 }, () => f.rod('steel', 0.05, -0.24, 0.24, 12));
  f.pipe('tin', 0.1, 0.07, -h * 0.16, top[1], 16); // the middle post
  f.ball('steel', 0, top[1] + 0.32, 0, 0.13, 20);
  f.pipe('tin', 0.17, 0.135, top[1] + 0.18, top[1] + 0.36, 20);
  f.box('tin', 0, h / 2 - 0.1, 0, 0.52, 0.09, 0.4, 0.03);
  f.box('rubber', 0, h / 2 - 0.04, 0, 0.46, 0.05, 0.36, 0.02);
  f.rod('steel', 0.045, h / 2 - 0.22, h / 2 + 0.06, 10);
  f.put({ x: 0.17, y: top[1] + 0.27, rz: -PI / 2 }, () =>
    f.rod('steel', 0.03, 0, 0.2, 8).lathe(
      'plastic',
      [
        [0.05, 0.16],
        [0.09, 0.18],
        [0.09, 0.3],
        [0.05, 0.32],
      ],
      12,
      { ripple: (a) => 1 + 0.1 * cos(a * 6) },
    ),
  );
  // the braces that make the bar of the A
  const y = -h * 0.17,
    k = (y - feet[0][1]) / (top[1] - feet[0][1]),
    x = mix(feet[1][0], 0.17, k);
  for (const q of [-1, 1]) {
    f.sweep(
      'tin',
      [
        [q * 0.09, y, 0.02],
        [q * (x - 0.04), y, 0.02],
      ],
      rounded(0.2, 0.09, 0.02),
    );
    f.put({ x: q * (x - 0.05), y, rx: PI / 2 }, () => f.rod('steel', 0.045, -0.16, 0.16, 10));
  }
  f.pipe('plastic', 0.17, 0.1, y - 0.15, y + 0.15, 18);
  f.put({ y, rx: PI / 2 }, () => f.rod('steel', 0.04, -0.2, 0.2, 10));
}

export function pencil(f, l, r = 0.12) {
  const h = l / 2,
    six = round(r, 6);
  f.loft(
    'wood',
    [
      [-h + 0.3, 1],
      [h - 0.42, 1],
      [h - 0.02, 0.14],
    ].map(([y, k]) => six.map(([x, z]) => [x * k, y, z * k])),
  );
  f.lathe(
    'lead',
    [
      [0.036, -h + 0.3],
      [0.036, h - 0.1],
      [0.004, h + 0.02],
    ],
    9,
  );
  f.lathe(
    'tin',
    [
      [r * 1.02, -h + 0.16],
      [r * 1.1, -h + 0.2],
      [r * 1.0, -h + 0.24],
      [r * 1.1, -h + 0.28],
      [r * 1.0, -h + 0.32],
      [r * 1.05, -h + 0.42],
      [r * 0.95, -h + 0.42],
      [r * 0.95, -h + 0.16],
    ],
    16,
    { loop: true },
  );
  f.lathe(
    'rubber',
    [
      [r * 0.8, -h],
      [r * 0.95, -h + 0.05],
      [r * 0.95, -h + 0.28],
    ],
    14,
  );
}

// a folding rule: flat sticks of beech, brass joints, and a brass inlay for every mark
export function rule(f, w, h) {
  const top = [0, h / 2 - 0.2],
    stick = (l, big) => {
      f.plate('beech', rounded(0.42, l + 0.36, 0.2, 6), -0.05, 0.05);
      for (let i = 0, n = Math.round(l / 0.115); i < n; i++) {
        const long = i % 5 === 0;
        f.box(
          'brass',
          big * (0.19 - (long ? 0.12 : 0.06)),
          -l / 2 + 0.16 + (i / n) * (l - 0.3),
          0.035,
          long ? 0.2 : 0.11,
          0.022,
          0.028,
        );
      }
    },
    joint = (p, z) =>
      f.put({ x: p[0], y: p[1], z, rx: PI / 2 }, () => {
        f.pipe('brass', 0.15, 0.1, -0.09, 0.09, 24);
        f.rod('steel', 0.05, -0.12, 0.12, 12);
      });
  for (const k of [-1, 1]) {
    const foot = [k * (w / 2 - 0.2), -h / 2 + 0.2],
      mid = [mix(foot[0], top[0], 0.52), mix(foot[1], top[1], 0.52)];
    between(f, foot, mid, (g, l) => stick(l, k), k * 0.03);
    between(f, mid, top, (g, l) => stick(l, k), k * 0.03 + 0.1);
    // the next stick, folded back along the first
    between(
      f,
      [mix(foot[0], mid[0], 0.08), mix(foot[1], mid[1], 0.08)],
      [mix(foot[0], mid[0], 0.94), mix(foot[1], mid[1], 0.94)],
      (g, l) => stick(l, -k),
      k * 0.03 - 0.12,
    );
    joint(foot, k * 0.03 - 0.05);
    joint(mid, k * 0.03 + 0.05);
  }
  joint(top, 0.08);
}

// a pair of compasses, the kind with a wheel in the middle
export function compasses(f, w, h) {
  const top = h / 2 - 0.62,
    foot = -h / 2,
    X = w / 2 - 0.12;
  f.lathe(
    'brass',
    [
      [0.09, top + 0.1],
      [0.1, h / 2 - 0.02],
      [0.07, h / 2],
      [0.05, h / 2],
    ],
    20,
    { ripple: (a) => 1 + 0.07 * cos(a * 12) },
  );
  f.put({ y: top, rx: PI / 2 }, () => {
    f.pipe('steel', 0.3, 0.17, -0.12, 0.12, 30);
    f.rod('brass', 0.11, -0.2, 0.2, 18);
    f.rod('steel', 0.05, -0.24, 0.24, 6);
  });
  const legs = [-1, 1].map((k) => [
    [k * 0.14, top - 0.14],
    [k * X, foot + 0.5],
  ]);
  legs.forEach(([a, b], i) => {
    between(f, b, a, (g, l) => {
      const o = l / 2;
      f.loft(
        'steel',
        [
          [-o, 0.075],
          [-o * 0.4, 0.1],
          [o * 0.5, 0.12],
          [o, 0.09],
        ].map(([y, r]) => rounded(r * 2, 0.17, 0.04, 3).map(([x, z]) => [x, y, z])),
      );
      f.lathe(
        'brass',
        [
          [0.09, -o - 0.14],
          [0.13, -o - 0.1],
          [0.13, -o + 0.1],
          [0.09, -o + 0.14],
        ],
        16,
        { ripple: (a) => 1 + 0.05 * cos(a * 14) },
      );
      if (i) {
        f.put({ y: -o - 0.24 }, () =>
          f.rod('steel', 0.06, -0.12, 0.3, 12).lathe(
            'steel',
            [
              [0.02, -0.24],
              [0.03, -0.1],
            ],
            8,
          ),
        );
      } else {
        f.pipe('steel', 0.085, 0.045, -o - 0.32, -o + 0.05, 14);
        f.lathe(
          'lead',
          [
            [0.004, -o - 0.5],
            [0.04, -o - 0.36],
            [0.04, -o],
          ],
          10,
        );
      }
    });
  });
  const y = -h * 0.14,
    k = (y - legs[1][1][1]) / (legs[1][0][1] - legs[1][1][1]),
    x = mix(legs[1][1][0], legs[1][0][0], k) + 0.22;
  f.put({ y, rz: PI / 2 }, () => {
    f.rod('steel', 0.036, -x, x, 10);
    f.wire('steel', coil(0.045, -x, x, 46, 7), 0.012, 4);
    f.lathe(
      'brass',
      [
        [0.1, -0.075],
        [0.26, -0.06],
        [0.26, 0.06],
        [0.1, 0.075],
      ],
      36,
      { ripple: (a) => 1 + 0.03 * cos(a * 20) },
    );
    for (const q of [-1, 1])
      f.lathe(
        'brass',
        [
          [0.07, q * (x - 0.22) - 0.1],
          [0.1, q * (x - 0.22) - 0.06],
          [0.1, q * (x - 0.22) + 0.06],
          [0.07, q * (x - 0.22) + 0.1],
        ],
        14,
      );
  });
}

// headphones, lying open: the band is the round of a P, the cups its two ends. From x = 0 to w
export function headphones(f, w, h) {
  const H = h / 2,
    band = curve(
      [
        [0.42, H - 0.1, 0],
        [w * 0.62, H - 0.12, 0],
        [w - 0.34, H * 0.62, 0],
        [w - 0.14, 0, 0],
        [w - 0.34, -H * 0.62, 0],
        [w * 0.62, -H + 0.12, 0],
        [0.42, -H + 0.1, 0],
      ],
      9,
    );
  f.sweep('steel', band, rounded(0.035, 0.3, 0.01, 2));
  const soft = band.slice(8, -8);
  f.sweep('leather', soft, rounded(0.28, 0.5, 0.12), { size: (t) => 0.55 + 0.45 * sin(t * PI) ** 0.4 });
  f.sweep(
    'rubber',
    soft.map(([x, y]) => [x - 0.0, y, 0.0]),
    rounded(0.16, 0.36, 0.07),
    { size: (t) => 0.55 + 0.45 * sin(t * PI) ** 0.4 },
  );
  f.wire(
    'copper',
    band.map(([x, y], i) => [x + 0.05 * sin(i * 1.3), y + 0.05 * cos(i * 1.3), 0.15]),
    0.012,
    4,
  );
  for (const k of [-1, 1])
    f.put({ x: 0.46, y: k * (H - 0.18), rz: k > 0 ? 0 : PI }, () => {
      f.box('steel', 0.18 * k, 0.05, 0, 0.42, 0.05, 0.2, 0.02);
      for (let i = 0; i < 5; i++) f.box('steel', (0.05 + i * 0.07) * k, 0.085, 0, 0.02, 0.04, 0.2);
      f.lathe(
        'plastic',
        [
          [0, 0.03],
          [0.28, 0.02],
          [0.44, -0.08],
          [0.46, -0.22],
          [0.43, -0.22],
          [0.41, -0.1],
          [0.27, -0.02],
          [0, -0.01],
        ],
        34,
      ); // the cup
      f.lathe(
        'leather',
        [
          [0.22, -0.22],
          [0.47, -0.22],
          [0.5, -0.32],
          [0.46, -0.42],
          [0.28, -0.42],
          [0.21, -0.32],
        ],
        34,
        { loop: true },
      ); // the cushion
      f.lathe(
        'foam',
        [
          [0.24, -0.24],
          [0.45, -0.24],
          [0.47, -0.32],
          [0.44, -0.4],
          [0.29, -0.4],
          [0.235, -0.32],
        ],
        34,
        { loop: true },
      );
      f.pipe('magnet', 0.21, 0.12, -0.16, -0.08, 26); // and what makes the sound
      f.rod('steel', 0.09, -0.18, -0.08, 20);
      f.rod('steel', 0.22, -0.08, -0.05, 26);
      f.spring('copper', 0.105, 0.009, -0.24, -0.17, 5, 18, 4);
      f.lathe(
        'paper',
        [
          [0.1, -0.24],
          [0.24, -0.2],
          [0.24, -0.19],
          [0.1, -0.23],
        ],
        26,
        { loop: true },
      );
      for (let i = 0; i < 4; i++)
        f.put({ x: 0.34 * cos(((i + 0.5) * PI) / 2), z: 0.34 * sin(((i + 0.5) * PI) / 2) }, () =>
          f.lathe(
            'steel',
            [
              [0.02, -0.2],
              [0.02, -0.08],
              [0.035, -0.07],
              [0.035, -0.05],
            ],
            8,
          ),
        );
      if (k > 0)
        f.box('cell', -0.3, -0.12, 0, 0.16, 0.1, 0.4, 0.02).box(
          'board',
          0.31,
          -0.13,
          0,
          0.16,
          0.025,
          0.36,
          0.02,
        );
    });
}

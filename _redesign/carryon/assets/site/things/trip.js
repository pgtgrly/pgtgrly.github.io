/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What goes along to give a talk: a microphone, a clicker, something in a jar, and clothes for the weather there.
import { arc, curve, mix, round, rounded, TAU } from '../forge.js';

const { sin, cos, PI, max, sqrt } = Math;

// a microphone: a basket of wire, foam, a coil in a magnet, a switch
export function microphone(f, l = 4.6) {
  const s = l / 4.6;
  f.put({ s }, () => {
    f.lathe(
      'tin',
      [
        [0.26, -2.3],
        [0.3, -2.2],
        [0.4, 0.7],
        [0.46, 0.86],
        [0.42, 0.86],
        [0.36, 0.7],
        [0.27, -2.16],
        [0.24, -2.3],
      ],
      34,
      { loop: true },
    );
    f.pipe('steel', 0.24, 0.2, -2.32, -1.9, 26).rod('plastic', 0.2, -2.16, -2.08, 20);
    for (let i = 0; i < 3; i++)
      f.put({ x: 0.1 * cos((i / 3) * TAU + 0.5), z: 0.1 * sin((i / 3) * TAU + 0.5) }, () =>
        f.rod('brass', 0.022, -2.3, -1.86, 8).wire(
          'copper',
          curve(
            [
              [0, -1.86, 0],
              [0.08, -1.0, 0.04],
              [-0.06, 0, 0],
              [0.02, 0.6, 0.05],
            ],
            6,
          ),
          0.014,
          5,
        ),
      );
    const net = (y) => 0.74 * sqrt(max(0, 1 - ((y - 1.44) / 0.82) ** 2));
    for (const k of [-1, 1])
      for (let i = 0; i < 16; i++)
        f.wire(
          'steel',
          Array.from({ length: 22 }, (_, j) => {
            const y = 0.86 + (j / 21) * 1.38,
              a = (i / 16) * TAU + k * j * 0.075;
            return [net(y) * cos(a), y, net(y) * sin(a)];
          }),
          0.014,
          4,
        );
    f.pipe('steel', 0.79, 0.7, 1.32, 1.46, 40);
    f.lathe(
      'foam',
      Array.from({ length: 12 }, (_, i) => [0.94 * net(0.88 + (i / 11) * 1.34), 0.88 + (i / 11) * 1.34]),
      26,
    );
    f.pipe('magnet', 0.3, 0.17, 0.72, 1.02, 26)
      .rod('steel', 0.12, 0.7, 1.06, 18)
      .spring('copper', 0.145, 0.012, 0.86, 1.2, 9, 14, 4);
    f.lathe(
      'paper',
      [
        [0.02, 1.3],
        [0.2, 1.24],
        [0.34, 1.16],
        [0.34, 1.13],
        [0.2, 1.21],
        [0.02, 1.27],
      ],
      28,
      { loop: true },
    );
    f.box('plastic', 0, -0.5, 0.36, 0.2, 0.5, 0.1, 0.05)
      .box('steel', 0, -0.42, 0.42, 0.12, 0.16, 0.08, 0.02)
      .box('board', 0, -0.5, 0.24, 0.22, 0.8, 0.03);
  });
}
// the clicker that turns the pages: two buttons, two small batteries, a light
export function clicker(f, l = 2.6) {
  const s = l / 2.6;
  f.put({ s }, () => {
    f.lump('plastic', 0, 0, 0, 0.82, 2.6, 0.46, 0.45).lump('plastic', 0, 0, 0, 0.72, 2.5, 0.36, 0.45, {
      hollow: true,
    });
    f.box('board', 0, 0.3, 0.02, 0.5, 1.5, 0.03, 0.04);
    for (const [y, r] of [
      [0.72, 0.17],
      [0.26, 0.17],
      [-0.12, 0.09],
    ])
      f.put({ y, z: 0.22, rx: PI / 2 }, () =>
        f
          .lathe(
            'rubber',
            [
              [r, -0.06],
              [r, 0.04],
              [r * 0.7, 0.07],
            ],
            20,
          )
          .pipe('steel', r * 0.6, r * 0.4, -0.12, -0.07, 14),
      );
    for (const k of [-1, 1])
      f.put({ x: k * 0.15, y: -0.72 }, () => {
        f.pipe('steel', 0.12, 0.11, -0.44, 0.42, 18)
          .rod('cell', 0.108, -0.42, 0.4, 16)
          .rod('steel', 0.04, 0.42, 0.48, 8);
        f.spring('steel', 0.07, 0.012, k > 0 ? -0.6 : 0.46, k > 0 ? -0.44 : 0.6, 4);
      });
    f.put({ y: 1.1 }, () => f.pipe('brass', 0.1, 0.06, -0.14, 0.16, 16).rod('glass', 0.06, 0.1, 0.14, 14));
    f.box('stone', 0, 0.02, 0.07, 0.2, 0.2, 0.05).hoop('steel', 0, -1.32, 0, 0.1, 0.02, { n: 18 });
  });
}
// a jar of something nice from there. What is in it: 0 cherries on their stalks, 1 thin waffles, 2 olives, 3 biscuits
export function jar(f, kind = 0, h = 2.6) {
  const s = h / 2.6;
  f.put({ s }, () => {
    f.lathe(
      'glass',
      [
        [0, -1.3],
        [0.84, -1.3],
        [0.92, -1.2],
        [0.92, 0.62],
        [0.72, 0.86],
        [0.72, 1.12],
        [0.64, 1.12],
        [0.64, 0.82],
        [0.84, 0.58],
        [0.84, -1.16],
        [0.5, -1.18],
        [0, -1.12],
      ],
      40,
    );
    f.lathe(
      'tin',
      [
        [0, 1.28],
        [0.8, 1.28],
        [0.84, 1.24],
        [0.84, 0.9],
        [0.8, 0.9],
        [0.8, 1.2],
        [0, 1.22],
      ],
      44,
      { ripple: (a, y) => (y < 1.2 ? 1 + 0.012 * cos(a * 40) : 1) },
    );
    for (let i = 0; i < 3; i++)
      f.put({ y: 0.94 + i * 0.07 }, () =>
        f.hoop('glass', 0, 0, 0, 0.75, 0.025, { flat: false, n: 34, sides: 5 }),
      );
    f.pipe('rubber', 0.76, 0.62, 1.12, 1.18, 34);
    if (kind === 1)
      for (let i = 0; i < 9; i++)
        f.put({ y: -1.02 + i * 0.18, rz: 0.03 * sin(i * 2) }, () => {
          f.lathe(
            'food',
            [
              [0, -0.06],
              [0.74, -0.06],
              [0.78, -0.03],
              [0.74, -0.01],
              [0, -0.01],
            ],
            30,
          ).lathe(
            'food',
            [
              [0, 0.015],
              [0.74, 0.015],
              [0.78, 0.035],
              [0.74, 0.065],
              [0, 0.065],
            ],
            30,
          );
          f.rod('wax', 0.72, -0.01, 0.015, 26);
          for (let k = -4; k <= 4; k++)
            f.wire(
              'food',
              [
                [k * 0.15, 0.07, -0.6 * sqrt(1 - (k / 5) ** 2)],
                [k * 0.15, 0.07, 0.6 * sqrt(1 - (k / 5) ** 2)],
              ],
              0.02,
              4,
            );
        });
    else if (kind === 3)
      for (let i = 0; i < 12; i++)
        f.put(
          {
            x: 0.3 * cos(i * 2.4),
            y: -0.9 + i * 0.13,
            z: 0.3 * sin(i * 2.4),
            rx: 0.5 * sin(i * 3),
            rz: 0.7 * cos(i * 2),
          },
          () =>
            f
              .lathe(
                'food',
                [
                  [0, -0.07],
                  [0.42, -0.07],
                  [0.46, 0],
                  [0.4, 0.07],
                  [0, 0.09],
                ],
                22,
              )
              .ball('horn', 0.16, 0.08, 0.1, 0.05, 7)
              .ball('horn', -0.12, 0.08, -0.14, 0.05, 7)
              .ball('horn', 0.05, 0.08, -0.2, 0.05, 7),
        );
    else {
      const r = kind ? 0.2 : 0.23;
      for (let i = 0; i < 26; i++) {
        const q = 0.6 * sqrt((i % 6) / 6 + 0.06),
          p = [q * cos(i * 2.4), -0.98 + Math.floor(i / 6) * 0.37 + 0.05 * sin(i * 5), q * sin(i * 2.4)];
        f.lump('food', ...p, 2 * r, (kind ? 2.7 : 2) * r, 2 * r, 1, { n: 12 }).lump(
          'wood',
          ...p,
          r * 0.7,
          (kind ? 1.6 : 0.8) * r,
          r * 0.7,
          1,
          { n: 8 },
        );
        if (!kind && i % 2)
          f.wire(
            'wood',
            curve(
              [
                [p[0], p[1] + r, p[2]],
                [p[0] * 0.8, p[1] + r * 2, p[2]],
                [p[0] * 0.5, p[1] + r * 3.2, p[2] * 0.6],
              ],
              4,
            ),
            0.016,
            4,
          );
      }
      f.lathe(
        'water',
        [
          [0, -1.1],
          [0.83, -1.12],
          [0.83, 0.5],
          [0, 0.5],
        ],
        34,
      );
    }
    f.box('paper', 0, -0.36, 0.93, 1.0, 0.7, 0.02, 0.05).wire(
      'cloth',
      arc(0, 0, 0.8, 0.8, 0, TAU, 40).map(([x, y]) => [x, 0.76, y]),
      0.03,
      5,
    );
  });
}

// ---- for the sun
export function sunhat(f, r = 2) {
  f.put({ s: r / 2, rx: PI / 2 }, () => {
    // plaited straw, round and round
    for (let i = 0; i < 26; i++) {
      const t = i / 25,
        q = t < 0.42 ? mix(0.16, 0.98, t / 0.42) : mix(1.02, 2, (t - 0.42) / 0.58),
        y = t < 0.36 ? 0.62 - 0.16 * (t / 0.36) ** 3 : t < 0.42 ? 0.3 : 0.05;
      f.wire(
        'wood',
        Array.from({ length: 64 }, (_, k) => {
          const a = (k / 64) * TAU;
          return [
            (q + 0.014 * cos(k * PI)) * cos(a),
            y + (t > 0.42 ? 0.05 * (t - 0.42) * sin(a * 3) * 4 : 0),
            (q + 0.014 * cos(k * PI)) * sin(a),
          ];
        }),
        0.032,
        4,
        { closed: true },
      );
    }
    f.pipe('nylon', 1.05, 1.0, 0.06, 0.3, 40);
  });
}
export function sandal(f, l = 3) {
  f.put({ s: l / 3 }, () => {
    const o = curve(
      [
        [0, -1.5],
        [0.42, -1.34],
        [0.46, -0.6],
        [0.42, 0],
        [0.58, 0.7],
        [0.46, 1.32],
        [0, 1.52],
        [-0.4, 1.26],
        [-0.46, 0.6],
        [-0.36, -0.2],
        [-0.42, -1.2],
      ].map(([x, y]) => [x, y, 0]),
      5,
      true,
    ).map(([x, y]) => [x, y]);
    f.plate('rubber', o, -0.12, 0.02).plate(
      'leather',
      o.map(([x, y]) => [x * 0.95, y * 0.97]),
      0.02,
      0.07,
    );
    for (let i = 0; i < 17; i++) f.box('rubber', 0.02, -1.3 + i * 0.165, -0.14, 0.66, 0.05, 0.05);
    f.sweep(
      'leather',
      curve(
        [
          [-0.46, 0.5, 0],
          [-0.2, 0.7, 0.3],
          [0.05, 1.0, 0.32],
          [0.03, 1.08, 0.05],
        ],
        8,
      ),
      rounded(0.24, 0.05, 0.02, 2),
    ).sweep(
      'leather',
      curve(
        [
          [0.54, 0.36, 0],
          [0.32, 0.64, 0.3],
          [0.06, 1.0, 0.32],
          [0.03, 1.08, 0.05],
        ],
        8,
      ),
      rounded(0.24, 0.05, 0.02, 2),
    );
    f.sweep(
      'leather',
      curve(
        [
          [-0.42, -0.7, 0],
          [-0.3, -0.62, 0.4],
          [0, -0.55, 0.52],
          [0.34, -0.62, 0.4],
          [0.46, -0.7, 0],
        ],
        8,
      ),
      rounded(0.18, 0.05, 0.02, 2),
    );
    f.put({ x: 0.36, y: -0.62, z: 0.42 }, () =>
      f
        .wire(
          'brass',
          rounded(0.26, 0.24, 0.05, 3).map(([x, y]) => [x, y, 0]),
          0.026,
          6,
          { closed: true },
        )
        .wire(
          'brass',
          [
            [-0.12, 0, 0],
            [0.13, 0, 0.03],
          ],
          0.018,
          5,
        ),
    );
  });
}
export function sunglasses(f, w = 2.8) {
  f.put({ s: w / 2.8 }, () => {
    for (const k of [-1, 1]) {
      const lens = curve(
          [
            [0.16, 0.24],
            [0.3, 0.36],
            [0.9, 0.38],
            [1.22, 0.3],
            [1.18, -0.06],
            [0.9, -0.38],
            [0.48, -0.38],
            [0.2, -0.1],
          ].map(([x, y]) => [k * x, y, 0]),
          5,
          true,
        ).map(([x, y]) => [x, y]),
        rim = lens.map(([x, y]) => [x - k * 0.7 + (x - k * 0.7) * 0.14 + k * 0.7, y * 1.17]);
      f.plate('horn', rim, -0.07, 0.07, [lens]).plate('glass', lens, -0.025, 0.045);
      f.sweep(
        'horn',
        curve(
          [
            [k * 1.36, 0.24, -0.02],
            [k * 1.38, 0.22, -0.18],
            [k * 1.2, 0.12, -0.24 - k * 0.05],
            [-k * 0.4, -0.04, -0.24 - k * 0.05],
            [-k * 0.95, -0.24, -0.24 - k * 0.05],
          ],
          7,
        ),
        rounded(0.06, 0.16, 0.02, 2),
        { up: [0, 1, 0.2] },
      );
      f.wire(
        'steel',
        curve(
          [
            [k * 1.1, 0.1, -0.24 - k * 0.05],
            [-k * 0.4, -0.04, -0.24 - k * 0.05],
            [-k * 0.9, -0.22, -0.24 - k * 0.05],
          ],
          6,
        ),
        0.02,
        5,
      );
      f.put({ x: k * 1.34, y: 0.24, z: -0.08 }, () => f.rod('steel', 0.03, -0.09, 0.09, 8));
    }
    f.wire(
      'horn',
      curve(
        [
          [-0.2, 0.2, 0],
          [0, 0.26, 0.04],
          [0.2, 0.2, 0],
        ],
        5,
      ),
      0.06,
      8,
    );
  });
}
// ---- for the cold
export function woolhat(f, r = 1.5) {
  f.put({ s: r / 1.5 }, () => {
    for (let i = 0; i < 17; i++) {
      const y = -1.0 + i * 0.13,
        q = i < 4 ? 1.5 : 1.42 * sqrt(max(0.02, 1 - ((y + 0.5) / 1.66) ** 2));
      for (const z of [-1, 1])
        f.wire(
          'wool',
          Array.from({ length: 44 }, (_, k) => {
            const x = mix(-1, 1, k / 43);
            return [
              x * q,
              y + 0.045 * Math.abs(sin(k * 1.1 + (i % 2))) - 0.08 * x * x,
              z * 0.34 * sqrt(max(0, 1 - x * x)) + 0.03 * cos(k * 2.2),
            ];
          }),
          i < 4 ? 0.06 : 0.047,
          5,
        );
    }
    f.put({ y: 1.44 }, () => {
      for (let i = 0; i < 90; i++) {
        const a = i * 2.4,
          b = Math.acos(1 - (2 * (i + 0.5)) / 90);
        f.wire(
          'wool',
          [
            [0, 0, 0],
            [0.46 * sin(b) * cos(a), 0.46 * cos(b), 0.46 * sin(b) * sin(a)],
          ],
          0.022,
          4,
        );
      }
    });
  });
}
export function mitten(f, s = 1) {
  f.put({ s }, () => {
    const o = curve(
      [
        [-0.44, -0.6],
        [0.44, -0.6],
        [0.5, 0],
        [0.92, 0.42],
        [0.84, 0.72],
        [0.56, 0.6],
        [0.5, 0.9],
        [0.34, 1.32],
        [0, 1.44],
        [-0.36, 1.3],
        [-0.52, 0.8],
        [-0.5, 0],
      ].map(([x, y]) => [x, y, 0]),
      5,
      true,
    ).map(([x, y]) => [x, y]);
    f.plate('wool', o, -0.2, -0.08).plate(
      'wool',
      o.map(([x, y]) => [x * 0.98, y]),
      0.08,
      0.2,
    );
    f.wire(
      'wool',
      o.map(([x, y]) => [x, y, 0]),
      0.09,
      6,
      { closed: true },
    );
    for (let i = 0; i < 11; i++) f.box('wool', -0.42 + i * 0.084, -0.94, 0, 0.045, 0.72, 0.4, 0.02);
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 6; i++)
        f.wire(
          'wool',
          [
            [-0.36 + i * 0.13, 0.96 - j * 0.16, 0.22],
            [-0.3 + i * 0.13, 0.88 - j * 0.16, 0.24],
            [-0.24 + i * 0.13, 0.96 - j * 0.16, 0.22],
          ],
          0.018,
          4,
        );
  });
}
export function scarf(f, w = 3, h = 2) {
  // rolled up
  const line = Array.from({ length: 130 }, (_, i) => {
    const a = (i / 129) * TAU * 3.4,
      r = 0.16 + (i / 129) * 0.84;
    return [(w / 2 - 0.2) * r * cos(a), (h / 2 - 0.2) * r * sin(a), 0];
  });
  f.sweep('wool', line, rounded(0.13, 1.0, 0.05, 2));
  for (let i = 0; i < 12; i++)
    f.wire(
      'wool',
      curve(
        [
          [w / 2 - 0.3, 0.2 - i * 0.012, -0.45 + i * 0.08],
          [w / 2 - 0.1 + 0.04 * (i % 3), 0.5, -0.45 + i * 0.08],
          [w / 2 - 0.22 + 0.1 * (i % 2), 0.86, -0.45 + i * 0.08],
        ],
        4,
      ),
      0.03,
      4,
    );
}
// ---- for a mild day out
export function disc(f, r = 1.5) {
  f.put({ s: r / 1.5, rx: PI / 2 }, () => {
    f.lathe(
      'plastic',
      [
        [0, 0.16],
        [0.9, 0.15],
        [1.3, 0.08],
        [1.48, -0.06],
        [1.5, -0.24],
        [1.4, -0.24],
        [1.38, -0.08],
        [1.24, 0.02],
        [0.88, 0.09],
        [0, 0.1],
      ],
      60,
    );
    for (const q of [0.62, 0.76, 0.9, 1.04, 1.18])
      f.hoop('plastic', 0, 0.12, 0, q, 0.02, { flat: false, n: 50, sides: 4 });
    for (let i = 0; i < 12; i++)
      f.put({ ry: (i / 12) * TAU }, () => f.box('plastic', 0.34, 0.16, 0, 0.24, 0.03, 0.05, 0.01));
  });
}
export function ball(f, r = 0.8) {
  // a tennis ball: felt on rubber on air, and its one long seam
  f.lump('wool', 0, 0, 0, 2 * r, 2 * r, 2 * r, 1, { n: 30 }).lump(
    'wool',
    0,
    0,
    0,
    1.9 * r,
    1.9 * r,
    1.9 * r,
    1,
    { hollow: true, n: 30 },
  );
  f.lump('rubber', 0, 0, 0, 1.88 * r, 1.88 * r, 1.88 * r, 1, { n: 28 }).lump(
    'rubber',
    0,
    0,
    0,
    1.62 * r,
    1.62 * r,
    1.62 * r,
    1,
    { hollow: true, n: 28 },
  );
  f.wire(
    'rubber',
    Array.from({ length: 70 }, (_, i) => {
      const t = (i / 70) * TAU,
        [a, b] = [0.72, 0.28],
        p = [a * cos(t) + b * cos(3 * t), a * sin(t) - b * sin(3 * t), 2 * sqrt(a * b) * sin(2 * t)],
        l = Math.hypot(...p);
      return p.map((v) => (v / l) * r);
    }),
    0.045 * r,
    5,
    { closed: true },
  );
}
export function trainer(f, l = 3.4) {
  // a running shoe from above
  f.put({ s: l / 3.4 }, () => {
    const o = curve(
      [
        [0, -1.7],
        [0.48, -1.5],
        [0.52, -0.7],
        [0.46, 0],
        [0.62, 0.8],
        [0.44, 1.5],
        [0, 1.7],
        [-0.44, 1.4],
        [-0.52, 0.6],
        [-0.4, -0.2],
        [-0.48, -1.4],
      ].map(([x, y]) => [x, y, 0]),
      5,
      true,
    ).map(([x, y]) => [x, y]);
    f.plate('foam', o, -0.3, -0.06).plate('rubber', o, -0.36, -0.3);
    for (let i = 0; i < 20; i++)
      f.wire(
        'rubber',
        [
          [-0.4, -1.4 + i * 0.146, -0.38],
          [0, -1.34 + i * 0.146, -0.38],
          [0.4, -1.4 + i * 0.146, -0.38],
        ],
        0.028,
        4,
      );
    f.loft(
      'nylon',
      [
        [1, -0.06],
        [0.98, 0.16],
        [0.86, 0.36],
      ].map(([k, z]) => o.map(([x, y]) => [x * k, y * k, z])),
    ).loft(
      'nylon',
      [
        [0.94, -0.04],
        [0.91, 0.16],
        [0.8, 0.34],
      ].map(([k, z]) => o.map(([x, y]) => [x * k, y * k, z])),
      { hollow: true },
    );
    f.plate('cloth', round(0.34, 24, 0.62, 0, -0.86), 0.34, 0.42, [round(0.26, 20, 0.52, 0, -0.86)]);
    for (let i = 0; i < 5; i++)
      for (const k of [-1, 1])
        f.wire(
          'cloth',
          [
            [k * 0.28, -0.1 + i * 0.2, 0.42],
            [0, 0, 0.46].map((v, n) => (n === 1 ? 0 + i * 0.2 : v)),
            [-k * 0.28, 0.1 + i * 0.2, 0.42],
          ],
          0.028,
          5,
        ).put({ x: k * 0.3, y: -0.1 + i * 0.2, z: 0.4 }, () =>
          f.hoop('brass', 0, 0, 0, 0.05, 0.016, { n: 12, sides: 5 }),
        );
    for (const k of [-1, 1])
      f.wire(
        'cloth',
        curve(
          [
            [0, -0.14, 0.46],
            [k * 0.3, -0.02, 0.5],
            [k * 0.4, -0.3, 0.46],
            [0, -0.2, 0.48],
          ],
          6,
        ),
        0.028,
        5,
      ).wire(
        'cloth',
        curve(
          [
            [0, -0.16, 0.46],
            [k * 0.2, -0.5, 0.5],
            [k * 0.5, -0.66, 0.4],
          ],
          6,
        ),
        0.028,
        5,
      );
  });
}

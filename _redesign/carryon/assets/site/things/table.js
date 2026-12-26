/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Things from the kitchen: cutlery, a flask that is still half full, a sandwich.
import { curve, mix, rounded, TAU } from '../forge.js';

const { sin, cos, PI, max, min } = Math;

// spoons and forks are one sheet of steel, pressed: half width and height above the table for every place along them
function pressed(f, l, half, rise, t = 0.05, n = 60) {
  const h = l / 2;
  f.sheet(
    'steel',
    (u, v) => {
      const y = mix(-h, h, u),
        w = half(u);
      return [(v * 2 - 1) * w, y, rise(u, v * 2 - 1)];
    },
    n,
    10,
    t,
  );
}
const handle = (u) => mix(0.17, 0.075, min(1, u / 0.5) ** 0.7) * min(1, Math.sqrt(max(0, u) / 0.035 + 0.02));
export function spoon(f, l, w = 0.62) {
  const bowl = (u) => (u > 0.66 ? (w / 2) * Math.sqrt(max(0, 1 - ((u - 0.83) / 0.17) ** 2)) ** 0.9 : 0);
  pressed(
    f,
    l,
    (u) => max(bowl(u), u < 0.7 ? handle(u) : 0, 0.004),
    (u, v) => 0.16 * sin(u * PI) - (u > 0.66 ? 0.17 * (1 - v * v) * sin(((u - 0.66) / 0.34) * PI) : 0),
    0.07,
  );
  f.wire(
    'steel',
    curve(
      [
        [0, -l * 0.48, 0.05],
        [0, -l * 0.3, 0.16],
        [0, 0, 0.2],
      ],
      6,
    ),
    0.02,
    6,
  );
}
export function fork(f, l, w = 0.6) {
  const h = l / 2,
    neck = h - l * 0.32,
    root = h - l * 0.2;
  pressed(
    f,
    l * 0.68,
    (u) => handle(u * 0.72),
    (u) => 0.16 * sin(u * 0.72 * PI),
    0.07,
    40,
  );
  f.put({ y: 0 }, () => {
    const side = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      side.push([mix(0.08, w / 2, t * t * (3 - 2 * t)), mix(neck - 0.02, root, t)]);
    }
    const out = [...side],
      tine = w / 7.4,
      gap = (w - 4 * tine) / 3;
    for (let i = 3; i >= 0; i--) {
      const x = -w / 2 + i * (tine + gap);
      out.push([x + tine, h - 0.1], [x + tine * 0.7, h], [x + tine * 0.3, h], [x, h - 0.1]);
      if (i)
        for (let k = 0; k <= 4; k++)
          out.push([
            x - gap / 2 + (gap / 2) * cos((k / 4) * PI),
            root + 0.08 - (gap / 2) * sin((k / 4) * PI),
          ]);
    }
    out.push(...side.reverse().map(([x, y]) => [-x, y]));
    f.plate('steel', out, 0.02, 0.09);
  });
  f.wire(
    'steel',
    curve(
      [
        [0, -l * 0.16 - h * 0.62, 0.05],
        [0, -h * 0.4, 0.14],
        [0, -h * 0.05, 0.18],
      ],
      6,
    ),
    0.02,
    6,
  );
}

// a steel flask: two walls with nothing between them, tea inside, a stopper with a spring
export function flask(f, l, w = 0.85) {
  const s = w / 0.85;
  f.put({ s }, () => {
    const h = l / s / 2,
      up = h - 0.75;
    f.lathe(
      'steel',
      [
        [0, -h],
        [0.38, -h],
        [0.42, -h + 0.05],
        [0.42, up - 0.32],
        [0.3, up],
        [0.28, up + 0.2],
        [0.262, up + 0.2],
        [0.28, up - 0.02],
        [0.402, up - 0.33],
        [0.402, -h + 0.02],
        [0, -h + 0.02],
      ],
      34,
    );
    f.lathe(
      'steel',
      [
        [0, -h + 0.13],
        [0.3, -h + 0.13],
        [0.35, -h + 0.2],
        [0.35, up - 0.34],
        [0.25, up - 0.05],
        [0.25, up + 0.18],
        [0.236, up + 0.18],
        [0.236, up - 0.05],
        [0.336, up - 0.35],
        [0.336, -h + 0.2],
        [0.29, -h + 0.146],
        [0, -h + 0.146],
      ],
      34,
    );
    f.lathe(
      'water',
      [
        [0.29, -h + 0.147],
        [0.336, -h + 0.2],
        [0.336, h * 0.08],
      ],
      30,
    );
    f.lathe(
      'copper',
      [
        [0.02, -h + 0.05],
        [0.06, -h + 0.09],
        [0.02, -h + 0.12],
      ],
      12,
    );
    f.lathe(
      'plastic',
      [
        [0.22, up - 0.18],
        [0.225, up + 0.14],
        [0.3, up + 0.24],
        [0.3, up + 0.3],
        [0.16, up + 0.3],
        [0.16, up - 0.1],
        [0.1, up - 0.18],
      ],
      26,
    );
    f.spring('steel', 0.07, 0.014, up - 0.08, up + 0.26, 5);
    f.rod('steel', 0.02, up - 0.16, up + 0.34, 8);
    f.rod('plastic', 0.1, up + 0.3, up + 0.38);
    for (let i = 0; i < 4; i++)
      f.put({ y: up + 0.02 + i * 0.045 }, () =>
        f.lathe(
          'plastic',
          [
            [0.232, -0.012],
            [0.255, 0],
            [0.232, 0.012],
          ],
          24,
        ),
      );
    f.lathe(
      'plastic',
      [
        [0.36, up + 0.02],
        [0.38, up + 0.1],
        [0.34, h - 0.05],
        [0.3, h],
        [0, h],
        [0, h - 0.05],
        [0.28, h - 0.05],
        [0.31, h - 0.09],
        [0.345, up + 0.1],
        [0.325, up + 0.02],
      ],
      30,
    );
    f.pipe('steel', 0.372, 0.36, up + 0.08, up + 0.17, 30);
  });
}

// a sandwich in paper: bread with holes, cheese, tomato, lettuce
export function sandwich(f, s = 1) {
  f.put({ s }, () => {
    const crust = [
        [-0.95, -0.55],
        [0.95, -0.55],
        [0.95, 0.4],
        [0.7, 0.66],
        [0.2, 0.6],
        [-0.2, 0.6],
        [-0.7, 0.66],
        [-0.95, 0.4],
      ].map(([x, y]) => [x, y, 0]),
      out = curve(crust, 4, true).map(([x, y]) => [x, y]);
    const holes = Array.from({ length: 13 }, (_, i) => [
      0.68 * cos(i * 2.4) * Math.sqrt(i / 13),
      0.42 * sin(i * 2.4) * Math.sqrt(i / 13),
      0.04 + (0.03 * ((i * 7) % 5)) / 5,
    ]);
    for (const [z, k] of [
      [-0.22, 0],
      [0.12, 1],
    ]) {
      f.plate('food', out, z, z + 0.16);
      for (const [x, y, r] of holes) f.ball('food', k ? -x : x, y, z + 0.08, r, 8);
    }
    f.sheet(
      'food',
      (u, v) => [
        mix(-1.02, 1.02, u),
        mix(-0.62, 0.62, v),
        -0.04 + 0.05 * sin(u * 30) * (Math.abs(v - 0.5) * 2) ** 3,
      ],
      60,
      10,
      0.02,
    );
    f.box('wax', 0.05, 0, 0.0, 1.7, 1.0, 0.05, 0.03);
    for (const [x, y] of [
      [-0.42, 0.08],
      [0.36, -0.06],
    ]) {
      f.put({ x, y, z: 0.06 }, () => {
        f.plate(
          'water',
          Array.from({ length: 28 }, (_, i) => [0.36 * cos((i / 28) * TAU), 0.36 * sin((i / 28) * TAU)]),
          -0.03,
          0.03,
        );
        for (let i = 0; i < 10; i++)
          f.lump('food', 0.23 * cos((i / 10) * TAU), 0.23 * sin((i / 10) * TAU), 0, 0.07, 0.05, 0.05, 1, {
            n: 8,
          });
      });
    }
  });
}

// half a sandwich, cut from corner to corner, seen from the cut side: bread, lettuce, tomato, cheese, bread
export function wedge(f, s = 1) {
  f.put({ s }, () => {
    const slice = (y) => {
      const n = 26,
        top = Array.from({ length: n + 1 }, (_, i) => [
          mix(-1, 1, i / n),
          y + 0.17 + 0.03 * sin(i * 1.3) * sin((i / n) * PI),
        ]);
      f.plate(
        'food',
        [[-1, y - 0.15], [-0.4, y - 0.17], [0.4, y - 0.15], [1, y - 0.16], ...top.reverse()],
        -0.4,
        0.4,
      );
      for (let i = 0; i < 16; i++)
        f.lump(
          'food',
          -0.88 + i * 0.117,
          y + 0.07 * sin(i * 4.1),
          0.1 * cos(i * 3),
          0.09 + 0.03 * (i % 3),
          0.07,
          0.5,
          0.9,
          { n: 8, hollow: true },
        );
      for (const k of [-1, 1]) f.box('wood', k * 0.985, y, 0, 0.05, 0.31, 0.8, 0.02);
    };
    slice(-0.46);
    slice(0.48);
    f.sheet(
      'food',
      (u, v) => [mix(-1.12, 1.12, u), -0.2 + 0.06 * sin(u * 34) + 0.05 * sin(v * 9), mix(-0.44, 0.44, v)],
      60,
      6,
      0.02,
    );
    f.sweep(
      'food',
      Array.from({ length: 60 }, (_, i) => [mix(-1.12, 1.12, i / 59), -0.2 + 0.06 * sin((i / 59) * 34), 0]),
      rounded(0.03, 0.9),
    );
    for (const x of [-0.5, 0.34]) f.lump('water', x, -0.02, 0, 0.78, 0.17, 0.8, 0.5, { n: 18 });
    f.box('wax', 0.02, 0.16, 0, 2.06, 0.1, 0.84, 0.02);
    f.box('wax', 0.3, 0.25, 0, 1.3, 0.05, 0.8, 0.02);
  });
}

// a mug, lying on its side with a tea bag still in it
export function mug(f, s = 1) {
  f.put({ s }, () => {
    f.lathe(
      'stone',
      [
        [0, -0.5],
        [0.4, -0.5],
        [0.46, -0.42],
        [0.46, 0.5],
        [0.4, 0.5],
        [0.4, -0.38],
        [0, -0.42],
      ],
      34,
    );
    f.wire(
      'stone',
      curve(
        [
          [0.44, 0.28, 0],
          [0.72, 0.3, 0],
          [0.82, 0, 0],
          [0.68, -0.26, 0],
          [0.44, -0.24, 0],
        ],
        6,
      ),
      0.06,
      10,
    );
  });
}

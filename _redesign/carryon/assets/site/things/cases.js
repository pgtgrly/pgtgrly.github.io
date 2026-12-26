/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What it all travels in: a hard case with a zip round it, wheels, and a handle that slides out.
import { curve, mix, round, rounded, TAU } from '../forge.js';

const { sin, cos, PI, hypot } = Math;

const shell = (w, h, d, r, k) =>
  [
    [-0.5, 0.94],
    [-0.44, 0.985],
    [-0.3, 1],
    [0.3, 1],
    [0.44, 0.985],
    [0.5, 0.94],
  ].map(([z, q]) => {
    const less = ((1 - q) * Math.min(w, h)) / 2 + k;
    return rounded(w - 2 * less, h - 2 * less, r, 8).map(([x, y]) => [x, y, z * (d - 2 * k)]);
  });

// points evenly along a closed outline, with the way it runs
export function steps(line, gap) {
  const out = [],
    n = line.length;
  let left = 0;
  for (let i = 0; i < n; i++) {
    const [a, b] = [line[i], line[(i + 1) % n]],
      l = hypot(b[0] - a[0], b[1] - a[1]),
      t = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (; left < l; left += gap) out.push([mix(a[0], b[0], left / l), mix(a[1], b[1], left / l), t]);
    left -= l;
  }
  return out;
}

function castor(f) {
  // two small wheels on one axle, in a fork that turns
  f.put({ x: -0.2 }, () => {
    for (const k of [-1, 1])
      f.put({ y: k * 0.17 }, () => {
        f.lathe(
          'rubber',
          [
            [0.27, -0.09],
            [0.33, -0.06],
            [0.33, 0.06],
            [0.27, 0.09],
          ],
          30,
          { loop: true },
        );
        f.pipe('plastic', 0.28, 0.12, -0.05, 0.05, 28);
        f.pipe('steel', 0.13, 0.1, -0.05, 0.05, 22).pipe('steel', 0.07, 0.045, -0.05, 0.05, 18);
        for (let i = 0; i < 7; i++)
          f.ball('steel', 0.086 * cos((i / 7) * TAU), 0, 0.086 * sin((i / 7) * TAU), 0.02, 7);
      });
    f.rod('steel', 0.04, -0.3, 0.3, 10);
    f.box('plastic', 0.14, 0, 0, 0.5, 0.12, 0.3, 0.05);
  });
  f.put({ x: 0.16, rz: PI / 2 }, () =>
    f.rod('steel', 0.06, -0.26, 0.14, 12).pipe('steel', 0.16, 0.08, -0.12, -0.02, 18),
  );
  f.box('plastic', 0.24, 0, 0, 0.16, 0.8, 0.62, 0.06);
  for (const y of [-0.3, 0.3]) f.put({ x: 0.28, y, rz: PI / 2 }, () => f.rod('steel', 0.035, -0.14, 0.05, 8));
}

// the case: `w` along the way it rolls (wheels at the left, handle at the right), `h` across, `d` deep. `out`: how far the handle is pulled. `tucked`: the pulls of the zip lie inwards
export function suitcase(f, w, h, d, { out = 1.5, r = 1.0, tucked = false } = {}) {
  f.loft('shell', shell(w, h, d, r, 0)).loft('shell', shell(w, h, d, r, 0.045), { hollow: true });
  const X = w / 2,
    Y = h / 2;
  // ribs pressed into both faces
  for (const z of [-1, 1])
    for (let i = -4; i <= 4; i++) {
      const y = i * h * 0.1;
      f.sweep(
        'shell',
        curve(
          [
            [-X + 0.9, y, z * (d / 2 + 0.0)],
            [0, y, z * (d / 2 + 0.03)],
            [X - 0.9, y, z * (d / 2 + 0.0)],
          ],
          6,
        ),
        rounded(0.12, 0.09, 0.02, 2),
      );
    }
  // the zip: tape, two rows of teeth, two sliders with their pulls
  const edge = rounded(w + 0.02, h + 0.02, r, 10);
  f.sweep(
    'nylon',
    edge.map(([x, y]) => [x, y, 0]),
    rounded(0.03, 0.36),
    { closed: true },
  );
  steps(edge, 0.092).forEach(([x, y, a], i) =>
    f.put({ x, y, z: i % 2 ? 0.035 : -0.035, rz: a }, () => f.box('brass', 0, 0.01, 0, 0.05, 0.06, 0.09)),
  );
  for (const x of [X * 0.3, X * 0.3 + 0.5])
    f.put({ x, y: -Y - 0.03, rz: tucked ? PI : 0 }, () => {
      f.box('brass', 0, 0, 0, 0.3, 0.1, 0.24, 0.04);
      f.wire(
        'brass',
        rounded(0.12, 0.2, 0.05, 3).map(([a, b]) => [a, b - 0.14, 0.05]),
        0.02,
        6,
        { closed: true },
      );
      f.plate(
        'brass',
        rounded(0.16, 0.44, 0.06).map(([a, b]) => [a, b - 0.42]),
        0.02,
        0.07,
        [round(0.035, 10, 0.05, 0, -0.27)],
      );
    });
  // corners, rivets, feet
  for (const sx of [-1, 1])
    for (const sy of [-1, 1]) {
      const c = [sx * (X - r), sy * (Y - r)],
        a = Math.atan2(sy, sx);
      for (const z of [-1, 1])
        for (const q of [-0.5, 0, 0.5])
          f.put(
            {
              x: c[0] + (r - 0.16) * cos(a + q),
              y: c[1] + (r - 0.16) * sin(a + q),
              z: z * (d / 2 - 0.1),
              rx: PI / 2,
            },
            () =>
              f.lathe(
                'steel',
                [
                  [0.03, -0.09],
                  [0.03, 0.06],
                  [0.07, 0.07],
                  [0.05, 0.1],
                ],
                10,
              ),
          );
    }
  for (const x of [-0.5, 0, 0.5])
    f.put({ x: x * w * 0.62, y: Y + 0.05 }, () =>
      f
        .lathe(
          'rubber',
          [
            [0.16, -0.06],
            [0.12, 0.08],
          ],
          14,
        )
        .rod('steel', 0.035, -0.12, 0.04, 8),
    );
  // wheels
  for (const y of [-1, 1])
    for (const z of [-1, 1]) f.put({ x: -X - 0.22, y: y * (Y - 0.95), z: z * d * 0.27 }, () => castor(f));
  // the handle that slides: two pairs of tubes along the edges of the case, and a grip
  for (const y of [-1, 1]) {
    f.put({ y: y * (Y - 0.42), z: -d * 0.36, rz: -PI / 2 }, () => {
      f.lathe(
        'tin',
        [
          [0.11, -X + 0.4],
          [0.11, X - 0.05],
          [0.095, X - 0.05],
          [0.095, -X + 0.4],
        ],
        14,
        { loop: true },
      );
      f.pipe('tin', 0.085, 0.068, -X * 0.1 + out, X + out - 0.12, 14);
      f.rod('plastic', 0.08, -X * 0.1 + out - 0.05, -X * 0.1 + out + 0.2, 12);
      f.spring('steel', 0.045, 0.01, -X * 0.1 + out + 0.2, -X * 0.1 + out + 0.6, 8);
      f.wire(
        'steel',
        [
          [0, -X * 0.1 + out + 0.6, 0],
          [0, X + out - 0.2, 0],
        ],
        0.012,
        5,
      );
      f.box('plastic', 0, X - 0.02, 0, 0.36, 0.2, 0.36, 0.06);
      f.box('plastic', 0, -X + 0.42, 0, 0.3, 0.24, 0.3, 0.05);
    });
  }
  f.put({ x: X + out - 0.05, z: -d * 0.36 }, () => {
    const line = curve(
      [
        [-0.12, -Y + 0.42, 0],
        [0.1, -Y + 0.52, 0],
        [0.16, -Y * 0.5, 0],
        [0.16, Y * 0.5, 0],
        [0.1, Y - 0.52, 0],
        [-0.12, Y - 0.42, 0],
      ],
      8,
    );
    f.sweep('rubber', line, rounded(0.3, 0.34, 0.12), { size: (t) => 0.8 + 0.2 * sin(t * PI) });
    f.sweep(
      'steel',
      line.map(([x, y, z]) => [x + 0.02, y, z]),
      rounded(0.03, 0.12),
    );
    f.box('plastic', 0.02, 0, 0, 0.16, 0.8, 0.2, 0.05);
    f.put({ x: 0.1 }, () => f.spring('steel', 0.05, 0.012, -0.25, 0.25, 9));
  });
  // the carrying handles
  for (const [x, y, a, l] of [
    [0, Y + 0.02, 0, 2.6],
    [X + 0.02, 0, -PI / 2, 2.4],
  ])
    f.put({ x, y, rz: a }, () => {
      f.sweep(
        'leather',
        curve(
          [
            [-l / 2, 0, 0],
            [-l * 0.36, 0.2, 0],
            [0, 0.25, 0],
            [l * 0.36, 0.2, 0],
            [l / 2, 0, 0],
          ],
          7,
        ),
        rounded(0.13, 0.5, 0.05),
      );
      f.sweep(
        'steel',
        curve(
          [
            [-l / 2, -0.01, 0],
            [-l * 0.36, 0.19, 0],
            [0, 0.24, 0],
            [l * 0.36, 0.19, 0],
            [l / 2, -0.01, 0],
          ],
          7,
        ),
        rounded(0.02, 0.3),
      );
      for (const k of [-1, 1]) {
        f.box('plastic', (k * l) / 2, 0.02, 0, 0.36, 0.2, 0.62, 0.05);
        for (const z of [-0.18, 0.18])
          f.put({ x: (k * l) / 2, z }, () =>
            f.lathe(
              'steel',
              [
                [0.03, -0.16],
                [0.03, 0.08],
                [0.06, 0.1],
                [0.06, 0.13],
              ],
              10,
            ),
          );
      }
    });
  // elastic straps over the clothes
  f.put({ z: d * 0.3 }, () => {
    for (const k of [-1, 1])
      f.sweep(
        'cloth',
        [
          [-X * 0.6, k * Y * 0.92, 0],
          [0, 0, 0.2],
          [X * 0.6, -k * Y * 0.92, 0],
        ],
        rounded(0.34, 0.05),
      );
    f.plate('plastic', rounded(0.62, 0.5, 0.08), 0.14, 0.24, [
      rounded(0.36, 0.1, 0.02).map(([x, y]) => [x, y + 0.1]),
      rounded(0.36, 0.1, 0.02).map(([x, y]) => [x, y - 0.1]),
    ]);
  });
}

// a small one, for the cabin
export const cabin = (f) => f.put({ s: 0.62 }, () => suitcase(f, 10.4, 7.2, 3.8, { out: 1.1 }));

// a tray to put your things in, with a rim you can hold. The machine hardly sees it
export function tray(f, w, h, d = 1.5) {
  const ring = (k, z) => rounded(w - k, h - k, 0.7, 7).map(([x, y]) => [x, y, z]);
  // up the outside, over the rim, and down to the floor
  f.loft('tub', [
    ring(0.9, -0.14),
    ring(0.74, -0.06),
    ring(0.18, d - 0.14),
    ring(0, d - 0.14),
    ring(0, d),
    ring(0.32, d),
    ring(0.98, 0.1),
    ring(1.14, 0),
  ]);
  for (let i = -3; i <= 3; i++) f.box('tub', 0, i * h * 0.12, 0.02, w - 2, 0.12, 0.08, 0.05);
  for (const k of [-1, 1])
    for (let i = -2; i <= 2; i++) f.box('tub', k * (w / 2 - 0.1), i * 0.4, d - 0.2, 0.1, 0.12, 0.3, 0.03);
}
// one strip of the heavy curtain at the end of the machine: it hangs, and lies over whatever goes under it. It starts at (0, 0) and points right
export function strip(f, l, w, i = 0) {
  const lift = 0.7 + 0.5 * sin(i * 2.3),
    line = curve(
      [
        [-0.5, 0, 3.4],
        [0.2, 0, 3.3],
        [l * 0.5, 0.05 * sin(i * 1.7), 2.3 + lift * 0.4],
        [l, 0.12 * sin(i * 2.9), 1.0 + lift],
      ],
      7,
    );
  f.sweep('lead2', line, rounded(w, 0.13, 0.05, 2));
}

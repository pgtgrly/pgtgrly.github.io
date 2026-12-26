/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// People. One of them reads the paper, and nothing whatever puts them out of register.
import { ring } from './pen.js';
import { N, I } from './inks.js';

export function people({ things, tall, p, sets, chimney, tank, aerial, pot, roof, m }) {
  // people. One of them reads the paper and nothing whatever puts him out of register
  const person = (x, y, z, s, o) => {
    const still = o.still ? 1 : 0,
      t = still ? null : things.add(x, y, z, { kind: 'folk', y0: y, soft: 1.2 });
    if (t) sets.folk.push(t);
    p.o = t ? t.id : 0;
    const f = (q, c, k = {}) =>
        p.fill(
          q.map(([a, b]) => [x + a * s, y + b * s]),
          c,
          { still, loose: t ? 0.7 : 0, ...k },
        ),
      l = (q, w, k = {}) =>
        p.line(
          q.map(([a, b]) => [x + a * s, y + b * s]),
          w,
          k,
        ),
      e = (q, w = 0.05, k) =>
        p.outline(
          q.map(([a, b]) => [x + a * s, y + b * s]),
          w,
          k,
        );
    p.front(z);
    for (const a of [-0.16, 0.14]) {
      const q = [
        [a - 0.09, 0],
        [a + 0.1, 0],
        [a + 0.09, 0.7],
        [a - 0.08, 0.7],
      ];
      f(q, o.legs || I.violet, { z: -0.02 });
      e(q, 0.035, { z: -0.01 });
      f(
        [
          [a - 0.11, -0.05],
          [a + 0.24, -0.05],
          [a + 0.2, 0.07],
          [a - 0.09, 0.08],
        ],
        N,
        { black: 1, z: 0 },
      );
    }
    const coat = [
      [-0.42, 0.55],
      [0.44, 0.53],
      [0.36, 1.1],
      [0.3, 1.55],
      [0.14, 1.68],
      [-0.14, 1.68],
      [-0.3, 1.53],
      [-0.34, 1.1],
    ];
    f(coat, o.coat, { z: 0.02, strings: t ? 3 : 0 });
    f(
      [
        [0.1, 0.54],
        [0.44, 0.53],
        [0.36, 1.1],
        [0.3, 1.55],
        [0.14, 1.66],
      ],
      [0, 0, 0, 0.7],
      { only: 3, z: 0.025 },
    );
    e(coat, 0.05, { z: 0.035 });
    l(
      [
        [0, 0.56],
        [0.01, 1.3],
        [0, 1.62],
      ],
      0.03,
      { z: 0.04 },
    );
    f(ring(0.02, 1.9, 0.2, 0.23, 16), o.skin || [0.35, 0.22, 0, 0], { z: 0.05 });
    l(ring(0.02, 1.9, 0.2, 0.23, 16, -0.4, 5.4), 0.04, { z: 0.06 });
    if (o.beard)
      f(
        [
          [-0.16, 1.86],
          [0.22, 1.86],
          [0.14, 1.62],
          [0.02, 1.52],
          [-0.1, 1.62],
        ],
        N,
        { z: 0.06, black: 0.0 },
      );
    l(
      [
        [0.1, 1.93],
        [0.12, 1.9],
      ],
      0.05,
      { z: 0.07 },
    );
    l(
      [
        [0.2, 1.9],
        [0.27, 1.84],
        [0.2, 1.82],
      ],
      0.03,
      { z: 0.07 },
    );
    if (o.hat === 'cap') {
      const q = [
        [-0.24, 1.98],
        [0.38, 1.98],
        [0.32, 2.05],
        [0.2, 2.12],
        [0.12, 2.22],
        [-0.14, 2.22],
        [-0.23, 2.1],
      ];
      f(q, o.hc || I.blue, { z: 0.08 });
      e(q, 0.04, { z: 0.09 });
    } else if (o.hat === 'brim') {
      const q = [
        [-0.42, 2.0],
        [0.46, 2.02],
        [0.44, 2.08],
        [0.2, 2.1],
        [0.16, 2.36],
        [-0.14, 2.38],
        [-0.2, 2.1],
        [-0.42, 2.07],
      ];
      f(q, o.hc || I.coral, { z: 0.08 });
      e(q, 0.045, { z: 0.09 });
    } else {
      const q = [...ring(0.0, 1.98, 0.27, 0.24, 12, -0.1, Math.PI + 0.5), [-0.26, 1.72], [-0.12, 1.86]];
      f(q, N, { black: 1, z: 0.045 });
    }
    if (o.paper) {
      const q = [
        [0.0, 0.98],
        [0.86, 1.02],
        [0.88, 1.62],
        [0.02, 1.58],
      ];
      f(q, I.paper, { z: 0.1 });
      e(q, 0.045, { z: 0.12 });
      l(
        [
          [0.44, 1.0],
          [0.45, 1.6],
        ],
        0.03,
        { z: 0.12 },
      );
      for (let i = 0; i < 6; i++)
        for (const a of [0.07, 0.5])
          l(
            [
              [a, 1.08 + i * 0.08],
              [a + 0.3, 1.085 + i * 0.08],
            ],
            0.018,
            { z: 0.12 },
          );
      l(
        [
          [-0.3, 1.5],
          [-0.1, 1.2],
          [0.1, 1.22],
        ],
        0.05,
        { z: 0.13 },
      );
    } else if (o.basket) {
      l(
        [
          [0.28, 1.5],
          [0.46, 1.2],
          [0.42, 0.98],
        ],
        0.05,
        { z: 0.07 },
      );
      const q = [
        [0.2, 0.62],
        [0.72, 0.62],
        [0.8, 0.94],
        [0.12, 0.94],
      ];
      f(q, I.amber, { z: 0.1 });
      e(q, 0.045, { z: 0.12 });
      for (let i = 1; i < 5; i++)
        l(
          [
            [0.16 + i * 0.12, 0.64],
            [0.12 + i * 0.14, 0.92],
          ],
          0.02,
          { z: 0.12 },
        );
      f(ring(0.34, 1.0, 0.12, 0.11, 9), I.red, { z: 0.09 });
      f(ring(0.54, 1.02, 0.13, 0.12, 9), I.leaf, { z: 0.09 });
      l(ring(0.46, 0.9, 0.26, 0.5, 12, 0.2, 2.94), 0.035, { z: 0.09 });
    } else {
      l(
        [
          [-0.3, 1.5],
          [-0.5, 1.18],
          [-0.44, 0.86],
        ],
        0.055,
        { z: 0.07 },
      );
      l(
        [
          [0.3, 1.5],
          [0.52, 1.26],
          [0.66, 1.5],
        ],
        0.055,
        { z: 0.07 },
      );
    }
    p.o = 0;
    return t;
  };
  const fy = -0.6;
  if (tall) {
    person(m - 3.6, fy, 4.4, 1.05, {
      coat: I.blue,
      hat: 'cap',
      paper: 1,
      still: 1,
      legs: I.violet,
      beard: 1,
    });
    person(m + 0.2, fy, 3.6, 1, { coat: I.red, hat: 'brim', hc: I.sun, basket: 1, legs: I.paper });
    person(m + 3.4, fy, 4, 0.95, { coat: I.leaf, hat: 0 });
  } else {
    person(m - 9.6, fy, 5, 1.15, { coat: I.blue, hat: 'cap', paper: 1, still: 1, legs: I.violet, beard: 1 });
    person(m - 4.8, fy, 3.6, 1.05, { coat: I.red, hat: 'brim', hc: I.sun, basket: 1, legs: I.paper });
    person(m + 1, fy, 4.2, 1.08, { coat: I.leaf, hat: 0, legs: I.blue });
    person(m + 6.4, fy, 3.8, 1, { coat: I.sun, hat: 'cap', hc: I.pink, basket: 1 });
    person(m + 10.6, fy, 5, 1.12, { coat: I.pink, hat: 'brim', hc: I.blue });
  }

  // --- between: more roofs, up to the railway
  for (const [a, w, y, o] of [
    [79, 8, 8.6, {}],
    [88, 9, 6.2, { wall: I.amber }],
    [98.4, 9, 4.6, { wall: I.ice }],
  ])
    roof(a, w, y, o);
  if (tall) {
    roof(m + 8, 8, 10, {});
    roof(m - 16, 8, 8, {});
  }
  tank(83, 8.6, -4.6, 1);
  chimney(90, 6.2, -3.4, 2);
  aerial(95, 6.2, -3.4, 3);
  chimney(100.4, 4.6, -4, 1.8);
  pot(103.5, 5, -0.8);
  pot(104.4, 5, -0.9, 0.8);
}

/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Things that stand between us and the street, solid black, and pigeons.
import { box } from './pen.js';
import { N, I } from './inks.js';

export function nearest({ things, tall, p, r, birds, sets, pick, wire, m }) {
  // --- things that stand between us and the street, solid black
  const post = (x, z, h) => {
    p.front(z);
    const q = [
      [x - 0.16, -8],
      [x + 0.16, -8],
      [x + 0.09, h],
      [x - 0.09, h],
    ];
    p.fill(q, N, { black: 1 });
    p.fill(
      [
        [x - 0.5, h + 0.3],
        [x + 0.5, h + 0.3],
        [x + 0.36, h + 1.1],
        [x - 0.36, h + 1.1],
      ],
      I.sun,
      { z: 0.01 },
    );
    p.edges(
      [
        [x - 0.5, h + 0.3],
        [x + 0.5, h + 0.3],
        [x + 0.36, h + 1.1],
        [x - 0.36, h + 1.1],
      ],
      0.08,
      { z: 0.03 },
    );
    p.fill(
      [
        [x - 0.56, h + 1.1],
        [x + 0.56, h + 1.1],
        [x, h + 1.6],
      ],
      N,
      { black: 1, z: 0.02 },
    );
    p.fill(box(x - 0.3, h, x + 0.3, h + 0.3), N, { black: 1 });
  };
  for (const [a, z, h] of [
    [27, 9, 6.6],
    [44, 10, 6],
    [82, 9, 9],
    [96, 11, 8.4],
    [155, 10, 8.6],
    [172, 9, 9.6],
    [225, 10, 9.6],
    [240, 9, 9],
  ])
    post(a, z, h);
  for (const [a, b, y, z] of [
    [24, 48, 9.5, 8],
    [78, 104, 12, 9],
    [150, 176, 12, 8],
    [216, 246, 12, 9],
  ]) {
    wire([a, y, z], [b, y + 0.6, z], 1.5, 0.06);
    wire([a, y - 0.7, z], [b, y - 0.1, z], 1.4, 0.05);
  }

  // --- pigeons
  const bird = (x, y, z, s = 1) => {
    const t = things.add(x, y, z, { kind: 'bird', x, y, z, soft: 0.62, cap: 7, home: [x, y, z] });
    birds.push(t);
    p.o = t.id;
    const d = r() < 0.5 ? -1 : 1,
      q = [
        [-0.42, 0.16],
        [-0.1, 0.1],
        [0.16, 0.16],
        [0.27, 0.36],
        [0.24, 0.52],
        [0.12, 0.56],
        [0.03, 0.46],
        [-0.12, 0.34],
        [-0.44, 0.24],
      ].map(([a, b]) => [x + a * d * s, y + b * s]);
    p.front(z).fill(q, pick([I.blue, [0, 0.2, 0.5, 0.3], I.violet, I.sky]), { loose: 0.4, strings: 3 });
    p.line(q, 0.045, { smooth: true, shut: true });
    p.line(
      [
        [x + 0.24 * d * s, y + 0.48 * s],
        [x + 0.36 * d * s, y + 0.44 * s],
      ],
      0.05,
    );
    p.line(
      [
        [x - 0.25 * d * s, y + 0.27 * s],
        [x + 0.05 * d * s, y + 0.22 * s],
      ],
      0.03,
    );
    p.line(
      [
        [x + 0.02 * d, y + 0.12 * s],
        [x + 0.02 * d, y],
      ],
      0.03,
    );
    p.line(
      [
        [x + 0.1 * d, y + 0.12 * s],
        [x + 0.1 * d, y],
      ],
      0.03,
    );
    p.o = 0;
  };
  const L0 = sets.letters;
  for (const i of tall ? [0, 3, 5] : [0, 2, 3, 5, 9])
    if (L0[i])
      bird(L0[i].x0 + L0[i].w * (0.35 + 0.3 * r()), L0[i].y0 + L0[i].h * 1.0, -0.2, tall ? 0.8 : 1.1);
  for (const [a, y] of [
    [21, 3.65],
    [23, 3.65],
    [30.6, 5.65],
    [32, 5.65],
    [42.6, 4.25],
    [80.4, 9.05],
    [92, 6.65],
    [102, 5.05],
    [152, 6.85],
    [166.4, 8.65],
    [220, 8.45],
    [233, 6.45],
    [235, 6.45],
  ])
    bird(a, y, -0.1);
  for (const a of tall ? [-2.6, 1.6] : [-6.4, -5.2, 4.6])
    bird(m + a, tall ? 18.65 : 11.35 + (a > 0 ? 1.4 : 0), 0.1);
}

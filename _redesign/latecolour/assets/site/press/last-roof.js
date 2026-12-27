/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last roof. Night, everything calm.
import { ring, box } from './pen.js';
import { X } from './town.js';
import { N, I } from './inks.js';

export function lastRoof({ tall, p, boards, sets, pane, chimney, aerial, pot, roof }) {
  // --- stop 4: the last roof. Night, everything calm, everything in register
  for (const [a, w, y, o] of [
    [218, 9, 8, { wall: I.coral }],
    [228, 9, 6, { wall: I.ice }],
    [238, 8.4, 7.6, { wall: I.cream }],
  ])
    roof(a, w, y, { ...o, lit: 0.4 });
  chimney(222, 8, -4, 2);
  aerial(231, 6, -3.4, 3);
  chimney(241, 7.6, -4, 2.2);
  const e = X[4],
    E = tall ? [-8, 16, 9.6] : [-14, 28, 7.6];
  roof(e + E[0], E[1], E[2], {
    wall: I.rose,
    skip: () => true,
    flat: I.lilac,
    cuts: [
      [e + (tall ? -5.2 : -12), 0.4, e + (tall ? 5.2 : 12), 8.8],
      [e - 14, 1, e - 11, 4],
      [e + 11, 2.4, e + 14, 5],
    ],
  });
  sets.end = E[2];
  roof(e - (tall ? 17 : 23.6), 9, 5.4, { lit: 0.5 });
  roof(e + (tall ? 8.4 : 14.6), 10, 6, { lit: 0.5, wall: I.ice });
  chimney(e + (tall ? 4.6 : 9.4), E[2], -3.6, 2.2, 1.3);
  chimney(e - (tall ? 6 : 11.4), E[2], -4.4, 1.8);
  pot(e + (tall ? 3.4 : 7.6), E[2] + 0.42, -0.7, 1.1);
  pot(e - (tall ? 3.8 : 9), E[2] + 0.42, -0.7, 1.2);
  aerial(e + (tall ? 5.6 : 12.6), E[2], -3, 3.4);
  const wins = tall
    ? [
        [-4.5, 5.1, 4.2, 3.1],
        [0.3, 5.1, 4.2, 3.1],
        [-4.52, 1.2, 2.31, 3.1],
        [-1.63, 1.2, 3.25, 3.1],
        [2.21, 1.2, 2.31, 3.1],
      ]
    : Array.from({ length: 5 }, (_, i) => [-11.32 + i * 4.67, 2.7, 3.96, 3.4]);
  wins.forEach(([a, y, w, h], i) => {
    p.front(0);
    const x0 = e + a,
      q = box(x0, y, x0 + w, y + h);
    p.lit = 1;
    p.fill(q, I.sun, { z: 0.14 });
    p.lit = 0;
    p.edges(q, 0.09, { z: 0.16 });
    p.edges(box(x0 - 0.22, y - 0.22, x0 + w + 0.22, y + h + 0.22), 0.05, { z: 0.04 });
    p.fill(box(x0 - 0.4, y - 0.42, x0 + w + 0.4, y - 0.18), I.paper, { z: 0.2 });
    p.edges(box(x0 - 0.4, y - 0.42, x0 + w + 0.4, y - 0.18), 0.06, { z: 0.22 });
    for (const s of [0, 1]) {
      const c = s ? x0 + w : x0,
        d = s ? -0.86 : 0.86,
        g = [
          [c, y + h],
          [c + d * w * 0.24, y + h],
          [c + d * w * 0.16, y + h * 0.55],
          [c + d * w * 0.05, y + h * 0.2],
          [c, y + h * 0.1],
        ];
      p.lit = 1;
      p.fill(g, I.pink, { z: 0.15 });
      p.lit = 0;
      p.line([g[1], g[2], g[3], g[4]], 0.05, { smooth: true, z: 0.17 });
      p.line(
        [
          [c + d * w * 0.12, y + h],
          [c + d * w * 0.08, y + h * 0.5],
        ],
        0.03,
        { z: 0.17 },
      );
    }
    boards['link' + i] = {
      stop: 4,
      em: tall && i >= 2 ? 3.62 : 4.55,
      c: [
        [x0 + w * 0.17, y + h - 0.5, 0.06],
        [x0 + w * 0.83, y + h - 0.5, 0.06],
        [x0 + w * 0.83, y + 0.2, 0.06],
        [x0 + w * 0.17, y + 0.2, 0.06],
      ],
    };
  });
  for (const [a, y] of tall
    ? []
    : [
        [-13, 1.8],
        [12.4, 3],
      ]) {
    p.front(0);
    pane(e + a - 0.5, y, 1.1, 1.7, 'sash');
  }
  {
    const R = tall ? 5.1 : 5.5,
      mx = e + (tall ? 0.1 : -5.4),
      my = tall ? 14.1 : 12.7;
    sets.moon = [mx, my, R];
    p.front(-11).fill(ring(mx, my, R, R, 60), N, { z: 0, still: 1 });
    p.lit = 0;
    p.line(ring(mx, my, R, R, 60), 0.07);
    for (const [a, b, c] of [
      [1.0, 2.35, 0.2],
      [2.25, -0.3, 0.3],
      [-2.1, -0.75, 0.36],
      [-1.3, 2.3, 0.2],
      [1.2, -1.2, 0.2],
      [-2.45, 0.5, 0.16],
    ])
      p.line(ring(mx + (a * R) / 2.9, my + (b * R) / 2.9, c, c * 0.9, 12, 0.4, 4.2), 0.045);
    boards.moon = {
      stop: 4,
      em: 6.4,
      c: [
        [mx - R * 0.8, my + R * 0.62, -10.9],
        [mx + R * 0.8, my + R * 0.62, -10.9],
        [mx + R * 0.8, my + R * 0.02, -10.9],
        [mx - R * 0.8, my + R * 0.02, -10.9],
      ],
    };
  }
  for (const [a, w, y, o] of [
    [286, 10, 7, {}],
    [298, 10, 5, {}],
  ])
    roof(a, w, y, { ...o, lit: 0.4 });
}

/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Who is where. The family of five is on every card, the others only once.
import { INK } from '../paint.js';
import { anyone } from './folk.js';
import { height, PADS } from './land.js';

// a family of five. They are on every card
export const FAMILY = [
  { kind: 'man', skin: 0, hair: 1, top: INK.butter, low: INK.navy, hat: 'straw' },
  { kind: 'woman', skin: 0, hair: 3, style: 1, top: INK.coral, low: INK.cream, shoe: INK.coral },
  { kind: 'boy', skin: 0, hair: 3, top: INK.mint, low: INK.teal, hat: 'cap' },
  { kind: 'girl', skin: 0, hair: 3, style: 0, top: INK.butter, low: INK.coral, shoe: INK.cream },
  { kind: 'girl', skin: 0, hair: 2, style: 3, top: INK.teal, low: INK.cream, shoe: INK.coral },
];
const POINT = [
    [-0.06, -0.27, -0.05],
    [-0.03, -0.5, 0.06],
  ],
  AHEAD = [
    [0.09, -0.12, 0.2],
    [0.05, 0.02, 0.47],
  ],
  HIP = [
    [0.24, -0.2, -0.06],
    [0.04, -0.34, 0.06],
  ],
  UP = [
    [0.2, 0.1, 0.02],
    [0.26, 0.4, 0.06],
  ],
  SHADE = [
    [0.27, -0.02, 0.1],
    [-0.02, 0.22, 0.16],
  ];

// the people of each place. The family of five is on every card
export function crowd(t) {
  const { stand } = t,
    [lx, lz] = PADS.lookout,
    [bx, bz] = PADS.bandstand,
    [dx, dz] = PADS.drivein,
    [mx, mz] = PADS.motel,
    [cx, cz] = PADS.church,
    F = FAMILY;
  // at the lookout they are seen from behind, all of them looking at the lake
  stand({ ...F[0], arms: [HIP.map(([a, b, c]) => [-a, b, c]), AHEAD] }, lx - 2.7, lz - 7.4, Math.PI - 0.35);
  stand({ ...F[1], arms: [POINT, SHADE] }, lx - 1.75, lz - 7.2, Math.PI - 0.5);
  stand({ ...F[2], arms: [UP.map(([a, b, c]) => [-a, b, c]), UP] }, lx - 0.85, lz - 7.6, Math.PI - 0.45);
  stand({ ...F[3], arms: [POINT, AHEAD] }, lx - 3.75, lz - 7.5, Math.PI - 0.2);
  stand({ ...F[4] }, lx - 2.25, lz - 6.6, Math.PI - 0.4);
  // everywhere else: x, z, which way they face, how far apart, and how high above the ground
  const five = (x, z, turn, gap = 0.72, up = 0) =>
    [
      [0, 0, 0.5],
      [1.05, 0.12, -0.55],
      [1.95, 0.42, -0.2],
      [-0.85, 0.36, 0.35],
      [2.75, 0.15, -0.7],
    ].forEach(([a, b, c], i) => {
      const px = x + (Math.cos(turn) * a + Math.sin(turn) * b) * gap,
        pz = z + (-Math.sin(turn) * a + Math.cos(turn) * b) * gap;
      stand(F[i], px, pz, turn + c, typeof up === 'function' ? up(px, pz) : up);
    });
  five(-221, 1.2, 0.9, 0.62, 0.2);
  five(134, 27, 0.5);
  five(cx - 1.5, cz + 14, 0);
  five(-203.5, 57.5, 0.3);
  five(dx + 2.4, dz + 9.4, 0.2, 0.8);
  five(mx - 0.4, mz + 2.4, 0.25, 1.05);
  five(-106, 4.2, 0.15, 0.62, (x, z) => 1.65 - height(x, z));
  five(40, -26.4, -0.4, 0.62, (x, z) => 0.95 - height(x, z));
  const street = [
    [-168, 1.2, 0.4],
    [-176, 0.9, 1.4],
    [-177.4, 0.8, 1.6],
    [-188, 1, -1],
    [-199, 0.8, 0.3],
    [-206, 1.1, 1.2],
    [-171, 15.4, 2.8],
    [-181, 15.8, 2],
    [-193, 15.6, 3.6],
    [-203, 15.4, 1.8],
    [-215, 1, 1.5],
    [-216.2, 1.2, 1.5],
  ];
  street.forEach(([x, z, a], i) => stand(anyone(i + 3), x, z, a, 0.2));
  // round the bandstand: most of them at the sides, where a face can be seen
  const round = (a, d, who, k = 0) => stand(who, bx + Math.sin(a) * d, bz + Math.cos(a) * d, a + Math.PI + k);
  [
    [-0.72, 9.4],
    [-0.5, 8.6],
    [0.74, 7.9],
    [0.86, 7.5],
    [1, 7.9],
    [1.12, 8.4],
    [1.32, 8],
    [1.52, 9],
  ].forEach(([a, d], i) => round(a, d, anyone(i + 40), (i % 2 ? -1 : 1) * 0.2));
  [
    [-0.03, 8, 1],
    [-0.13, 7.6, 0],
    [-0.2, 8.3, 2],
    [0.08, 8.9, 4],
    [-0.32, 7.9, 3],
  ].forEach(([a, d, i]) => round(a, d, F[i]));
  [
    [132, 14],
    [128, 26],
    [138, 32],
    [131, 20],
  ].forEach(([x, z], i) => stand(anyone(i + 80), x, z, -1 + i));
}

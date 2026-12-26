/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The dog, as the wall draws him, about 18 cards long and facing right. His ears are two cards of the wall.
import { painter } from './painter.js';

const HIPS = [-0.62, -0.42, 0.18, 0.4];
/* the feet of each stride, from the hips: back pair, front pair */
const STRIDES = [
  [
    [-0.42, 0.34],
    [-0.26, 0.42],
    [0.3, 0.42],
    [0.46, 0.32],
  ],
  [
    [-0.1, 0.5],
    [0.06, 0.46],
    [-0.02, 0.4],
    [0.18, 0.5],
  ],
  [
    [0.36, 0.38],
    [0.24, 0.46],
    [-0.34, 0.42],
    [-0.2, 0.34],
  ],
  [
    [0.12, 0.5],
    [-0.06, 0.42],
    [0.1, 0.5],
    [-0.12, 0.44],
  ],
];
const STEPS = [
  [
    [-0.2, 0.52],
    [0.12, 0.52],
    [-0.12, 0.52],
    [0.16, 0.52],
  ],
  [
    [-0.06, 0.48],
    [0, 0.52],
    [0.06, 0.48],
    [0, 0.52],
  ],
  [
    [0.12, 0.52],
    [-0.2, 0.52],
    [0.16, 0.52],
    [-0.12, 0.52],
  ],
  [
    [0, 0.52],
    [-0.06, 0.48],
    [0, 0.52],
    [0.06, 0.48],
  ],
];

function head(k, X, Y, { ear = 0, eyes = 'open', mouth = 0, tilt = 0 }) {
  k.at(X, Y, tilt, 1, () => {
    if (mouth)
      k.at(0.42, 0.22, 0.35 * mouth, 1, () =>
        k.block(-0.1, -0.02, 0.42, 0.16, 0.06, 'cream').box(-0.02, -0.04, 0.28, 0.08, 'coral'),
      );
    k.block(0.24, 0.0, 0.48, 0.27, 0.09, 'ivory').disc(0.68, 0.03, 0.1, 'ink');
    k.block(-0.42, -0.42, 0.9, 0.72, 0.16, 'ivory');
    k.block(-0.12, -0.3, 0.56, 0.4, 0.07, 'night');
    if (eyes === 'open') k.box(0, -0.22, 0.12, 0.24, 'mint').box(0.22, -0.22, 0.12, 0.24, 'mint');
    if (eyes === 'shut') k.box(-0.02, -0.12, 0.16, 0.06, 'mint').box(0.2, -0.12, 0.16, 0.06, 'mint');
    if (eyes === 'glad') k.trace('M-.03-.06L.06-.2 .15-.06M.19-.06L.28-.2 .37-.06', 'mint', 0.07);
    k.at(-0.26, -0.4, ear, 1, () =>
      k.block(-0.14, -0.02, 0.28, 0.5, 0.06, 'moss').box(-0.14, 0.2, 0.28, 0.025, 'bottle'),
    );
  });
}
const leg = (k, x, y, [dx, dy], far) => {
  k.run(
    [
      [x, y],
      [x + dx * 0.4 + (far ? 0.05 : -0.05), y + dy * 0.55],
      [x + dx, y + dy],
    ],
    far ? 'sand' : 'ivory',
    0.17,
  );
  k.block(x + dx - 0.09, y + dy - 0.04, 0.26, 0.15, 0.06, 'moss');
};
const tail = (k, x, y, a) => {
  const [tx, ty] = [x - Math.cos(a) * 0.42, y - Math.sin(a) * 0.42];
  k.run(
    [
      [x, y],
      [tx, ty],
    ],
    'moss',
    0.09,
  ).disc(tx, ty, 0.1, 'butter');
};

/* on his feet. feet: from STRIDES or STEPS. low: his nose is down, against something */
export function going(x, { feet, y = 0, ear = 0, wag = 0.9, low = 0, eyes = 'open' }) {
  const k = painter(x);
  k.at(0, y, 0, 1, () => {
    for (const i of [1, 3]) leg(k, HIPS[i] + 0.06, 0.28, feet[i], true);
    tail(k, -0.82, -0.12, wag);
    k.block(-0.9, -0.26, 1.42, 0.62, 0.2, 'ivory').box(-0.56, -0.26, 0.5, 0.62, 'moss');
    for (const i of [0, 2]) leg(k, HIPS[i], 0.28, feet[i], false);
    k.at(0.42, -0.02, 0.5, 1, () => k.block(-0.07, -0.34, 0.15, 0.6, 0.05, 'butter'));
    head(k, 0.72, -0.44 + low * 0.52, { ear, eyes, tilt: low * 0.12 });
  });
}
/* sitting, front paws together */
export function sitting(x, { wag = 0.4, ear = 0.1, eyes = 'open', mouth = 0, tilt = 0 } = {}) {
  const k = painter(x);
  tail(k, -0.56, 0.62, wag);
  k.egg(-0.24, 0.56, 0.42, 0.4, 'ivory', -0.2);
  k.at(0.02, 0.2, 0.42, 1, () =>
    k.block(-0.32, -0.4, 0.66, 1.08, 0.24, 'ivory').box(-0.32, 0.06, 0.4, 0.4, 'moss'),
  );
  k.run(
    [
      [0.26, 0.2],
      [0.3, 0.86],
    ],
    'ivory',
    0.2,
  ).block(0.2, 0.84, 0.32, 0.15, 0.06, 'moss');
  k.block(-0.38, 0.84, 0.44, 0.15, 0.06, 'moss');
  k.at(0.28, -0.06, 0.12, 1, () => k.block(-0.28, -0.07, 0.58, 0.15, 0.05, 'butter'));
  head(k, 0.42, -0.44, { ear, eyes, mouth, tilt });
}

export const MOVES = {
  run: STRIDES.map((feet, i) => ({
    feet,
    y: [-0.06, 0.02, -0.08, 0.02][i],
    ear: [-0.9, 0.2, 0.5, -0.4][i],
    wag: [0.5, 0.8, 0.3, 0.7][i],
    eyes: 'glad',
  })),
  push: STEPS.map((feet, i) => ({
    feet,
    low: 1,
    ear: [0.3, 0.1, 0.3, 0.1][i],
    wag: [1.2, 0.9, 1.2, 0.9][i],
  })),
};
export const SITS = {
  sit: {},
  blink: { eyes: 'shut' },
  wag: { wag: 1, ear: 0.2 },
  bark: { mouth: 1, tilt: -0.22, ear: -0.7, wag: 0.9 },
  barked: { mouth: 0.4, tilt: -0.08, ear: 0.4, wag: 0.3 },
  glad: { eyes: 'glad', wag: 1, ear: -0.3 },
};

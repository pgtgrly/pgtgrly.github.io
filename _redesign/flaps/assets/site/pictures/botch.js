/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The robot, as the wall draws him: his head is a flap unit of its own, with a card for a face. He is about 14 cards wide.
import { painter } from './painter.js';

const FACES = {
  open: (k) => k.block(-0.29, -0.7, 0.15, 0.42, 0.05, 'ink').block(0.14, -0.7, 0.15, 0.42, 0.05, 'ink'),
  shut: (k) => k.box(-0.33, -0.5, 0.22, 0.07, 'ink').box(0.11, -0.5, 0.22, 0.07, 'ink'),
  aside: (k) => k.block(-0.1, -0.7, 0.15, 0.42, 0.05, 'ink').block(0.27, -0.7, 0.15, 0.42, 0.05, 'ink'),
  wide: (k) => k.block(-0.36, -0.74, 0.26, 0.5, 0.1, 'ink').block(0.1, -0.74, 0.26, 0.5, 0.1, 'ink'),
  glad: (k) => k.trace('M-.36-.4L-.22-.62-.08-.4M.08-.4L.22-.62 .36-.4', 'ink', 0.1),
  heart: (k) =>
    k.path(
      'M0-.2C-.5-.48-.34-.86-.12-.78 -.04-.75 0-.66 0-.62 0-.66 .04-.75 .12-.78 .34-.86 .5-.48 0-.2Z',
      'coral',
    ),
};
const faceOf = (k, face) =>
  FACES[face] ? FACES[face](k) : k.letter(String(face), 0, -0.48, 0.86, /\d/.test(face) ? 'ink' : 'coral');

const arm = (k, points) => {
  k.run(points, 'navy', 0.15);
  const [x, y] = points.at(-1);
  k.disc(x, y, 0.13, 'ivory');
};
const mug = (k, x, y, tilt = 0) =>
  k.at(x, y, tilt, 1, () => {
    k.ring(-0.17, 0.02, 0.1, 'white', 0.06);
    k.block(-0.16, -0.17, 0.34, 0.34, 0.04, 'white').box(-0.16, -0.04, 0.34, 0.11, 'coral');
  });

const LEFT = [
  [-0.4, 0.26],
  [-0.66, 0.46],
  [-0.78, 0.24],
];
const RIGHT = [
  [0.4, 0.26],
  [0.6, 0.5],
  [0.62, 0.7],
];
/* face: one of FACES or a letter. left, right: his arms. sip: the mug is at his face. bob: how far down he is */
export function botch(
  x,
  { face = 'open', left = LEFT, right = RIGHT, cup = true, sip = false, bob = 0 } = {},
) {
  const k = painter(x);
  for (const s of [-1, 1]) {
    k.box(s * 0.2 - 0.075, 0.7, 0.15, 0.4, 'navy');
    k.block(s * 0.23 - 0.19, 1.02, 0.38, 0.22, 0.09, 'butter');
  }
  k.at(0, bob, 0, 1, () => {
    if (!sip) arm(k, left);
    arm(k, right);
    k.block(-0.43, 0.06, 0.86, 0.72, 0.14, 'cobalt');
    k.disc(0, 0.42, 0.24, 'ivory')
      .run(
        [
          [0, 0.42],
          [0, 0.27],
        ],
        'ink',
        0.06,
      )
      .run(
        [
          [0, 0.42],
          [0.1, 0.48],
        ],
        'coral',
        0.06,
      );
    k.run(
      [
        [0, -0.98],
        [0.1, -1.12],
      ],
      'navy',
      0.06,
    ).disc(0.1, -1.12, 0.1, 'butter');
    k.disc(-0.76, -0.48, 0.14, 'butter').disc(0.76, -0.48, 0.14, 'butter');
    k.block(-0.72, -1.02, 1.44, 1.08, 0.18, 'cobalt');
    k.block(-0.54, -0.86, 1.08, 0.76, 0.08, 'ivory');
    faceOf(k, face);
    k.box(-0.54, -0.49, 1.08, 0.025, 'navy');
    if (sip) {
      arm(k, [LEFT[0], [-0.8, 0.3], [-0.62, 0.04]]);
      mug(k, -0.42, -0.08, 0.5);
    } else if (cup) mug(k, left.at(-1)[0], left.at(-1)[1] - 0.12);
  });
}

const up = (s, a, b) => [
  [s * 0.4, 0.26],
  [s * 0.74, 0.2],
  [s * a, b],
];
export const POSES = {
  stand: {},
  blink: { face: 'shut' },
  sip: { face: 'shut', sip: true },
  look: { face: 'aside', right: up(1, 0.88, 0.02) },
  light: { face: 'glad', right: up(1, 0.88, -0.1) },
  3: { face: '3', right: up(1, 0.88, -0.1) },
  2: { face: '2', right: up(1, 0.86, 0.1), bob: 0.03 },
  1: { face: '1', left: up(-1, 0.88, -0.1), right: up(1, 0.88, -0.1), cup: false },
  brace: { face: 'wide', left: up(-1, 0.6, 0.02), right: up(1, 0.6, 0.02), cup: false, bob: 0.08 },
  heart: { face: 'heart', bob: 0.02 },
  glad: { face: 'glad' },
  wave: { face: 'glad', right: up(1, 0.86, -0.12) },
  waving: { face: 'glad', right: up(1, 0.7, -0.02) },
};

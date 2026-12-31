/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the eye goes: along the ridge beside him, past his tail and down through the water, up to the floes while the whale
// jumps, past the ice, up between the lights, down to where he sleeps, and along the last ridge. `h` is how much has to be
// seen from top to bottom where the eye looks. On a wide window words stand beside the picture, so the eye looks past what
// it is there for: `side` 1 puts that to the left, -1 to the right.
import { crest, ground } from './land.js';
import { ease, mix } from './paintbox.js';

export const WHALE = { x: 128, y: -13, z: 0, size: 1.6 },
  WALL = 182,
  DEN = 320,
  LAST = 404;

// The leap over the shore, past the glass and into the water. He and the eye go by the same numbers, so that his tail always
// comes as close as it should.
export const LEAP = [0.57, 0.745];
export const leapAt = (t) => ({
  x: mix(84, 107.4, t),
  y: mix(crest(84), -0.5, t) + 2.9 * t * (1 - t),
  z: 7.7 * t ** 1.6,
  turn: -0.42 * ease(t * 2),
  t,
});

export function way(W, H) {
  const tall = H > W * 1.05,
    pick = (a, b) => (tall ? a : b);
  const c = crest,
    g = ground(DEN, 0.2),
    eye = WHALE.x + 6.05 * WHALE.size;
  // from where he is in the leap: the eye, and what it looks at
  const beside = (u, at, look, h) => {
    const { x, y, z } = leapAt((u - LEAP[0]) / (LEAP[1] - LEAP[0])),
      from = (d) => [x + d[0], y + d[1], z + d[2]];
    return { u, at: from(at), look: from(look), h: pick(h, h * 0.85) };
  };
  const keys = [
    { u: 0, at: [0, c(0) + 1.4, 9], look: [0, c(0) + pick(1.35, 0.95), 0], h: pick(7.3, 5) },
    // beside him, low over the snow
    { u: 0.16, at: [15, c(17) + 1.05, 5.8], look: [16.9, c(17) + 0.95, 0], h: pick(5.8, 3.3) },
    { u: 0.3, at: [36, c(38) + 1.7, 6.6], look: [37.6, c(38) + 1.5, 0], h: pick(6.4, 3.9) },
    { u: 0.44, at: [61, c(62) + 0.8, 4.6], look: [62.2, c(62.4) + 1.0, 0], h: pick(5.2, 3) },
    { u: 0.56, at: [82, c(83) + 0.9, 5], look: [82, c(83) + 1.3, 0], h: pick(5.8, 3.9) },
    beside(0.585, [5.2, 0.7, 4.2], [0.5, 0.8, 0], 4.8),
    beside(0.62, [3, 0.4, 2.1], [0.3, 0.7, 0], 3.3),
    beside(0.648, [0.9, 0.5, 0.95], [0.35, 0.62, 0], 1.35),
    beside(0.675, [-0.7, 0.62, 0.85], [-0.65, 0.62, 0], 1.1),
    beside(0.697, [-1.6, 0.78, 0.8], [-1.2, 0.72, 0], 1.2),
    beside(0.72, [-3.6, 1.1, 2.4], [0, 0.3, 0], 4.4),
    beside(0.745, [-3.2, 1.2, 3.6], [0.2, 0.1, -0.4], 4.8),
    { u: 0.8, at: [109, -5.4, 9], look: [111, -5.2, 0], h: pick(9, 7) },
    { u: 0.89, at: [122, -11, 12], look: [124.5, -10.4, 0], h: pick(11, 9) },
    {
      u: 1,
      at: [eye - 0.8, pick(-15.6, -14.4), 14],
      look: [eye - 0.3, pick(-15.9, -14.3), 3],
      h: pick(9.6, 8.4),
      side: 1,
    },
    { u: 1.16, at: [140, -9, 15], look: [141, -5, 1], h: pick(13, 10) },
    { u: 1.3, at: [146, 1.4, 22], look: [147.5, 3.6, 0], h: pick(20, 14) },
    { u: 1.44, at: [148.5, 3.4, 25], look: [150.5, 9.4, 0], h: pick(26, 20) },
    { u: 1.58, at: [156, 3, 20], look: [157.5, 5.6, 1], h: pick(18, 14) },
    // close beside him on the floes, along the ice
    { u: 1.7, at: [166.5, 1.5, 9], look: [168, 1.9, 0], h: pick(7.4, 5) },
    { u: 1.82, at: [175.5, 1.9, 9.5], look: [177, 2.4, 0], h: pick(8, 5.4) },
    { u: 2, at: [WALL, 3.6, 9.6], look: [WALL, 3.6, 0], h: pick(8.2, 6), side: -1 },
    // past them along the ice, over the wall and in between the lights
    { u: 2.1, at: [WALL + pick(5.2, 2), 4.4, 10.5], look: [WALL + pick(5.6, 2.2), 5, 0], h: pick(9.4, 7.5) },
    { u: 2.2, at: [WALL + 8, 12, 12], look: [WALL + 9, 18, -7], h: pick(17, 13) },
    { u: 2.35, at: [WALL + 14, 22, 4], look: [WALL + 15, 27, -24], h: pick(32, 24) },
    { u: 2.5, at: [WALL + 40, 27, -4], look: [WALL + 41, 28, -38], h: pick(40, 30) },
    { u: 2.66, at: [WALL + 96, 26, -5], look: [WALL + 97, 23, -36], h: pick(36, 28) },
    // out over the ridge again: the lights above, and far below them one small lamp
    { u: 2.75, at: [DEN - 24, 21, 17], look: [DEN - 19, 15.5, -8], h: pick(27, 20) },
    { u: 2.82, at: [DEN - 5, 15, 13], look: [DEN - 3, 11, -1], h: pick(13, 9) },
    { u: 3, at: [DEN, g + 2.2, 6.4], look: [DEN, g + pick(-0.72, 0.06), 0.4], h: pick(4.7, 3.1), side: 1 },
    {
      u: 3.14,
      at: [DEN + 3.6, c(DEN + 5) + 1.5, 6.2],
      look: [DEN + 4.9, c(DEN + 5) + 1.1, 0],
      h: pick(4.6, 3.1),
    },
    { u: 3.32, at: [345, c(347) + 0.6, 5.6], look: [346.4, c(346.6) + 1.5, 0], h: pick(5.6, 3.5) },
    { u: 3.5, at: [361, c(363) + 1.2, 6.2], look: [362.2, c(362.4) + 1.75, 0], h: pick(6, 3.7) },
    { u: 3.7, at: [383, c(384) + 0.7, 6.4], look: [384, c(384) + pick(2, 1.5), 0], h: pick(6.4, 4) },
    // here it is dark for a moment. Then he comes
    {
      u: 3.86,
      at: [LAST - 3, c(LAST - 3) + 1.3, 9],
      look: [LAST - 3, c(LAST - 3) + pick(1.5, 1.4), 0],
      h: pick(7.4, 5.2),
    },
    { u: 4, at: [LAST, c(LAST) + 1.5, 9.5], look: [LAST, c(LAST) + pick(0.95, 1.15), 0], h: pick(7.5, 5.4) },
  ];
  return keys.map(({ u, at, look, h, side = 0 }) => {
    const wide = (h * W) / H,
      off = tall ? 0 : side * wide * 0.2;
    return { u, at: [at[0] + off, at[1], at[2]], look: [look[0] + off, look[1], look[2]], wide };
  });
}

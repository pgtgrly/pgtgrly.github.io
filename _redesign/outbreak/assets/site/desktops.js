/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The empty desktop of every stop: a dark colour, and shells of windows lying in it like something left by the tide.
import { shell } from './pen.js';

const PAPERS = [
  [0.105, 0.085, 0.2], // aubergine
  [0.155, 0.065, 0.135], // plum
  [0.07, 0.085, 0.215], // midnight
  [0.05, 0.135, 0.13], // bottle green
  [0.165, 0.07, 0.065], // brick at night
  [0.085, 0.075, 0.165],
];
// x, y as shares of the screen; size as a share of its longer side
const SHELLS = [
  [
    [0.86, 0.16, 0.33, 0.55, 1, 0],
    [0.08, 0.84, 0.35, 0.72, -1, 2],
    [0.6, 1.0, 0.25, 0.9, 1, 4],
    [0.2, 0.04, 0.21, 0.4, 1, 1],
  ],
  [
    [0.94, 0.9, 0.36, 0.86, -1, 1],
    [0.02, 0.1, 0.26, 0.02, 1, 3],
    [0.55, 0.02, 0.2, 0.75, 1, 0],
  ],
  [
    [0.03, 0.62, 0.34, 0.6, 1, 2],
    [0.98, 0.12, 0.3, 0.45, -1, 4],
  ],
  [
    [0.95, 0.7, 0.33, 0.3, 1, 5],
    [0.05, 0.05, 0.28, 0.16, -1, 1],
    [0.3, 1.0, 0.22, 0.42, 1, 3],
  ],
  [
    [0.02, 0.95, 0.34, 0.08, 1, 0],
    [0.9, 0.02, 0.3, 0.98, -1, 2],
  ],
  [
    [0.86, 0.9, 0.3, 0.7, 1, 0],
    [0.1, 0.1, 0.3, 0.55, -1, 3],
  ],
];

export const paperOf = (i) => PAPERS[i] ?? PAPERS[0];

// lays out desktop number i. A tidy one is only its colour
export function layOut(screen, i, tidy) {
  const long = Math.max(screen.w, screen.h);
  screen.lay(paperOf(i), (s) => {
    if (tidy) return;
    (SHELLS[i] ?? []).forEach(([x, y, size, hue, spin, start], k) =>
      shell(s, x * s.w, y * s.h, {
        to: size * long,
        ink: hue,
        spin,
        start,
        dim: 0.46 - (k % 3) * 0.03,
        line: k * 7,
      }),
    );
  });
}

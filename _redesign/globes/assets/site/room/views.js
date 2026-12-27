/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where you stand at each stop, and what the light is like there.
import { LAST, SHELF, TABLE } from './plan.js';

const upright = innerWidth < innerHeight * 0.9;
export const routes = [
  {
    to: 1.5,
    keys: [
      [0, [1, 4.4, 36], [0, 5, 0], 32, 0.12, 1, 24],
      [
        1,
        [TABLE.x + (upright ? 3.2 : 4.8), 2.6, 17.5],
        [TABLE.x + (upright ? 1 : 2), 1.1, 4],
        34,
        0.26,
        1,
        16,
      ],
      [1.5, [TABLE.x + 5, 2.95, 19], [TABLE.x, 1, 4], 37, 0.28, 1, 18],
    ],
  },
  // The two rooms meet in a narrow doorway. Cut to a view from inside the store.
  {
    from: 1.5,
    to: 2.5,
    keys: [
      [1.5, [-20.9, -5.9, 20.5], [-31, -5.5, 20.5], 49, 0.24, 1, 20],
      [2, [-21, -6.3, 20.5], [-31, -5.65, 20.5], 46, 0.2, 1, 20],
      [2.5, [-22, -6, 20.5], [-31, -5.8, 20.5], 49, 0.22, 1, 20],
    ],
  },
  {
    from: 2.5,
    keys: [
      [2.5, [6.2, 3, 12.6], [18, 1, 9.6], 40, 0.22, 1, 22],
      [3, [10.8, 1.5, 9.6], [18, 0.95, 9.6], 42, 0.24, 1, 18],
      [4, [SHELF.x, 1.6, 16.5], [SHELF.x, 0, 5], 34, 0.26, 1, 16],
      [5, [LAST.x - 0.6, 1.4, 16], [LAST.x, 0.35, 4.6], 32, 0.26, 1, 14],
    ],
  },
];

// The window is the kit's sun: a blue evening with snow in the air. The lamps are the room's own.
export const light = [
  [
    0,
    {
      sun: [78, 22],
      sunC: [0.42, 0.62, 1],
      sunI: 1.5,
      zen: [0.09, 0.075, 0.075],
      hor: [0.3, 0.2, 0.13],
      low: [0.13, 0.07, 0.035],
      disc: [0, 0, 0],
      glow: [0, 0, 0],
      cloud: [0, 1, 0, 0],
      env: 0.42,
      fog: [0.05, 0.06, 0.09, 0.0035],
      fogFall: 0,
      fogSun: 0,
      ao: [1.6, 1.25, 60],
      sat: 1.05,
      vignette: 1.35,
      bloom: 1.15,
      grain: 0.035,
    },
  ],
  [5, {}],
];

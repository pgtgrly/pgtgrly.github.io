/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where everything on the table is, in inches. x: left to right, z: from the far end to the player, y: up from the wood.
// The paint, the lamps, the solid pieces and the ball all read this, so they always agree.
import { arc } from './mesh.js';
import words, { list, spelling } from './words.js';

export const WIDE = 10.1; // half the width of the field
export const FAR = -21;
export const NEAR = 21;
export const BALL = 0.53;
export const ARCH = { x: 0, z: -10.9, r: 10.1 };
export const PITCH = 2.15; // from one lane to the next
export const SHOOTER = 8.62; // the wall of the lane the ball starts in

// the lanes of the name: one for each letter, the second word under the end of the first
const lane = (letter, i, z) => ({ letter, x: (i - 2.5) * PITCH, z });
const [first = '', last = ''] = (words.name ?? '').toUpperCase().split(' ');
export const lanes = [
  ...[...first].map((l, i) => lane(l, i, -14.55)),
  ...[...last].map((l, i) => lane(l, i + first.length - last.length, -10.05)),
];
export const LETTER = { w: 1.66, h: 2.5 };

// the plain place beside GARG where the page writes: x, z, wide, deep
export const CARD = [-6.95, -12.1, 4.15, 4.6];

// the wire hoops between the lanes: x, from z, to z
export const hoops = [
  ...Array.from({ length: 7 }, (_, i) => [(i - 3) * PITCH, -16.0, -13.05]),
  ...Array.from({ length: 5 }, (_, i) => [(i - 1) * PITCH, -11.5, -8.55]),
];

export const bumpers = [
  { x: -4.6, z: -3.7, tint: 'red' },
  { x: 4.7, z: -4.0, tint: 'orange' },
  { x: 0.25, z: -1.0, tint: 'teal' },
];

// islands: a printed sheet on posts, with a rubber round the posts and lamps under it
export const islands = [
  {
    pegs: [
      [-7.55, -14.3],
      [-7.35, -8.2],
      [-8.35, -6.6],
      [-8.5, -11.4],
    ],
    lamps: [
      [-7.95, -12.4],
      [-7.9, -9.6],
      [-7.95, -7.6],
    ],
  },
  {
    pegs: [
      [7.45, -14.3],
      [7.3, -8.2],
      [7.9, -6.6],
      [8.1, -11.4],
    ],
    lamps: [
      [7.75, -12.6],
      [7.7, -9.8],
      [7.7, -7.6],
    ],
  },
  // the two that kick, over the flippers
  {
    kick: true,
    pegs: [
      [-6.35, 8.9],
      [-6.35, 12.6],
      [-3.95, 14.5],
    ],
    lamps: [
      [-5.95, 10.4],
      [-5.75, 12.1],
      [-4.85, 13.1],
    ],
  },
  {
    kick: true,
    pegs: [
      [4.95, 8.9],
      [4.95, 12.6],
      [2.55, 14.5],
    ],
    lamps: [
      [4.55, 10.4],
      [4.35, 12.1],
      [3.45, 13.1],
    ],
  },
  // left and right of the middle
  {
    pegs: [
      [-9.3, -1.6],
      [-7.7, 0.2],
      [-9.3, 0.9],
    ],
    lamps: [[-8.8, -0.2]],
  },
];

// five targets that fall when they are hit, on the left
export const targets = Array.from({ length: 5 }, (_, i) => ({ x: -8.55, z: 2.2 + i * 1.24, w: 1.12 }));

export const flippers = [
  { x: -3.95, z: 17.0, side: 1, long: 3 },
  { x: 2.55, z: 17.0, side: -1, long: 3 },
];
export const MIDDLE = -0.7; // between the flippers: the lane on the right pushes everything a little to the left

// walls of steel sheet and wood, as lines
export const rails = {
  arch: arc(ARCH.x, ARCH.z, ARCH.r, Math.PI, Math.PI * 2, 64),
  shooter: [
    [SHOOTER, 20.5],
    [SHOOTER, -12.6],
  ],
  // the lanes beside the flippers
  left: [
    [-8.25, 11.0],
    [-8.25, 14.1],
    [-4.02, 16.37],
  ],
  right: [
    [6.85, 11.0],
    [6.85, 14.1],
    [2.62, 16.37],
  ],
};
// short pieces of steel that keep a ball out of the corners
export const guides = [
  [
    [-WIDE, -3.5],
    [-9.05, -1.85],
  ],
  // over the ramps, and beside them
  [
    [SHOOTER - 0.17, -2.6],
    [2.72, 0.05],
    [2.72, 0.3],
  ],
  [
    [SHOOTER - 0.17, 4.5],
    [7.72, 6.1],
  ],
  [
    [-7.6, -14.7],
    [-6.45, -16.0],
  ],
  [
    [7.5, -14.6],
    [SHOOTER, -12.6],
  ],
];
// the flap at the end of the starting lane: a ball gets out and never back
export const gate = [
  [8.05, -17.0],
  [6.45, -16.0],
];

// the bomb in the middle, on its painted disc
export const BOMB = { x: -0.7, y: 1.42, z: 3.75, r: 1.28, disc: 2.0 };

// three ramps side by side, a city at the top of each
export const RAMP = { wide: 1.5, near: 6.1, top: 2.5, back: 0.75, high: 1.25 };
export const ramps = [3.6, 5.2, 6.8].map((x) => ({ x }));
// the wires that bring a ball from the cities back to the right flipper
export const wires = [
  [6.8, 1.78, 1.62],
  [7.45, 1.75, 1.66],
  [7.92, 1.7, 2.1],
  [8.02, 1.6, 3.2],
  [8.02, 1.45, 6.0],
  [7.92, 1.35, 8.0],
  [7.3, 1.27, 9.4],
  [6.4, 1.2, 10.4],
  [5.95, 1.14, 11.2],
  [5.9, 1.08, 11.9],
];

// twenty-one lamps in rows: somewhere among them is the one that is looked for
export const grid = Array.from({ length: 21 }, (_, i) => [
  -0.7 + ((i % 7) - 3) * 1.08,
  6.86 + Math.floor(i / 7) * 0.96,
]);

// drums with letters, seen through a window in the wood: as many as the longest word needs
const n = Math.max(6, ...list.map((app) => spelling(app).after.length));
export const REELS = { x: -0.7, z: 10.85, wide: 5.4 / n, high: 1.15, n };
// the dark panel round the lamps in rows: x, z, wide, deep
export const SEARCH = [-4.6, 6.1, 7.8, 3.44];

// the hole that catches a ball and throws it back, and the plate that whirls when one goes by
export const SAUCER = { x: 7.25, z: -4.7, r: 0.62 };
export const SPINNER = { x: -9.3, z: -6.6, wide: 1.3 };

// steel plates in the wood: a magnet under each holds the ball for as long as somebody reads
export const MAGNETS = [
  [-2.55, -6.6],
  [2.25, 5.0],
  [-2.75, 5.65],
];

// where the penguin stands: on the small island at the left
export const PERCH = [-8.72, -0.12];

// a lantern on a post, one side for every app
export const LANTERN = { x: -4.55, z: 2.55, y: 1.35 };

// small lamps set into the wood: what they look like, where, and which way they point
const ROUND = 0.42;
export const inserts = [
  ...[-3.6, -2.15, -0.7, 0.75, 2.2].map((x, i) => ({
    what: 'row',
    shape: 'round',
    x,
    z: 12.95 + Math.abs(i - 2) * -0.55,
    r: ROUND,
    tint: i === 2 ? 'red' : 'clear',
  })),
  ...targets.map((t, i) => ({
    what: 'drop',
    of: i,
    shape: 'arrow',
    x: -6.75,
    z: t.z,
    r: 0.46,
    turn: -Math.PI / 2,
    tint: ['amber', 'red', 'green', 'amber', 'red'][i],
  })),
  ...ramps.map((r, i) => ({
    what: 'ramp',
    of: i,
    shape: 'arrow',
    x: r.x,
    z: 7.05,
    r: 0.46,
    turn: 0,
    tint: ['red', 'amber', 'green'][i],
  })),
  ...grid.map(([x, z], i) => ({ what: 'cell', of: i, shape: 'round', x, z, r: 0.34, tint: 'clear' })),
  { what: 'out', shape: 'round', x: -9.17, z: 12.4, r: 0.4, tint: 'red' },
  { what: 'out', shape: 'round', x: 7.68, z: 12.4, r: 0.4, tint: 'red' },
];

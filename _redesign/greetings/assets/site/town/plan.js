/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where everything is. x runs east and z south, in metres from the middle of the lake.
import { PADS } from './land.js';

export const ISLE = [46, -34];
// where the snack stand is, at the drive-in: x, z
export const STAND = [PADS.drivein[0] + 1.5, PADS.drivein[1] + 17];
// where the telescope stands: x, how high its step is, z, how big it is
export const SCOPE = [PADS.lookout[0] + 2.5, 0.9, PADS.lookout[1] - 4.4, 1.25];

// the streets: Main Street, the road round the lake, and two behind the houses
export const LANES = [
  [
    [-150, 8],
    [-190, 8],
    [-236, 9],
    [-262, 30],
    [-300, 60],
  ],
  [
    [-120, 100],
    [-143, 60],
    [-149, 30],
    [-150, 8],
    [-150, -20],
    [-142, -52],
    [-110, -92],
    [-60, -114],
    [0, -118],
    [60, -108],
    [110, -84],
    [142, -50],
    [176, -4],
    [184, 40],
    [150, 84],
    [100, 122],
    [52, 150],
    [30, 170],
  ],
  [
    [-236, 9],
    [-232, -30],
    [-222, -62],
    [-190, -70],
    [-168, -66],
    [-146, -46],
  ],
  [
    [-236, 9],
    [-232, 50],
    [-200, 72],
    [-160, 74],
    [-136, 72],
  ],
];
// the shops, from the water up, one on each side. Some never had a sign
export const SHOPS = [
  'SHOES',
  'BOOKS',
  '',
  'TOYS',
  'CAKES',
  '',
  'RADIO',
  'HATS',
  'TEA',
  '',
  'FISHING',
  'BANK',
  '',
  'FLOWERS',
];
// houses: x, z, which way they face
export const HOMES = [
  [-168, -28, 0.2],
  [-158, -40, 0.5],
  [-196, -30, 0],
  [-210, -36, -0.2],
  [-246, -18, 0.8],
  [-248, 0, 1.2],
  [-250, -40, 0.7],
  [-236, -62, 0.4],
  [-163, 38, 2.6],
  [-180, 40, 3.1],
  [-164, 52, 1.4],
  [-183, 56, 2.9],
  [-222, 36, 2.8],
  [-246, 40, 2],
  [-250, 66, 1.8],
  [-178, 88, 0.3],
  [-160, 90, 0],
  [-196, 92, 0.2],
  [-84, 104, -0.4],
  [-66, 112, -0.2],
  [-96, -108, 0.2],
  [-70, -126, 0.1],
  [70, -124, -0.2],
  [118, -98, -0.6],
  [160, 70, -1],
  [166, 90, -1.2],
];
// cars left by the road: x, z, which way, which car
export const PARKED = [
  [-150, 36, 1.5, 1],
  [-148, -30, 1.4, 4],
  [-60, -114, 0.2, 3],
  [80, -100, 0.4, 0],
  [160, -28, -0.9, 2],
  [-196, 60, 1.9, 0],
  [-206, 61, 1.8, 3],
  [-216, 60, 1.7, 5],
  [28, 160, 0.9, 1],
];
// what is out on the lake: x, z, which way, which boat
export const FLEET = [
  [-98, 22, 0.4, 0],
  [-86, -12, 2.7, 1],
  [-40, 6, 0.6, 0],
  [-12, -40, 0.2, 2],
  [14, 34, 2.9, 1],
  [76, 14, 0.4, 0],
  [40, 6, 0.8, 2],
  [-70, -52, 0.5, 2],
  [92, -18, 2.6, 1],
  [-108, 40, 1, 3],
  [-50, 50, 0.4, 3],
  [22, 62, 2.2, 3],
  [96, 30, 1.2, 3],
  [66, -8, 0.3, 3],
];

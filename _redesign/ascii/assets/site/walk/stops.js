/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The walk: where you stand at each stop, and the way from each to the next.
import * as T from '../kit/three.min.js';
import { smooth } from '../kit/shape.js';
import { V } from '../place/mould.js';

export const NAME = 0;
export const STREET = 1;
export const HARBOUR = 2;
export const HILLTOP = 3;
export const MORNING = 4;

// from, to: where you stand when you come and when you go. eye: how high. v: the angle of view, h: half the angle that has to
// fit across. A phone may look elsewhere (tall), at first and at last.
export const STOPS = [
  {
    from: [-2, 66],
    to: [-2, 64],
    eye: 6.2,
    look: [-1, 11.6, -8],
    v: 31,
    h: 21.6,
    tall: { look: [-0.4, 9.4, -8], h: 22.4 },
  },
  {
    from: [1, -36],
    to: [4.6, -43],
    eye: 3.4,
    look: [4.2, 7.6, -60],
    last: [8.4, 7.2, -60],
    v: 46,
    h: 17,
    tall: { look: [8, 6.3, -60], last: [9.4, 5.6, -60] },
  },
  {
    from: [24, -145],
    to: [27, -146],
    eye: 4.6,
    look: [60, 9.5, -147],
    v: 44,
    h: 21,
    tall: { look: [62, 8.5, -152], last: [70, 9, -143] },
  },
  {
    from: [-8, -190],
    to: [-8.8, -190.7],
    eye: 9.6,
    look: [-34.6, 32.4, -207],
    v: 41,
    h: 25,
    // On a phone keep Fetch and the block faces above the first line of the studio.
    tall: { look: [-34.6, 18.8, -212.5] },
  },
  { from: [19, -204], to: [20.5, -204.3], eye: 3.4, look: [140, 13.5, -219], v: 40, h: 19 },
];

const way = (points) =>
  new T.CatmullRomCurve3(
    points.map(([x, z]) => V(x, 0, z)),
    false,
    'centripetal',
  );
export const LEGS = [
  way([
    [-2, 64],
    [-14, 40],
    [-32, 14],
    [-38, -10],
    [-36, -24],
    [-22, -35],
    [-8, -37],
    [1, -36],
  ]),
  way([
    [4.6, -43],
    [0.6, -56],
    [1, -75],
    [-1, -95],
    [1, -110],
    [5, -121],
    [14, -133],
    [24, -145],
  ]),
  way([
    [27, -146],
    [16, -162],
    [4, -180],
    [-8, -190],
  ]),
  way([
    [-8.8, -190.7],
    [8, -198],
    [19, -204],
  ]),
];

// by where you are on the walk (s: stops and part of the way to the next): how far night has come, the rain before it, the dawn
export const nightAt = (s) => smooth(1.46, 1.86, s) * (1 - smooth(3.35, 3.8, s));
// while you read the posts it starts, and it is over before the water
export const rainAt = (s, read) =>
  smooth(0.95, 1, s) * smooth(1.55, 1.35, s) * (s < 2 ? smooth(0.45, 0.9, read + (s - 1) * 3) : 1);
export const dawnAt = (s) => smooth(3.3, 3.75, s);

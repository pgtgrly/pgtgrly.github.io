/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the morning goes, from a dark sky to a low sun.
import { ease, mix } from './page.js';

const HOURS = [
  // how the morning goes. zen, hor, dawn: the sky; amb: what it puts on the floor; sun: colour; up: how high it stands; door: light from the open door
  [
    0,
    {
      zen: [0.005, 0.009, 0.024],
      hor: [0.012, 0.02, 0.044],
      dawn: [0, 0, 0],
      amb: [0.046, 0.057, 0.088],
      sun: [0, 0, 0],
      up: 5,
      stars: 1,
      shine: 7,
      door: 0.85,
      exp: 1,
    },
  ],
  [
    0.36,
    {
      zen: [0.014, 0.028, 0.085],
      hor: [0.05, 0.08, 0.17],
      dawn: [0.05, 0.025, 0.04],
      amb: [0.07, 0.088, 0.138],
      sun: [0, 0, 0],
      up: 5,
      stars: 0.6,
      shine: 4,
      door: 0.7,
      exp: 1,
    },
  ],
  [
    0.56,
    {
      zen: [0.05, 0.1, 0.24],
      hor: [0.22, 0.22, 0.32],
      dawn: [0.55, 0.22, 0.16],
      amb: [0.17, 0.19, 0.27],
      sun: [0, 0, 0],
      up: 7,
      stars: 0,
      shine: 2,
      door: 0.35,
      exp: 1,
    },
  ],
  [
    0.7,
    {
      zen: [0.12, 0.2, 0.4],
      hor: [0.5, 0.4, 0.4],
      dawn: [1.1, 0.5, 0.2],
      amb: [0.2, 0.21, 0.27],
      sun: [6.4, 2.3, 0.62],
      up: 7.5,
      stars: 0,
      shine: 1.3,
      door: 0.1,
      exp: 0.95,
    },
  ],
  [
    1,
    {
      zen: [0.22, 0.36, 0.62],
      hor: [0.7, 0.66, 0.62],
      dawn: [1.1, 0.7, 0.35],
      amb: [0.16, 0.21, 0.35],
      sun: [17.5, 8.4, 2.9],
      up: 13,
      stars: 0,
      shine: 1,
      door: 0,
      exp: 0.97,
    },
  ],
];
export const now = {};
export function hour(u) {
  let i = 0;
  while (i < HOURS.length - 2 && u > HOURS[i + 1][0]) i++;
  const [a, A] = HOURS[i],
    [b, B] = HOURS[i + 1],
    k = ease(a, b, u);
  for (const n in A)
    now[n] = Array.isArray(A[n]) ? A[n].map((v, j) => mix(v, B[n][j], k)) : mix(A[n], B[n], k);
}

/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way through the land: from the grass in front of the name, through an A, over the ridge to the water, across the river,
// into the dark. In the middle of the night you are back where you began, and nobody has seen it happen.
import { flight } from './stage/flight.js';
import { WATER } from './land.js';
import { nearest } from './mounds.js';

export const BACK = 3.42; // from here on it is the first place again

export function way(land, name, W, H) {
  const tall = W < H * 1.05,
    k = tall ? 1 : Math.min(1.25, Math.max(0.8, W / H / 1.6));
  const over = (x, z, up) => [x, land.height(x, z) + up, z];
  const front = tall
    ? { at: [0, 2.3, 31], look: [0, 5.3, -5], wide: 25 }
    : { at: [0, 1.6, 31], look: [0, 4.6, -5], wide: 50 * k };
  // an A to go through, in the row that stands nearer
  const last = Math.max(...name.map((l) => l.row)),
    gate = nearest(
      name.filter((l) => l.c === 'A' && l.row === last),
      0,
    ) ?? { x: 0, z: 0 },
    door = nearest(
      name.filter((l) => l.c === 'A' && l.row === 0),
      0,
    ) ?? { x: 0, z: -5 };
  const day = [front];
  if (tall)
    day.push(
      { u: 0.3, at: over(gate.x, gate.z + 5.5, 1.15), look: over(gate.x, gate.z - 9, 3.2), wide: 9 },
      { u: 0.4, at: over(gate.x, gate.z - 1, 1.2), look: [door.x, land.top + 2.6, door.z - 3], wide: 8 },
      {
        u: 0.475,
        at: over((gate.x + door.x) / 2, 0.6, 2.7),
        look: [door.x, land.top + 1.6, door.z - 6],
        wide: 9,
      },
    );
  day.push(
    {
      u: tall ? 0.56 : 0.4,
      at: over(door.x, door.z + 1.2, 1.35),
      look: [door.x, land.top + 1.4, door.z - 16],
      wide: tall ? 9 : 22,
    },
    // under the giraffe, between her legs
    ...(tall
      ? [
          {
            u: 0.665,
            at: over(1.35, -12.2, 1.5),
            look: [2.2, land.height(2.1, -18.4) + 2.9, -18.4],
            wide: 4.6,
          },
          { u: 0.745, at: over(1.95, -16.5, 1.25), look: [2.2, 1.3, -28], wide: 12.5 },
          { u: 0.81, at: over(2.1, -19.4, 1.15), look: [2.8, 0.2, -36], wide: 13.5 },
        ]
      : [
          { u: 0.72, at: over(1.6, -15.2, 1.4), look: [3, 1.8, -40], wide: 30 },
          { u: 0.8, at: over(2.0, -18.2, 1.25), look: [3, 0.2, -40], wide: 28 },
        ]),
    tall
      ? { u: 1, at: [3.2, WATER + 1.4, -25.2], look: [3.3, WATER - 1.8, -36.2], wide: 7.4 }
      : { u: 1, at: [5, WATER + 1.5, -25.2], look: [7.9, WATER + 1.75, -36], wide: 17 * k },
    {
      u: 1.22,
      at: [11.5, WATER + 1.3, -30],
      look: [25, WATER + (tall ? 0.6 : 1), -35],
      wide: tall ? 9.5 : 20,
    },
    { u: 1.46, at: [20, WATER + 0.66, -36.2], look: [30, WATER + 0.7, -43], wide: tall ? 8 : 15 },
    {
      u: 1.64,
      at: [25.6, WATER + 0.62, -41.4],
      look: [33.4, WATER + (tall ? 1.2 : 1), -45],
      wide: tall ? 7 : 14,
    },
    { u: 1.76, at: over(33.6, -53, 0.95), look: over(39.4, -50, tall ? 1.7 : 1.4), wide: tall ? 5.6 : 12 },
    // eye to eye with the two in the jeep
    { u: 1.86, at: over(39.5, -57.7, 1.72), look: over(41, -53.8, 1.5), wide: tall ? 2.7 : 5.6 },
    tall
      ? { u: 2, at: over(33.8, -56.5, 1.55), look: over(43.5, -57.3, -1.6), wide: 7.4 }
      : { u: 2, at: over(33.4, -56.4, 1.5), look: over(43.5, -59.6, 1.5), wide: 13.5 * k },
    { u: 2.4, at: over(43, -62, 1.7), look: over(45, -84, 2.4), wide: tall ? 13 : 27 },
    { u: 2.5, at: over(46, -64, 1.6), look: over(50, -86, 2.6), wide: tall ? 13 : 27 },
    { u: 2.7, at: over(56.5, -72.7, 1.3), look: over(65, -80, tall ? -0.6 : 1.7), wide: tall ? 6.4 : 14 },
    { u: 3, at: over(58, -74, 1.2), look: over(66, -81, tall ? -1.7 : 1.45), wide: tall ? 5.6 : 12 * k },
    { u: 3.4, at: over(59, -75, 1.4), look: over(68, -83, 2.4), wide: tall ? 8 : 18 },
  );
  const last4 = tall
    ? { u: 4, at: [0, 3.0, 33], look: [0, -6.0, -5], wide: 25.4 }
    : { u: 4, at: [-11.6 * k, 2.9, 33], look: [-11.6 * k, 3.2, -5], wide: 62 * k };
  const night = [
    { ...last4, u: BACK, at: [last4.at[0], last4.at[1] + 0.5, last4.at[2] + 3.4] },
    { ...last4, u: 3.7, at: [last4.at[0], last4.at[1] + 0.2, last4.at[2] + 1.6] },
    last4,
  ];
  const a = flight(day),
    b = flight(night);
  let was = null;
  return {
    tall,
    path: (u) => (u < BACK ? a : b).path(u),
    at(u, dt) {
      const f = u < BACK ? a : b,
        same = f === was;
      was = f;
      return f.at(u, same ? dt : 0);
    },
  };
}

/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the two of them are at each stop, and how they hold themselves. Numbers are metres; `turn` is where they face.
import { ROBOT_POSES } from '../kit/mascot.js';
import { JETTY } from '../place/ground.js';

const tap = (t, off) => Math.max(0, Math.sin(t * 11 + off)) * 0.22;
export const POSES = {
  ...ROBOT_POSES,
  type: (t) => ({
    ...ROBOT_POSES.stand(t),
    armL: [-1.05 + tap(t, 0), 0, 0.12],
    armR: [-1.05 + tap(t, 2.4), 0, -0.12],
    foreL: [-0.45],
    foreR: [-0.45],
    head: [0.12 + Math.sin(t * 0.7) * 0.05, 0.45 + Math.sin(t * 0.45) * 0.3, 0],
  }),
  print: (t) => ({
    ...ROBOT_POSES.stand(t),
    armR: [-1.5, 0, -0.5 + Math.sin(t * 8) * 0.25],
    foreR: [-0.2, 0, 0],
    armL: [-1.1, 0, 0.2],
    head: [-0.15, 0.5 * Math.sin(t * 0.8), 0],
  }),
  fish: (t) => ({
    ...ROBOT_POSES.sit(t),
    cup: false,
    armL: [-0.95, 0, 0.25],
    armR: [-0.95, 0, -0.1],
    foreL: [-0.5],
    foreR: [-0.5],
  }),
  brace: (t) => ({
    ...ROBOT_POSES.stand(t),
    armL: [-1.9, 0, 0.35],
    armR: [-1.9, 0, -0.35],
    foreL: [-1.0],
    foreR: [-1.0],
    eyes: 'shut',
  }),
};

// the robot: he is somewhere else at every stop. The hill has its own rules, see crew.js
export const BOTCH = [
  { at: [7.4, 36], turn: -1.15, size: 1.8, pose: 'type', tall: { at: [2, 50.5], size: 2.1 } },
  { at: [5.2, -54.4], turn: Math.PI - 0.5, size: 1.7, pose: 'print' },
  { at: [47, JETTY + 0.7], up: 1.72, turn: -0.35, size: 2.5, pose: 'fish', tall: { turn: -0.9 } },
  { size: 1.75, pose: 'wave' },
  { at: [50, -206], turn: 1.2, size: 2.3, pose: 'sit' },
];
// the dog: always a little ahead of you on the path, and sitting down where you stop
export const FETCH = [
  { at: [0.6, 37.5], turn: 0.75, size: 1.75, tall: { at: [-5, 51], size: 2 } },
  { at: [2.2, -51], turn: 0.5, size: 1.6 },
  { at: [42.4, JETTY - 1.1], turn: 0.25, size: 1.9 },
  { turn: 0.75, size: 2.1 }, // at the head of the row, wherever that is
  { at: [49.4, -208.6], turn: 1.35, size: 1.9 },
];
export const TABLE = 1.75; // the typewriter, as far in front of him as his arms reach
export const LADDER = { at: [5.1, -54], lean: -0.17, turn: 0 };
export const REST = [13.4, -53.6]; // where he has his coffee when the wall is done
export const PERCH = 2.8; // on a phone there is only room for that on the ladder, this high up
export const BOAT = { at: [49.7, -207.3], turn: 1.3, deck: 0.55, wide: 3.4 };
export const SWAP = 0.35; // on the way to the next stop, when nobody is looking, he goes there too

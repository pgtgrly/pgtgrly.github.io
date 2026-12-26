/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where everything goes: one plan for a wide window, one for a tall one.
import { tall } from './page.js';

// name: the height at which each of its two lines stands, and how tall they are; win, bio, how: x, y, width, height;
// cells: the same for the five rooms; leaves: width and height of the board with the words of each; long: the same for a wide room with too many words for two doors; moon, key, bal: x, y, radius; view: width, height and middle of the whole clock
const WIDE = {
  half: 9.8,
  bottom: -0.02,
  top: 11.12,
  name: [
    [9.36, 2.2],
    [6.76, 2.2],
  ],
  win: [0, 8.06, 18.7, 5.6],
  dials: [-7.2, -3.6, 0, 3.6, 7.2].map((x) => [x, 3.92]),
  R: 1.24,
  cells: [
    [-7, 1.42, 2.5, 2.1],
    [-2.8, 1.42, 5.3, 2.1],
    [1.4, 1.42, 2.5, 2.1],
    [4.2, 1.42, 2.5, 2.1],
    [7, 1.42, 2.5, 2.1],
  ],
  leaves: [1.22, 5.24, 1.22, 1.22, 1.22].map((w) => [w, w > 2 ? 2.3 : 2.06]),
  long: [2.44, 2.3],
  tag: [2.2, 0.46, -0.62],
  bio: [-7.12, 6.36, 3.95, 1.66],
  how: [7.12, 6.36, 3.95, 1.66],
  moon: [-8.02, 9.5, 0.82],
  key: [7.98, 9.55, 0.8],
  bal: [7.02, 7.95, 0.7],
  view: [20.8, 14.75, 6.3],
  ports: [-5.4, -1.8, 1.8, 5.4],
};
const TALL = {
  half: 4.12,
  bottom: -0.36,
  top: 17.17,
  name: [
    [16.18, 1.12],
    [14.34, 1.72],
  ],
  win: [0, 15.0, 7.7, 4.0],
  dials: [-3.2, -1.6, 0, 1.6, 3.2].map((x) => [x, 9.18]),
  R: 0.73,
  cells: [
    [2, 7.125, 3.3, 1.95],
    [-2, 6.45, 3.3, 3.3],
    [2, 4.315, 3.3, 1.95],
    [2, 1.505, 3.3, 1.95],
    [-2, 2.13, 3.3, 3.2],
  ],
  leaves: [4.9, 4.3, 4.9, 4.9, 4.2].map((h) => [3.24, h]),
  tag: [3.0, 0.6, -0.4],
  bio: [0, 12.34, 7.6, 1.02],
  how: [0, 10.9, 5.5, 1.62],
  moon: [-3.38, 10.92, 0.46],
  key: [3.38, 10.92, 0.46],
  bal: null,
  view: [8.75, 20.5, 9.75],
  ports: [],
};
export const L = tall ? TALL : WIDE;

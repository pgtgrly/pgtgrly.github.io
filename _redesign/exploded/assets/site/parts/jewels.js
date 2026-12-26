/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The rubies everything turns in, and the gold settings of the better ones.
import { spin } from '../metal.js';
import { M } from '../finish.js';
const stone = (r, R) =>
  spin(
    [
      [r, -0.16],
      [R - 0.04, -0.16],
      [R, -0.12],
      [R, 0.12],
      [R - 0.04, 0.16],
      [r + (R - r) * 0.55, 0.16],
      [r, 0.06],
      [r, -0.16],
    ],
    34,
  );
export const gem = (add, p, z, E, R = 0.6) => add('jewel', stone(0.13, R), M.ruby(), [...p, z], E);
export const setting = (add, p, z, E, R = 0.52) => {
  add('chaton', stone(0.12, R), M.ruby(), [...p, z], E);
  add(
    'chaton',
    spin(
      [
        [R, -0.2],
        [R + 0.24, -0.2],
        [R + 0.24, 0.14],
        [R + 0.16, 0.2],
        [R + 0.02, 0.1],
        [R, -0.2],
      ],
      36,
    ),
    M.gold(),
    [...p, z],
    E,
  );
};

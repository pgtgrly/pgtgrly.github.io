/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch, running away with a mug of coffee. Everything about him bounces except the mug.
// Colours: 0 shell, 1 tummy, 2 feet and joints. The screen, eyes, ears, antenna and mug are hard pieces: cast/botch.js puts them on.
import { C, S, TAU, block, egg, facing, joint, limb, solid, wrap } from './clay.js';
import { mix, smooth } from '../kit/shape.js';

export const HEAD = [0.37, 0.3, 0.3]; // half its width, height and depth
export const MUG = [0.47, 0.6, 0.3]; // where the mug is, whatever the rest of him does
const GROUND = 0.32; // the part of a stride that a foot spends on the floor
const ROUND = 0.135; // the corners of the head

export function botch(ph, cell) {
  const T = TAU * ph,
    up = 0.05 + 0.055 * C(2 * (T - TAU * 0.41)),
    hip = [0, 0.4 + up],
    head = facing([0.09, 1.03 + up * 1.35, 0], 1.02, 0.07 * S(T + 0.6)),
    parts = [
      egg(0, 0.05, [0.02, 0.56 + up, 0], [0.215, 0.25, 0.2]),
      egg(1, 0.015, [0.075, 0.55 + up, 0.075], [0.16, 0.185, 0.15]),
      limb(2, 0.03, [0.03, 0.74 + up, 0], [0.06, 0.8 + up, 0], 0.1, 0.1),
      block(0, 0, head, [0, 0, 0], HEAD, ROUND),
    ];
  for (const s of [1, -1]) {
    leg(parts, wrap(ph + (s > 0 ? 0 : 0.5)), hip, s);
    if (s < 0) swing(parts, wrap(ph + 0.5), up);
  }
  carry(parts, up);
  return { ...solid(parts, cell), head };
}

function leg(parts, q, hip, s) {
  const down = q < GROUND,
    r = down ? q / GROUND : (q - GROUND) / (1 - GROUND),
    x = down ? mix(0.27, -0.3, r) : mix(-0.3, 0.27, smooth(0, 1, r)) + 0.1 * S(r * Math.PI),
    y = down ? 0 : 0.27 * Math.pow(S(r * Math.PI), 0.8) * (1.15 - 0.45 * r),
    [jx, jy, fx, fy] = joint(hip[0], hip[1], x, 0.075 + y, 0.215, 0.215, 1),
    Z = s * 0.115,
    toe = down ? 0.12 * smooth(0.25, 0, r) - 0.35 * smooth(0.75, 1, r) : mix(-1.1, 0.35, r);
  parts.push(
    limb(0, 0.05, [hip[0], hip[1], Z * 0.85], [jx, jy, Z], 0.105, 0.078),
    limb(0, 0.03, [jx, jy, Z], [fx, fy, Z], 0.074, 0.066),
    limb(2, 0.02, [fx - 0.03, fy, Z], [fx + 0.15 * C(toe), fy + 0.15 * S(toe), Z], 0.078, 0.07, 0.86),
  );
}

// the arm on the far side does all the running
function swing(parts, q, up) {
  const a = -1.25 * C(TAU * (q - 0.02)),
    sh = [0, 0.72 + up, -0.18],
    el = [sh[0] + 0.19 * S(a), sh[1] - 0.19 * C(a), -0.27],
    b = a + 1.2;
  parts.push(
    limb(0, 0.04, sh, el, 0.07, 0.06),
    limb(0, 0.02, el, [el[0] + 0.17 * S(b), el[1] - 0.17 * C(b), -0.24], 0.06, 0.056),
    egg(2, 0.02, [el[0] + 0.22 * S(b), el[1] - 0.22 * C(b), -0.23], [0.085, 0.085, 0.08]),
  );
}

// the arm with the mug bends just enough to undo every bounce
function carry(parts, up) {
  const sh = [0.05, 0.71 + up, 0.18],
    [jx, jy, x, y] = joint(sh[0], sh[1], MUG[0] - 0.14, MUG[1] - 0.05, 0.21, 0.2, 1);
  parts.push(
    limb(0, 0.04, sh, [jx, jy, 0.27], 0.07, 0.06),
    limb(0, 0.02, [jx, jy, 0.27], [x, y, MUG[2] - 0.02], 0.06, 0.056),
    egg(2, 0.02, [x + 0.05, y, MUG[2]], [0.09, 0.075, 0.09]),
  );
}

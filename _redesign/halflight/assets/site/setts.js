/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The stones underfoot.
import { clamp, noise, smooth } from './gl.js';
import { MAT, hex } from './make.js';
import { drawSetts } from './ground.js';
import { X } from './house.js';

export function ground({ mk, rows, tr }) {
  // the ground
  mk.flat([-34, 0, 34], X, [0, 0, -1], 68, 60, {
    col: '#94897a',
    mat: MAT.sett,
    cell: 1.5,
    ink: null,
    edges: '',
    dabs: false,
  });
  mk.paint([-13, 0, 24], X, [0, 0, -1], 26, 24, hex('#94897a'), {
    mat: MAT.sett,
    size: 0.8,
    lean: 0.1,
    swing: 0.3,
    layers: 2,
  });
  drawSetts(mk, rows, -13, 0.02, 13, 24, (x, z) => {
    let t = noise(x * 0.35, z * 0.4, 3) * 1.5 - 0.42;
    t += 0.5 * smooth(1.2, 0.1, z) + 0.35 * smooth(11.6, 12.8, Math.abs(x));
    for (const [a, b] of tr) t += 0.6 * smooth(2.2, 0.8, Math.hypot(x - a, z - b));
    return clamp(t);
  });
}

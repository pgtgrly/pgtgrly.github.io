/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Object axes are right, up and towards the eye. The units are radii of the first plate.
import { cos, sin } from './paintbox.js';

// Work in a small re-used stack. Only the kiln needs to keep a permanent matrix.
const space = [];
let next = 0;
export function start() {
  next = 0;
}
export function pose(parent, x = 0, y = 0, z = 0, scale = 1, pitch = 0, yaw = 0, turn = 0) {
  const c = cos(pitch),
    s = sin(pitch),
    b = cos(yaw),
    a = sin(yaw),
    r = cos(turn),
    q = sin(turn);
  const axis = (space[next] ??= new Float32Array(16));
  next++;
  const [sx, sy, sz] = typeof scale === 'number' ? [scale, scale, scale] : scale;
  axis[0] = b * r * sx;
  axis[1] = b * q * sx;
  axis[2] = -a * sx;
  axis[4] = (r * a * s - q * c) * sy;
  axis[5] = (q * a * s + r * c) * sy;
  axis[6] = b * s * sy;
  axis[8] = (r * a * c + q * s) * sz;
  axis[9] = (q * a * c - r * s) * sz;
  axis[10] = b * c * sz;
  axis[12] = x;
  axis[13] = y;
  axis[14] = z;
  axis[15] = 1;
  if (parent) {
    for (let i = 0; i < 16; i += 4) {
      const u = axis[i],
        v = axis[i + 1],
        w = axis[i + 2];
      for (let j = 0; j < 3; j++)
        axis[i + j] = parent[j] * u + parent[j + 4] * v + parent[j + 8] * w + (i === 12 ? parent[j + 12] : 0);
    }
  }
  return axis;
}

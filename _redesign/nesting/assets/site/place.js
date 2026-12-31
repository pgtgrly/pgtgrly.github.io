/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where a thing stands, as three rows of four numbers. They live in a ring that is used again for every picture, so nothing
// is thrown away while the page moves.
//
//   at(x, y, z, size)                     upright
//   turn(x, y, z, size, spin, lean, tip)  spun round its axis, then leaning to the side, then to the front. Radians
//   on(parent, m)                         m as seen from a thing that is itself somewhere
//   wide(m, x, y, z)                      stretched along its own axes
import { sin, cos } from './paintbox.js';

const ring = Array.from({ length: 1400 }, () => new Float32Array(12));
let i = 0;
const next = () => ring[(i = (i + 1) % ring.length)];

export function at(x, y, z, size = 1) {
  const m = next();
  m.fill(0);
  m[0] = m[5] = m[10] = size;
  m[3] = x;
  m[7] = y;
  m[11] = z;
  return m;
}
export function turn(x, y, z, size = 1, spin = 0, lean = 0, tip = 0) {
  const m = next(),
    a = cos(spin),
    b = sin(spin),
    c = cos(lean),
    d = sin(lean),
    e = cos(tip),
    f = sin(tip);
  // tip after lean after spin
  const r00 = c * a,
    r01 = -d,
    r02 = c * b,
    r10 = d * a,
    r11 = c,
    r12 = d * b,
    r20 = -b,
    r22 = a;
  m[0] = r00 * size;
  m[1] = r01 * size;
  m[2] = r02 * size;
  m[3] = x;
  m[4] = (e * r10 - f * r20) * size;
  m[5] = e * r11 * size;
  m[6] = (e * r12 - f * r22) * size;
  m[7] = y;
  m[8] = (f * r10 + e * r20) * size;
  m[9] = f * r11 * size;
  m[10] = (f * r12 + e * r22) * size;
  m[11] = z;
  return m;
}
export function on(a, b) {
  const m = next();
  for (let r = 0; r < 12; r += 4)
    for (let k = 0; k < 4; k++)
      m[r + k] = a[r] * b[k] + a[r + 1] * b[4 + k] + a[r + 2] * b[8 + k] + (k === 3 ? a[r + 3] : 0);
  return m;
}
export function wide(m, x, y = x, z = x) {
  for (let r = 0; r < 12; r += 4) {
    m[r] *= x;
    m[r + 1] *= y;
    m[r + 2] *= z;
  }
  return m;
}
// a point of a thing, in the place
export const point = (m, x, y, z) => [
  m[0] * x + m[1] * y + m[2] * z + m[3],
  m[4] * x + m[5] * y + m[6] * z + m[7],
  m[8] * x + m[9] * y + m[10] * z + m[11],
];
// a rod or wire from one point to another. The shape stands on 0 and is 1 high
export function rod(a, b, thick) {
  const m = next(),
    x = b[0] - a[0],
    y = b[1] - a[1],
    z = b[2] - a[2],
    long = Math.hypot(x, y, z) || 1e-3;
  const u = [x / long, y / long, z / long];
  let s = Math.abs(u[1]) > 0.99 ? [1, 0, 0] : [u[2], 0, -u[0]];
  const l = Math.hypot(...s);
  s = s.map((v) => v / l);
  const w = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]];
  for (let r = 0; r < 3; r++) {
    m[r * 4] = s[r] * thick;
    m[r * 4 + 1] = u[r] * long;
    m[r * 4 + 2] = w[r] * thick;
    m[r * 4 + 3] = a[r];
  }
  return m;
}

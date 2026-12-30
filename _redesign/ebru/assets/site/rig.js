/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Parts that hang on other parts: an arm on a body, a body in a boat. The same small stack of
// turns is used for every picture. Three columns, with the place in their fourth slots.
import { sin, cos, atan2, hypot } from './paintbox.js';

const axes = [];
let used = 0;
export function reset() {
  used = 0;
}
function turn(out, parent, x, y, z, pitch, yaw, roll, w, h, d) {
  const c = cos(pitch),
    s = sin(pitch),
    a = cos(yaw),
    b = sin(yaw),
    u = cos(roll),
    v = sin(roll);
  out[0] = w * u * a;
  out[1] = w * v * a;
  out[2] = -w * b;
  out[4] = h * (u * b * s - v * c);
  out[5] = h * (v * b * s + u * c);
  out[6] = h * a * s;
  out[8] = d * (u * b * c + v * s);
  out[9] = d * (v * b * c - u * s);
  out[10] = d * a * c;
  out[3] = x;
  out[7] = y;
  out[11] = z;
  if (!parent) return out;
  for (let j = 0; j < 12; j += 4) {
    const i = j === 0 ? 3 : j === 4 ? 7 : 11;
    out[i] = parent[j / 4] * x + parent[4 + j / 4] * y + parent[8 + j / 4] * z + parent[i];
  }
  for (let j = 0; j < 12; j += 4) {
    const l = out[j],
      m = out[j + 1],
      n = out[j + 2];
    for (let k = 0; k < 3; k++) out[j + k] = parent[k] * l + parent[k + 4] * m + parent[k + 8] * n;
  }
  return out;
}
function get() {
  return axes[used++] ?? (axes[used - 1] = new Float32Array(12));
}
export function mount(parent, x = 0, y = 0, z = 0, k = 1, pitch = 0, yaw = 0, roll = 0) {
  return turn(get(), parent, x, y, z, pitch, yaw, roll, k, k, k);
}
export function place(
  model,
  parent,
  colour,
  x = 0,
  y = 0,
  z = 0,
  w = 1,
  h = w,
  d = w,
  pitch = 0,
  yaw = 0,
  roll = 0,
  mode = 0,
  amount = 1,
) {
  const m = turn(get(), parent, x, y, z, pitch, yaw, roll, w, h, d);
  model(m, colour, mode, amount);
  used--;
}
export function stay(model, parent, colour, x, y, z, u, v, b, width, mode = 0, amount = 1) {
  const a = u - x,
    c = v - y,
    k = b - z;
  const span = hypot(a, c, k);
  if (span < 0.001) return;
  place(
    model,
    parent,
    colour,
    (x + u) / 2,
    (y + v) / 2,
    (z + b) / 2,
    width,
    width,
    span,
    0,
    atan2(hypot(a, c), k),
    atan2(c, a),
    mode,
    amount,
  );
}
export function worldPoint(root, x = 0, y = 0, z = 0) {
  return [
    root[0] * x + root[4] * y + root[8] * z + root[3],
    root[1] * x + root[5] * y + root[9] * z + root[7],
    root[2] * x + root[6] * y + root[10] * z + root[11],
  ];
}

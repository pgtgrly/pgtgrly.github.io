/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Who of a herd is in sight, and how plain each of them may be. A coral polyp ten dots high has no use for ten corners on its cup.
import { gl } from './stage.js';

const ROW = 12; // numbers for each animal

// for one eye, and one shape: the animals that get it, side by side
const rank = (h, { g, below }) => {
  const b = gl.createBuffer(),
    d = new Float32Array(h.d.length);
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, d.byteLength, gl.DYNAMIC_DRAW);
  return { g, below, b, d, a: h.rig(g, b), n: 0 };
};

// eye: { key, at, right, up, fwd, wide, high, dots }: where it is, which way it looks, how much it takes in at a distance of one,
// and how many dots of its picture are one long there
export function muster(h, eye) {
  const ranks = (h.eyes[eye.key] ??= (h[eye.key] ?? h.shapes).map((s) => rank(h, s))),
    { at, right: r, up: u, fwd: f } = eye,
    d = h.d;
  for (const k of ranks) k.n = 0;
  for (let i = 0; i < h.n; i++) {
    const o = i * ROW,
      s = d[o + 3],
      p = h.at ? h.at(i) : null,
      x = (p ? p[0] : d[o]) - at[0],
      y = (p ? p[1] : d[o + 1]) - at[1],
      z = (p ? p[2] : d[o + 2]) - at[2],
      far = x * f[0] + y * f[1] + z * f[2],
      big = h.reach * s;
    if (far < -big) continue;
    const edge = Math.max(far, 0) + big; // a little more than the picture shows
    if (Math.abs(x * r[0] + y * r[1] + z * r[2]) > edge * eye.wide + big) continue;
    if (Math.abs(x * u[0] + y * u[1] + z * u[2]) > edge * eye.high + big) continue;
    const dots = (eye.dots * s) / Math.max(0.3, far - big);
    let k = 0;
    while (k < ranks.length - 1 && dots < ranks[k + 1].below) k++;
    const to = ranks[k];
    to.d.set(d.subarray(o, o + ROW), to.n++ * ROW);
  }
  for (const k of ranks) {
    if (!k.n) continue;
    gl.bindBuffer(gl.ARRAY_BUFFER, k.b);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, k.d, 0, k.n * ROW);
  }
  return ranks;
}
export const forget = (h) => {
  for (const k of Object.values(h.eyes).flat()) {
    gl.deleteVertexArray(k.a);
    gl.deleteBuffer(k.b);
  }
};

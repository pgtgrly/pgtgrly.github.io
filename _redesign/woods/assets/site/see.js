/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Looking: matrices for an eye that sits still and turns its head.
export const M4 = {
  mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 4; r++)
        o[c * 4 + r] =
          a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  },
  view(R, U, F, E) {
    return new Float32Array([
      R[0],
      U[0],
      -F[0],
      0,
      R[1],
      U[1],
      -F[1],
      0,
      R[2],
      U[2],
      -F[2],
      0,
      -(R[0] * E[0] + R[1] * E[1] + R[2] * E[2]),
      -(U[0] * E[0] + U[1] * E[1] + U[2] * E[2]),
      F[0] * E[0] + F[1] * E[1] + F[2] * E[2],
      1,
    ]);
  },
  lens(ty, asp, n, f, ox = 0, oy = 0) {
    const o = new Float32Array(16);
    o[0] = 1 / (ty * asp);
    o[5] = 1 / ty;
    o[8] = ox;
    o[9] = oy;
    o[10] = -(f + n) / (f - n);
    o[11] = -1;
    o[14] = (-2 * f * n) / (f - n);
    return o;
  },
  flat(r, d) {
    const o = new Float32Array(16);
    o[0] = o[5] = 1 / r;
    o[10] = -1 / d;
    o[15] = 1;
    return o;
  },
};
export const norm = (v) => {
    const l = Math.hypot(...v) || 1;
    return v.map((x) => x / l);
  },
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const frame = (yaw, pitch, roll = 0) => {
  const cy = Math.cos(yaw),
    sy = Math.sin(yaw),
    cp = Math.cos(pitch),
    sp = Math.sin(pitch),
    F = [sy * cp, sp, -cy * cp],
    R0 = [cy, 0, sy],
    U0 = cross(R0, F),
    c = Math.cos(roll),
    s = Math.sin(roll);
  return { F, R: R0.map((v, i) => v * c + U0[i] * s), U: U0.map((v, i) => v * c - R0[i] * s) };
};

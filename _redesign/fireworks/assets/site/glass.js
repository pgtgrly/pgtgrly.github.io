/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// From a place on the glass to a place in the world.
import { state } from './state.js';
import { PLACE, bend } from './city.js';
import { sky, show } from './page.js';

// from the glass into the world: the point under x, y that is d metres ahead, or where that line meets the stage
export const line = (x, y) => {
    const A = sky.axes,
      l = sky.lens,
      X = ((x / state.W) * 2 - 1 - l[2]) / l[0],
      Y = (1 - (y / state.H) * 2 - l[3]) / l[1];
    return [0, 1, 2].map((i) => A[i] * X + A[3 + i] * Y + A[6 + i]);
  },
  ahead = (x, y, d) => line(x, y).map((v, i) => sky.eye[i] + v * d);
export const plane = (x, y, S = show.stage, z = 0) => {
  const v = line(x, y),
    n = S.n,
    up = S.u,
    m = [S.r[1] * up[2] - S.r[2] * up[1], S.r[2] * up[0] - S.r[0] * up[2], S.r[0] * up[1] - S.r[1] * up[0]],
    o = S.o.map((c, i) => c + n[i] * z - sky.eye[i]),
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    t = dot(o, m) / dot(v, m),
    p = v.map((c, i) => c * t - o[i]);
  return [dot(p, S.r), dot(p, up), t];
};
// and back: where a place in the world is on the glass, and how many pixels a metre is there
export const onGlass = (p) => {
  const A = sky.axes,
    l = sky.lens,
    d = p.map((v, i) => v - sky.eye[i]),
    [X, Y, Z] = [0, 3, 6].map((k) => d[0] * A[k] + d[1] * A[k + 1] + d[2] * A[k + 2]);
  return [
    ((l[0] * X) / Z + l[2] + 1) * 0.5 * state.W,
    (1 - (l[1] * Y) / Z - l[3]) * 0.5 * state.H,
    (l[1] * state.H) / 2 / Z,
  ];
};
export const FRAME = { o: [PLACE.name[0], 0, PLACE.name[1]], r: [1, 0, 0], u: [0, 1, 0], n: [0, 0, 1] };
// is this the river? (x, z) where the line from the eye meets the water
export const river = (x, y) => {
  const v = line(x, y);
  if (v[1] > -0.012) return null;
  const t = -sky.eye[1] / v[1],
    q = [sky.eye[0] + v[0] * t, sky.eye[2] + v[2] * t];
  return q[1] > bend(q[0]) + 2 && q[1] < bend(q[0]) + 555 && Math.hypot(...v) * t < 700 ? q : null;
};

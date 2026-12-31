/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The island in numbers: how high the ground is before the mountain falls in, and after, where the lava runs, and where the
// name stands. Everything else asks here, so that rivers lie in their beds and nobody floats.
import { sin, cos, hypot, atan2, abs, min, max, PI, clip, ease, mix } from './paintbox.js';

export const RING = 92, // how far from the middle the ground breaks off
  FLOOR = -15, // the bottom of the bay
  VENT = [0, 104, 0], // the mouth of the mountain
  CAVE = { at: [-112, 9.6, 170], turn: 0.3 }, // the workshop of the glassmakers
  ROOM = { at: [0, -12, 0], r: [66, 44, 66] }, // the chamber the lava came from
  GEODE = [-50, 0, 63];

// smooth noise from -1 to 1
const wild = (i, j) => {
  let h = Math.imul(i, 374761393) + Math.imul(j, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
};
export function noise(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y),
    f = x - i,
    g = y - j,
    u = f * f * (3 - 2 * f),
    v = g * g * (3 - 2 * g);
  const a = wild(i, j),
    b = wild(i + 1, j),
    c = wild(i, j + 1),
    d = wild(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export const cloud = (x, y, n = 4) => {
  let s = 0,
    a = 0.55;
  for (; n > 0; n--) {
    s += a * noise(x, y);
    [x, y] = [x * 1.6 + y * 1.2 + 3.1, y * 1.6 - x * 1.2 + 1.7];
    a *= 0.5;
  }
  return s;
};

/* ---- the name ---- */
// It stands on a steep face in the south of the mountain. across, up the face, and out of it
const TILT = (57 * PI) / 180;
export const FACE = {
  at: [0, 45, 68],
  size: 1,
  across: [1, 0, 0],
  up: [0, sin(TILT), -cos(TILT)],
  out: [0, cos(TILT), sin(TILT)],
};
// and later flat on the bottom of the bay
export const SUNK = { at: [0, FLOOR + 0.4, 2], size: 1.62, across: [1, 0, 0], up: [0, 0, -1], out: [0, 1, 0] };
export const onFace = ([a, b, c], f = FACE) =>
  f.at.map((v, i) => v + (f.across[i] * a + f.up[i] * b + f.out[i] * c) * f.size);

/* ---- where the lava runs ---- */
// [x, y, z, half of its width, how fast]
const COURSE = [
  [0, 26.2, 78, 33, 0.3],
  [1, 25.6, 91, 23, 0.4],
  [6, 25, 104, 14, 0.6],
  [14, 24, 118, 7.5, 1],
  [23, 19.6, 136, 5.4, 1.35],
  [30, 15.2, 156, 5.2, 1.3],
  [27, 12.6, 176, 5.8, 1.1],
  [22, 10.4, 193, 5, 1.3],
  [25, 9.4, 203, 4.6, 1.7],
  [27, 4.6, 208, 4.6, 2.2], // it falls over a step
  [31, 3.6, 220, 6.4, 1],
  [40, 1.8, 242, 6.6, 0.9],
  [47, -0.4, 268, 10, 0.6],
];
// smooth through all points
const along = (list, t) => {
  const n = list.length - 1,
    x = clip(t) * n,
    i = min(n - 1, Math.floor(x)),
    f = x - i;
  const p = (k) => list[max(0, min(n, k))];
  return list[0].map((_, k) => {
    const a = p(i - 1)[k],
      b = p(i)[k],
      c = p(i + 1)[k],
      d = p(i + 2)[k];
    return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
  });
};
export const river = (t) => along(COURSE, t);
export const BED = Array.from({ length: 97 }, (_, i) => river(i / 96));
// how far a place is from the middle of the river, past its edge, and how high the lava is there
export function bed(x, z) {
  let best = 1e9,
    y = 0,
    at = 0;
  for (let i = 0; i < BED.length; i++) {
    const p = BED[i],
      d = hypot(p[0] - x, p[2] - z) - p[3];
    if (d < best) [best, y, at] = [d, p[1], i / 96];
  }
  return [best, y, at];
}

/* ---- the ground ---- */
const cone = (r) => 128 * Math.exp(-r / 104) - 10;
// a small sea of points round the river, so that far places don't ask
export function before(x, z) {
  const r = hypot(x, z),
    a = atan2(x, z);
  let h = cone(r);
  // water and landslides have cut furrows into it, and between them are ribs
  const cut = abs(noise(a * 5.1 + 9, r * 0.013 + 3)) * 0.65 + abs(noise(a * 11 + 2, r * 0.03)) * 0.35;
  h -= (0.42 - cut) * 13 * ease((r - 12) / 60) * ease((330 - r) / 150);
  h += cloud(x * 0.035, z * 0.035, 4) * 5.5 * ease((r - 10) / 50) * (r > 250 ? 0.4 : 1);
  // the crater: a torn rim, then steep down
  const lip = 11 + 2.6 * noise(a * 2.2, 4);
  if (r < 34) h += ease((r - lip + 6) / 12) * 3 * noise(a * 4, 8);
  if (r < lip) h -= (lip - r) * 2.1;
  // the steep face with the name, and the hollow at its foot
  const side = 1 - ease((abs(x) - 43) / 24);
  if (side > 0 && z > 30 && z < 140) {
    const face = z < 57 ? 63 + (57 - z) * 0.55 : z < 79.4 ? mix(63, 26, (z - 57) / 22.4) : 25 - (z - 79.4) * 0.03;
    h = mix(h, face - 3.4, side * ease((z - 36) / 18) * ease((138 - z) / 24));
  }
  const [d, y] = r > 74 && z > 60 ? bed(x, z) : [99, 0];
  if (d < 22) h = mix(min(h, y - 3), h, ease((d - 5) / 17));
  // where the workshop stands
  const c = hypot(x - CAVE.at[0], z - CAVE.at[2]);
  if (c < 46) h = mix(CAVE.at[1] - 1.6, h, ease((c - 22) / 24));
  return h;
}
export const ringAt = (a) => RING + 7 * noise(a * 1.9 + 5, 1) + 2.4 * noise(a * 7, 2);
// what is left: a ring of cliffs, high in the north, with gaps where the sea came in
export function after(x, z) {
  const r = hypot(x, z),
    a = atan2(x, z),
    q = ringAt(a);
  if (r < q) return FLOOR + 1.3 * noise(x * 0.06, z * 0.06) * ease((r - 50) / 20) + 5 * ease((r - q + 13) / 13);
  const north = 0.5 - 0.5 * cos(a),
    crest = 5 + 27 * north ** 1.4 + 9 * noise(a * 2.3 + 1, 7) + 5 * noise(a * 6.1, 3);
  const gap = max(0, 1 - abs(a - 2.28) / 0.13, 1 - abs(a + 1.3) / 0.16, 1 - abs(a - 0.72) / 0.12);
  const out = r - q;
  return mix(crest, -7, ease(gap * 1.6)) - out * (0.34 + 0.22 * north) - 22 * ease((out - 30) / 90) + cloud(x * 0.05, z * 0.05, 3) * 4 * ease(out / 14); // prettier-ignore
}

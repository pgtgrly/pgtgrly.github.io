/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way of the eye: once round the flame, and at the end backwards out through the paper. Each place has its own colour of
// paper, its own animal and its own distance: across the flame at the name, right beside it at the studio, close to the
// tiger, low on the tray under the phoenix, and far out in the night.
//
// flight.js moves seven numbers on a spring. Here they are: the angle looked at, how far the eye stands on the other side of
// the flame, how high; how far it looks past the flame to the side, how steeply up, how it leans; how wide the window is.
import { seenFrom } from './stage/flight.js';
import { TAU } from './size.js';

const Q = TAU / 4;
const TALL = [
  { u: 0, at: [0, 0.82, 0.17], look: [0, -0.1, 0], wide: 0.6 },
  { u: 0.5, at: [Q * 0.42, 0.34, -0.2], look: [0.1, 0.95, 0.05], wide: 0.66 },
  { u: 1, at: [Q, 0.7, -0.1], look: [0.24, -0.36, 0], wide: 0.54 },
  { u: 1.5, at: [Q * 1.5, 0.66, 0.02], look: [0, -0.06, -0.05], wide: 0.5 },
  { u: 2, at: [Q * 2, 0.2, 0.16], look: [0, 0.1, 0], wide: 0.47 },
  { u: 2.5, at: [Q * 2.5, 0.72, 0.95], look: [0, -1.05, 0.08], wide: 0.6 },
  { u: 3, at: [Q * 3, 0.3, 0.3], look: [0, 0, 0], wide: 0.52 },
  { u: 3.3, at: [Q * 3.36, 0.8, 0.02], look: [0, 0, 0.05], wide: 0.62 },
  { u: 3.5, at: [TAU, 0.95, 0.14], look: [0, -0.04, 0], wide: 0.62 },
  { u: 3.62, at: [TAU, 1.5, 0.42], look: [0, -0.24, 0], wide: 0.62 },
  { u: 3.76, at: [TAU, 2.7, 1.3], look: [0, -0.5, 0], wide: 0.62 },
  { u: 4, at: [TAU, 5.5, 0.6], look: [0, -0.18, 0], wide: 0.6 },
];
// A wide window sees half as much up and down. So it looks higher at the flame and at the tiger, keeps the name out of the
// phoenix's place, and goes further away at the end, for the name to stand over the lantern
const OTHER = {
  0: { look: [0, -0.24, 0] },
  1: { at: [Q * 1.36, 0.74, -0.06], look: [0.24, -0.1, 0] },
  1.5: { look: [0, -0.14, -0.05] },
  2: { at: [Q * 2, 0.36, 0.1], look: [0.36, 0.38, 0], wide: 0.54 },
  2.5: { at: [Q * 2.32, 0.72, 0.95], look: [0, -1.05, 0.08] },
  3: { at: [Q * 2.6, 0.3, 0.3], look: [0, 0, 0], wide: 0.43 },
  3.5: { look: [0, -0.2, 0] },
  4: { at: [TAU, 8.2, 0.5], look: [0, -0.025, 0] },
};
const WIDE = TALL.map((p) => {
  const q = { ...p, ...OTHER[p.u] };
  return { ...q, wide: q.wide * 1.7 };
});

export const way = (W, H) => (W > H ? WIDE : TALL);

// the pose as an eye that can tell where things are seen
export function eyeOf({ at: [a, out, y], look: [off, steep, lean], wide }, W, H) {
  const at = [-Math.sin(a) * out, y, Math.cos(a) * out],
    b = a + off;
  const look = [at[0] + Math.sin(b), y + steep, at[2] - Math.cos(b)];
  return Object.assign(seenFrom({ at, look, wide: wide * 2 * Math.hypot(1, steep) }, W, H, lean), { a });
}
// where a line from the eye through a dot of the window meets the wall from inside: [angle, height, distance]
export function onWall(eye, x, y) {
  const d = eye.ray(x, y),
    [ex, ey, ez] = eye.at;
  const A = d[0] ** 2 + d[2] ** 2,
    B = ex * d[0] + ez * d[2],
    D = B * B - A * (ex * ex + ez * ez - 1);
  if (D < 0) return null;
  const t = (-B + Math.sqrt(D)) / A;
  if (t <= 0) return null;
  const p = [ex + d[0] * t, ey + d[1] * t, ez + d[2] * t];
  return [Math.atan2(p[0], -p[2]), p[1], t];
}

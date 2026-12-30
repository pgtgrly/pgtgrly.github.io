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
  { u: 1, at: [Q, 0.6, -0.13], look: [0.3, -0.55, 0], wide: 0.48 },
  { u: 1.5, at: [Q * 1.5, 0.86, -0.26], look: [0, 0.24, -0.06], wide: 0.62 },
  { u: 2, at: [Q * 2, 0.2, 0.16], look: [0, 0.1, 0], wide: 0.47 },
  { u: 2.5, at: [Q * 2.5, 0.62, -0.38], look: [-0.2, 0.42, 0.05], wide: 0.62 },
  { u: 3, at: [Q * 3, 0.3, 0.3], look: [0, 0, 0], wide: 0.52 },
  { u: 3.3, at: [Q * 3.7, 0.84, 0.1], look: [0, 0, 0.05], wide: 0.62 },
  { u: 3.48, at: [TAU, 0.95, 0.14], look: [0, -0.04, 0], wide: 0.62 },
  { u: 3.62, at: [TAU, 1.5, 0.42], look: [0, -0.24, 0], wide: 0.62 },
  { u: 3.76, at: [TAU, 2.7, 1.3], look: [0, -0.5, 0], wide: 0.62 },
  { u: 4, at: [TAU, 4.9, 0.5], look: [0, -0.2, 0], wide: 0.6 },
];
const WIDE = TALL.map((p) => ({ ...p, look: [...p.look], wide: p.wide * 1.7 }));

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

/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way of the eye: once round the flame, always looking across it at the wall, and at the end backwards out through the paper.
// flight.js moves seven numbers on a spring. Here they are: the angle looked at, how far the eye stands on the other side of the
// flame, how high; how far it looks past the flame to the side, how steeply up, how it leans; and how wide the window is.
import { seenFrom } from './stage/flight.js';
import { TAU } from './size.js';

const Q = TAU / 4;
const TALL = [
  { u: 0, at: [0, 0.82, 0.17], look: [0, 0.02, 0], wide: 0.6 },
  { u: 0.45, at: [Q * 0.45, 0.62, -0.02], look: [0, -0.12, 0.03], wide: 0.6 },
  { u: 1, at: [Q, 0.8, 0.02], look: [0, -0.34, 0], wide: 0.46 },
  { u: 1.5, at: [Q * 1.5, 0.52, 0.02], look: [0.1, 0.1, -0.05], wide: 0.66 },
  { u: 2, at: [Q * 2, 0.5, 0.1], look: [0.5, 0.1, 0], wide: 0.5 },
  { u: 2.5, at: [Q * 2.5, 0.5, 0.1], look: [0, 0.1, 0.05], wide: 0.66 },
  { u: 3, at: [Q * 3, 0.5, 0.1], look: [-0.5, 0.1, 0], wide: 0.5 },
  { u: 3.35, at: [Q * 3.7, 0.86, 0.12], look: [0, 0, 0.03], wide: 0.6 },
  { u: 3.6, at: [TAU, 1.12, 0.1], look: [0, 0, 0], wide: 0.6 },
  { u: 4, at: [TAU, 5.4, 0.25], look: [0, 0.12, 0], wide: 0.6 },
];
const WIDE = TALL.map((p) => ({ ...p, look: [...p.look], wide: p.wide * 1.7 }));
WIDE[1].at = [Q * 0.45, 0.6, 0.02];

export const way = (W, H) => (W > H ? WIDE : TALL);

// the pose as an eye that can tell where things are seen
export function eyeOf({ at: [a, out, y], look: [off, steep, lean], wide }, W, H) {
  const at = [-Math.sin(a) * out, y, Math.cos(a) * out],
    b = a + off;
  return seenFrom({ at, look: [at[0] + Math.sin(b), y + steep, at[2] - Math.cos(b)], wide: wide * 2 * Math.hypot(1, steep) }, W, H, lean);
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

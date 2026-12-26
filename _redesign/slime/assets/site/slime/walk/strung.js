/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// On the way down we fall past its own veins, strung across the air.
import { rng } from '../../kit/shape.js';
import { small } from '../page.js';
import { trip } from './trip.js';

const DEEP = 1500,
  SCALE = small ? 0.6 : 1,
  R = rng(41);

const strung = Array.from({ length: small ? 8 : 11 }, (_, i) => {
  const late = i > (small ? 3 : 4),
    a = (i % 2 ? 1 : -1) * (0.12 + 0.62 * R()) + (i % 3 ? 0 : Math.PI),
    side = late ? Math.sign(Math.cos(a)) * (0.55 + 0.6 * R()) : i % 2 ? 1 : -1,
    one = {
      z: 170 + i * (small ? 132 : 102) + R() * 50,
      a,
      a0: a,
      off: side * (44 + 96 * R()) * SCALE,
      r: SCALE * (6.5 + 8 * R() * R() + (i % 3 ? 0 : 5)),
      up: (R() - 0.5) * 0.4,
      w: 26 + 30 * R(),
      s: R(),
    },
    other = {
      ...one,
      a: a + (i % 2 ? -1 : 1) * (0.45 + 0.6 * R()),
      r: one.r * (0.35 + 0.3 * R()),
      up: one.up + 0.3,
      s: R(),
    };
  return [one, other];
}).flat();

export const cords = () => {
  const { q, cam } = trip,
    out = [];
  if (q <= 0 || q > 0.97) return out;
  const { E, F, R: A, U } = cam;
  for (const s of strung) {
    const z = s.z - DEEP * q + 120;
    if (z < -60 || z > 1150) continue;
    const away = s.off * (1 + Math.max(0, 200 - z) / 130),
      x = away * 0.85 * Math.sin(s.a0),
      y = away * Math.cos(s.a0);
    out.push(...[0, 1, 2].map((i) => E[i] + F[i] * z + A[i] * x + U[i] * y), s.r, s.a, s.up, s.w, s.s);
  }
  return out;
};

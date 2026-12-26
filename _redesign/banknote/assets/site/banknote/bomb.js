/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's bomb: the ball, its cap and fuse, a crack, the spark, and the smoke afterwards.
import { TAU, rng } from './gl.js';
import { egg, pile, rope, spin } from './forms.js';

export const bomb = (R) => {
  const o = pile();
  egg(o, [0, 0, 0], R, { tone: 0.36 }, 44, 64);
  return o;
};
export const bombTop = (R, end) => {
  const o = pile(),
    d = [0.55, 0.83, 0],
    at = (r) => d.map((x) => x * R * r);
  spin(
    o,
    [
      [0, 0],
      [0, 0.33],
      [0.03, 0.36],
      [0.26, 0.36],
      [0.3, 0.32],
      [0.3, 0.24],
      [0.24, 0.22],
      [0.24, 0],
    ].map((p) => p.map((x) => x * R)),
    at(0.93),
    d,
    { tone: 0.55 },
    30,
  );
  rope(o, [at(1.2), [R * 0.86, R * 1.4, 4], [R * 1.02, R * 1.55, 0], end], R * 0.062, 40, 10, {
    tone: 0.62,
    k: 0.9,
  });
  return o;
};
export const crack = (R) => {
  const o = pile(),
    z = [
      [0.7, 0.52],
      [0.44, 0.4],
      [0.6, 0.31],
      [0.36, 0.13],
      [0.5, 0.04],
      [0.24, -0.16],
    ].map(([u, v]) =>
      [Math.sin(u) * Math.cos(v), Math.sin(v), Math.cos(u) * Math.cos(v)].map((x) => x * R * 1.012),
    );
  for (let i = 1; i < z.length; i++)
    rope(
      o,
      [z[i - 1], z[i]],
      (t) => R * 0.036 * (1.15 - 0.75 * Math.abs((i - 1 + t) / (z.length - 1) - 0.4)),
      4,
      6,
      { kind: 4 },
    );
  return o;
};
export const star = (r) => {
  const o = pile();
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3 + Math.PI / 6,
      x = Math.cos(a) * r,
      y = Math.sin(a) * r;
    rope(
      o,
      [
        [-x, -y, 0],
        [x, y, 0],
      ],
      (t) => r * 0.235 * Math.min(1, Math.sqrt(Math.max(0, Math.min(t, 1 - t) * 9))),
      16,
      12,
      { kind: 8 },
    );
  }
  return o;
};
export const puff = () => {
  const o = pile(),
    R = rng(5);
  for (let i = 0; i < 9; i++) {
    const a = R() * TAU,
      r = 0.55 * Math.sqrt(R());
    egg(
      o,
      [Math.cos(a) * r, Math.sin(a) * r, R() * 0.4 - 0.2],
      0.34 + R() * 0.3,
      { tone: 1.12, k: 60 },
      10,
      16,
    );
  }
  return o;
};

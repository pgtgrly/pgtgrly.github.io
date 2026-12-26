/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Things that glow: the bell of a jellyfish, and a fish.
import { TAU } from './gl.js';
import { pile, skin, egg } from './forms.js';

export const bell = (tone) => {
  const o = pile();
  skin(
    o,
    (u, v) => {
      const a = v * TAU,
        k = u < 0.72 ? u / 0.72 : 1 - ((u - 0.72) / 0.28) * 0.45,
        r = Math.sin(Math.min(1, k) * Math.PI * 0.5) ** 0.8 * (1 + 0.05 * Math.cos(a * 8) * k * k * k),
        y = Math.cos(k * Math.PI * 0.5) * 1.05 - (u > 0.72 ? -0.05 : 0) - 0.22 * k * k * k;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    },
    30,
    48,
    { kind: 7, tone, flip: true, k: 1 },
  );
  return o;
};
export const fish = (tone) => {
  const o = pile();
  egg(o, [0, 0, 0], [1, 0.4, 0.22], { kind: 7, tone }, 14, 16);
  const t = tone === 3 ? 1 : 3;
  skin(
    o,
    (u, v) => {
      const a = v * TAU,
        x = -0.86 - u * 0.62,
        w = 0.06 + 0.46 * u * u + 0.03;
      return [x + 0.16 * Math.abs(Math.cos(a)) * -1 * u, Math.cos(a) * w, Math.sin(a) * 0.03];
    },
    8,
    12,
    { kind: 7, tone: t },
  );
  skin(
    o,
    (u, v) => {
      const a = v * TAU;
      return [0.25 - u * 0.62 + Math.cos(a) * 0.22 * (1 - u), 0.32 + u * 0.34, Math.sin(a) * 0.02];
    },
    6,
    10,
    { kind: 7, tone: t },
  );
  egg(o, [0.66, 0.08, 0.15], 0.07, { kind: 7, tone: 2 }, 6, 8);
  return o;
};

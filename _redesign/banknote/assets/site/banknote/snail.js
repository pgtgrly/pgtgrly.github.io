/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A snail: one tube wound on itself, and what lives in it.
import { TAU, clamp, smooth } from './gl.js';
import { pile, skin, Ropes } from './forms.js';

export const shell = (r) => {
  const o = pile(),
    turns = 3.35,
    g = 0.3;
  skin(
    o,
    (u, v) => {
      const p = u * turns * TAU,
        R = r * Math.exp(((p - turns * TAU) * g) / 2.2),
        a = v * TAU,
        tube = R * 0.44,
        x = Math.cos(a) * tube,
        z = Math.sin(a) * tube * 1.15,
        d = R * 0.62 + x,
        q = -p + turns * TAU - 0.95;
      return [Math.cos(q) * d, Math.sin(q) * d, z + (r - R) * 0.42];
    },
    230,
    22,
    { tone: 1.02, k: 1, flip: true },
  );
  return o;
};
export class Snail extends Ropes {
  constructor(k) {
    super(3, 34, 14, [0, 0, 0]);
    this.k = k;
    for (let i = 0; i < this.v.length; i += 12) this.v[i + 9] = 1;
  }
  crawl(t) {
    const k = this.k;
    this.step(
      (a, u) =>
        a === 0
          ? [
              (-104 + u * 226) * k,
              (6 + 9 * Math.sin(u * 7 - t * 3) * (1 - u) * 0.5 + 58 * smooth(0.66, 1, u)) * k,
              0,
            ]
          : [
              (120 + (a - 1) * 9 + u * (22 + a * 9)) * k,
              (62 + u * (34 - a * 4) + 3 * Math.sin(t * 1.7 + a)) * k,
              (a - 1.5) * 14 * k,
            ],
      (a, u) =>
        a === 0
          ? k * (2 + 21 * Math.pow(Math.sin(Math.PI * clamp(u * 0.93 + 0.02)), 0.75))
          : k * (2.7 + 3.4 * smooth(0.86, 1, u) * (u > 0.985 ? 0.5 : 1)),
    );
    for (let i = 8; i < this.v.length; i += 12) {
      this.v[i] = 0;
      this.v[i + 1] = 0.96;
    }
    return this.v;
  }
}

/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a hand can do down here: throw an oat, strew salt, or startle whoever is there.
import { clamp, rng, smooth } from '../../kit/shape.js';
import { block } from '../mould/ground.js';
import { still } from '../page.js';
import { trip, toNet } from './trip.js';
import { under } from './lens.js';
import { FOREST } from './road.js';
import { throwOat } from './oats.js';
import * as bugs from './bugs.js';
import * as guide from './guide.js';
import { shake } from './wood.js';

const HEAPS = 5,
  GRAINS = 120,
  GRAIN = 3; // salt, among the small things: see things.glsl.js

export const dam = () =>
  block(
    trip.net,
    [],
    trip.salt.map((s) => [toNet(s.x), s.d, s.r]),
  );
export const melt = () => {
  const many = trip.salt.length;
  trip.salt = trip.salt.filter((s) => trip.t < s.end);
  if (many !== trip.salt.length) dam();
};
const strew = (x, d, far) => {
  const { salt, t } = trip;
  // A still plate gets the settled crystals on the very next print.
  const born = still ? t - 1.6 : t;
  salt.push({ x, d, r: clamp(far * 0.1, 26, 70), end: t + 14, born, seed: Math.random() });
  if (salt.length > HEAPS) salt.shift();
  dam();
};
export const give = (x, y, tool) => {
  if (guide.touch(x, y) || bugs.touch(x, y) || shake(x, y)) return;
  if (trip.d > FOREST) return;
  const p = under(x, y);
  if (!p) return;
  const far = Math.hypot(p[0] - trip.cam.E[0], p[1] - trip.d);
  if (tool === 'salt') strew(...p, far);
  else throwOat(...p, clamp(far * 0.055, 15, 40));
};
const there = (s) => smooth(0, 3, s.end - trip.t);
// for the ground, which stays clear of it: x, y, how wide, how much
export const heaps = () => {
  const out = new Float32Array(HEAPS * 4);
  trip.salt.forEach((s, i) => out.set([s.x, -s.d, s.r, smooth(0, 1.6, trip.t - s.born) * there(s)], i * 4));
  return out;
};
export const grains = () =>
  trip.salt.flatMap((s) => {
    const roll = rng((s.seed * 1e6) | 0),
      k = smooth(0, 0.3, trip.t - s.born) * there(s),
      out = [];
    for (let i = 0; i < GRAINS; i++) {
      const a = roll() * 6.283,
        q = Math.pow(roll(), 0.62),
        r = s.r * (0.042 + 0.062 * roll() * roll()) * k,
        z = (1 - q) * s.r * 0.46 * roll() * k,
        turn = [roll() - 0.5, roll() - 0.5, roll() * 0.8 + 0.3];
      out.push(
        s.x + Math.cos(a) * q * s.r * 0.9,
        Math.sin(a) * q * s.r * 0.9 - s.d,
        z + r * 0.5,
        r,
        ...turn,
        GRAIN,
      );
    }
    return out;
  });

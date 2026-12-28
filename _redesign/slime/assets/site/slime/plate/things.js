/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What lies about on the plate and is not alive, as the light wants it: x, y, size, turned, which, its own number, and two that depend.
import { clamp, mix, smooth } from '../../kit/shape.js';
import { still, small } from '../page.js';
import { NEVER } from '../mould/grid.js';
import { after } from '../../speller.js';
import { plate } from './plate.js';
import { cells, since, WAVE } from './comb.js';
import { dog } from './dog.js';
import { robot, inMug } from './robot.js';

const OAT = 0,
  SALT = 1,
  BOMB = 2,
  PENGUIN = 3;

const oats = (out, lo, hi) => {
  const { t, net } = plate;
  for (const o of plate.oats.concat(plate.given)) {
    if (o.air || o.y < lo || o.y > hi) continue;
    const landed = o.born === undefined ? 1 : smooth(0, 0.25, t - o.born),
      left = o.gone ? clamp(1 - (t - o.gone)) : 1,
      size = o.r * (1.5 - 0.5 * landed) * (o.loved ? 1.12 : 1) * left;
    out.push(
      o.x,
      o.y,
      size,
      o.seed * 6.28,
      OAT,
      o.seed * 9,
      o.eaten < NEVER ? smooth(0, 3, net.t - o.eaten) : 0,
      0,
    );
  }
  for (const s of plate.salt) out.push(s.x, s.y, s.r, 0, SALT, s.seed * 9, clamp((s.end - net.t) / 4), 0);
};
const bomb = (out, tops, lo, hi) => {
  const { bomb: b, net, t } = plate;
  if (!b || b.y < lo - 240 || b.y > hi + 240) return;
  const k = since(),
    seen = b.eaten < NEVER ? net.t - b.eaten : -1;
  if (b.place === 'carried') tops.push(b.x, b.y, dog.s * 0.3, -0.5 * dog.dir, BOMB, 1, 0, 0);
  if (b.place === 'down') {
    const fell = clamp((t - (b.fell ?? -1)) * 4),
      gulp = k >= 0 && k < 0.9 ? 1 + 0.13 * Math.sin(k * 11) * (1 - k / 0.9) : 1,
      lit = k < 0 ? (seen >= 0 ? smooth(0, 0.8, seen) : 0) : clamp(1 - k * 0.16);
    out.push(
      b.x,
      b.y,
      mix(dog.s * 0.3, b.r, fell) * gulp * (k > 8 ? clamp((9.5 - k) / 1.5) : 1),
      still ? 0 : 0.03 * Math.sin(t * 0.6),
      BOMB,
      1,
      lit,
      seen >= 0 ? smooth(0, 5, seen) : 0,
    );
  }
  if (k < 0) return;
  // the small ones in the cells
  for (const c of cells().full) {
    const e = k - c.d / WAVE - 0.5;
    if (e < 0 || k > c.end) continue;
    const hop = 1 + 0.18 * Math.sin(Math.min(e * 9, 9.42)) * Math.exp(-e * 2),
      swell = k > c.end - 0.35 ? 1 + (k - c.end + 0.35) * 0.9 : 1;
    out.push(
      c.x,
      c.y,
      (small ? 17 : 25) * smooth(0, 0.45, e) * hop * swell,
      (c.s - 0.5) * 0.8,
      BOMB,
      c.s * 9,
      k > c.end - 1.6 ? 1 : 0,
      0,
    );
  }
};
const penguin = (tops, lo, hi) => {
  const { guest: g, word, t } = plate;
  if (!g || !word || g.up < lo || g.up > hi) return;
  const all = word.many === after.length,
    hop = still ? 0 : Math.abs(Math.sin(t * (all ? 5 : 2))) * (all ? 9 : 4);
  tops.push(g.x, g.up - hop, g.r, still ? 0 : 0.06 * Math.sin(t * 2.1), PENGUIN, 1, all ? 1 : 0.25, 0);
};
// bits lie under the living part, tops over it
export const things = () => {
  const lo = plate.top - 60,
    hi = plate.top + plate.H + 60,
    bits = [],
    tops = [];
  oats(bits, lo, hi);
  bomb(bits, tops, lo, hi);
  penguin(tops, lo, hi);
  if (robot.s && robot.y > lo && robot.y - robot.s < hi)
    inMug().forEach(([x, y, r], i) => tops.push(x, y, r, i * 1.9, OAT, i * 3.1 + 1, 0, 0));
  const { air } = plate;
  if (air) tops.push(air.x, air.y, air.oat.r * air.z, air.spin, OAT, air.oat.seed * 9, 0, 0);
  return { bits, tops };
};

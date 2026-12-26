/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way Botch has just come, so that Fetch can come the same way: every leap, every ladder, a few steps later.
import { hero } from './stage.js';
const { hypot, max } = Math;

const AIR = new Set(['up', 'down', 'climb', 'swing']);
export const trail = { way: [], length: 0 };
let last = null;

export const forget = () => {
  trail.way.length = trail.length = 0;
  last = null;
};
export const mark = () => {
  const d = last ? hypot(hero.x - last.x, hero.y - last.y) : 0;
  if (d > 5) forget(); // he is somewhere else altogether
  if (last && d < 0.02) return;
  trail.length += d > 5 ? 0 : d;
  last = { s: trail.length, x: hero.x, y: hero.y, z: hero.z, pose: hero.pose, air: AIR.has(hero.pose) };
  trail.way.push(last);
  while (trail.way.length > 2 && trail.way[1].s < trail.length - 9) trail.way.shift();
};
const index = (s) => {
  const w = trail.way;
  let i = w.length - 1;
  while (i > 0 && w[i].s > s) i--;
  return i;
};
// where that was, s along the way
export const along = (s) => {
  const w = trail.way,
    i = index(s),
    a = w[i],
    b = w[i + 1] ?? a;
  if (!a) return null;
  const k = b.s > a.s ? (s - a.s) / (b.s - a.s) : 0;
  return { ...a, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
};
// the nearest place to stop that is not in the middle of a leap: s, or a little further on
export const footing = (s) => {
  const w = trail.way;
  let i = max(0, index(s));
  if (!w[i]?.air) return s;
  while (i < w.length - 1 && w[i].air) i++;
  return w[i].s;
};

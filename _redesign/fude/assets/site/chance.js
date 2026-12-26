/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Chance and soft noise, the same on every visit.
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const dice = (seed) => {
  let s = (seed * 2654435761) >>> 0 || 1;
  const roll = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  roll.in = (a, b) => a + (b - a) * roll();
  roll.pick = (list) => list[Math.floor(roll() * list.length)];
  return roll;
};
const at = (x, y, z) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
};
const ease = (t) => t * t * (3 - 2 * t);
// soft noise between -1 and 1
export function noise(x, y = 0, z = 0) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const k = Math.floor(z);
  const u = ease(x - i);
  const v = ease(y - j);
  const w = ease(z - k);
  const side = (kk) =>
    mix(mix(at(i, j, kk), at(i + 1, j, kk), u), mix(at(i, j + 1, kk), at(i + 1, j + 1, kk), u), v);
  return mix(side(k), side(k + 1), w);
}

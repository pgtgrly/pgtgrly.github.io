/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small sums that everybody here needs.
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (v) => ((v = clamp(v)), v * v * (3 - 2 * v));
// quick at first, and it settles
export const land = (v) => 1 - (1 - clamp(v)) ** 3;
// a jump: how high `t` seconds after the feet have left, with a short one after it
export function jump(t, high, long = 0.42) {
  if (t < 0 || t > long * 1.5) return 0;
  const q = t < long ? t / long : (t - long) / (long * 0.5);
  return 4 * q * (1 - q) * (t < long ? high : high * 0.14);
}
// somebody who has eyes shuts them now and then
export function blink(time, seed = 0) {
  const t = (time + seed * 1.7) % 3.9;
  return t < 0.16 ? Math.sin((t / 0.16) * Math.PI) : 0;
}

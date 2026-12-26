/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What kind of visit this is: how large the window, a finger or a mouse, whether things may move.
const Q = new URLSearchParams(location.search);
export const root = document.documentElement;
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const still = Q.has('still');
export const pinned = Q.has('u') ? Number(Q.get('u')) : null;
export const warm = Number(Q.get('warm') ?? 20);
export const touch = matchMedia('(pointer: coarse)').matches;
export const inner = document.body.classList.contains('inner');
export const canvas = document.querySelector('canvas.wall');
export const stops = [...document.querySelectorAll('.stop')];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

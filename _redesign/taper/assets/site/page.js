/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every part needs to know about the page it is on.
export const root = document.documentElement;
export const query = new URLSearchParams(location.search);
export const pinned = query.has('u') ? +query.get('u') : null; // a photographer holds the page at one place
export const still = query.has('still');
const less = matchMedia('(prefers-reduced-motion: reduce)');
export const calm = () => still || less.matches;
export const $ = (what, from = document) => from.querySelector(what);
export const $$ = (what, from = document) => [...from.querySelectorAll(what)];
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const ease = (from, to, dt, rate) => to + (from - to) * Math.exp(-dt * rate); // the same on a slow machine and a fast one

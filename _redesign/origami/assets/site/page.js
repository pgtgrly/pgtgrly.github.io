/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every module needs to know about the page, and a little arithmetic.
export const root = document.documentElement,
  query = new URLSearchParams(location.search),
  canvas = document.querySelector('.table'),
  $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)];

export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  pinned = query.has('u'), // for pictures: the page stays where it was put
  still = query.has('still'),
  quiet = calm || still || pinned;

export const TAU = Math.PI * 2,
  RAD = Math.PI / 180,
  clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  mix = (a, b, t) => a + (b - a) * t,
  // 0 before a, 1 after b, and soft at both ends
  ss = (a, b, v) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  },
  // how much of the way something has gone after d seconds, when it hurries k times a second
  ease = (k, d) => 1 - Math.exp(-d * k);

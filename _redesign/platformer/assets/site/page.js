/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What never changes during a visit: the page, its canvas, and how the visitor wants it to behave.
export const root = document.documentElement,
  canvas = document.querySelector('.world'),
  band = canvas.hasAttribute('data-band'),
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || q.has('still'),
  touch = matchMedia('(hover: none)').matches,
  TILT = 0.27; // how far the camera leans back over the desk
// a picture of one place, asked for in the address, is the only time the page does not follow the scrolling
export const pinned = { at: q.has('u') ? +q.get('u') : null };
export const smooth = (k) => k * k * (3 - 2 * k);

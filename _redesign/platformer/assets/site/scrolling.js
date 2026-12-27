/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the page has been scrolled to, in parts of the level, and the way there.
import { dwell } from './dwell.js';
import { clamp, mix } from './kit/shape.js';
import { band, still, smooth } from './page.js';
import { N, G } from './stage.js';
import { H } from './view.js';
const { abs } = Math;

/* where the page has been scrolled to, in zones */
export const stepOf = () => H * 1.3,
  where = () => (band ? 0 : clamp(scrollY / stepOf(), 0, N - 1));
// when the scrolling has stopped between two parts, the picture comes to rest on the nearer one
const seen = { y: 0, t: 0 };
export const goal = () => {
  if (seen.y !== scrollY) Object.assign(seen, { y: scrollY, t: G.time });
  const f = where();
  return G.time - seen.t > 0.28 ? Math.round(f) : dwell(f, 0.27);
};
let gl0 = 0;
export const glide = (i) => {
  cancelAnimationFrame(gl0);
  const a = scrollY,
    y = i * stepOf(),
    T0 = performance.now(),
    D1 = still ? 1 : 900 + (260 * abs(y - a)) / stepOf();
  const g = (n) => {
    const k = clamp((n - T0) / D1);
    scrollTo({ top: mix(a, y, smooth(k)), behavior: 'instant' });
    if (k < 1) gl0 = requestAnimationFrame(g);
  };
  gl0 = requestAnimationFrame(g);
};

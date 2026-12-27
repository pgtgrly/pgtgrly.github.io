/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the page has been scrolled to, in parts of the level, and the way there.
import { clamp, mix } from './kit/shape.js';
import { band, still, smooth } from './page.js';
import { Z, N, hero, G } from './stage.js';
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
  return G.time - seen.t > 0.5 && G.A.mode === 'auto' ? Math.round(f) : f;
};
// while you play, the page scrolls along with you
const fOf = (x) => {
  for (let i = 0; i < N - 1; i++) {
    const a = Z[i],
      b = Z[i + 1],
      l = a.cx + a.bw * 0.36,
      r = b.cx - b.bw * 0.36;
    if (x < l) return i;
    if (x < r) return i + (x - l) / (r - l);
  }
  return N - 1;
};
export const follow = () => {
  // somebody has scrolled by other means, with the scroll bar or the page keys: then it plays itself again
  if (G.own != null && abs(scrollY - G.own) > 40) {
    G.A.last = -99;
    return;
  }
  const y = fOf(hero.x) * stepOf();
  if (abs(y - scrollY) > 1) scrollTo({ top: y, behavior: 'instant' });
  G.own = scrollY;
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

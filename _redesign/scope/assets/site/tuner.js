/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Which channel is on, and the way from one to the next.
import { state } from './state.js';
import { N } from './box.js';
import { band, reduced, root } from './page.js';
import { clamp, mix } from './kit/shape.js';

state.idle = 0;
state.lastY = -1;
state.touching = false;
addEventListener(
  'touchstart',
  () => {
    state.touching = true;
  },
  { passive: true },
);
for (const e of ['touchend', 'touchcancel'])
  addEventListener(
    e,
    (ev) => {
      state.touching = ev.touches.length > 0;
      state.idle = 0;
    },
    { passive: true },
  );
// whatever stops the page between two channels, the tuner clicks into the nearer one
export const settleDown = (dt) => {
  if (scrollY !== state.lastY || state.touching) {
    state.lastY = scrollY;
    state.idle = 0;
    return;
  }
  state.idle += dt;
  const v = scrollY / step();
  if (state.idle > 0.3 && Math.abs(v - Math.round(v)) > 0.004 && Math.round(v) < N) {
    state.idle = 0;
    go(Math.round(v));
  }
};
export const step = () => {
  const a = document.querySelectorAll('.ch');
  return a[1] ? a[1].offsetTop - a[0].offsetTop : innerHeight;
};
export const where = () => {
  const v = state.pin ?? scrollY / step();
  return band ? 0 : clamp(reduced && state.pin == null ? Math.round(v) : v, 0, N - 1);
};
state.shown = 0;
export const go = (i) => {
  i = clamp(i, 0, N - 1);
  const y = i * step();
  if (reduced) return scrollTo(0, y);
  cancelAnimationFrame(state.gl0);
  const a = scrollY,
    t0 = performance.now();
  root.classList.add('free');
  const f = (n) => {
    const k = clamp((n - t0) / 850);
    scrollTo({ top: mix(a, y, k * k * (3 - 2 * k)), behavior: 'instant' });
    if (k < 1) state.gl0 = requestAnimationFrame(f);
    else setTimeout(() => root.classList.remove('free'), 60);
  };
  state.gl0 = requestAnimationFrame(f);
};
state.gl0 = 0;

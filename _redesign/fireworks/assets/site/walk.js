/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How far down the programme you are, and the way to another part of it.
import { state } from './state.js';
import { clamp, mix } from './kit/shape.js';
import { root, band, reduced, fixed, show, words, N, stops } from './page.js';

export const step = () => {
    const a = document.querySelectorAll('.cue');
    return a[1] ? a[1].offsetTop - a[0].offsetTop : innerHeight;
  },
  where = () => (band ? 0 : clamp(state.pin ?? scrollY / step(), 0, N - 1));
export const settle = (dt) => {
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
export function turn(i) {
  state.cur = i;
  words.forEach((e, k) => e.classList.toggle('here', k === i));
  stops.forEach((e, k) =>
    k === i ? e.setAttribute('aria-current', 'step') : e.removeAttribute('aria-current'),
  );
  if (fixed) show.enter(i);
}

let gl0 = 0;
export const go = (i) => {
  i = clamp(i, 0, N - 1);
  const y = i * step();
  if (reduced) return scrollTo(0, y);
  cancelAnimationFrame(gl0);
  const a = scrollY,
    t0 = performance.now();
  root.classList.add('free');
  const f = (n) => {
    const k = clamp((n - t0) / 700);
    scrollTo({ top: mix(a, y, k * k * (3 - 2 * k)), behavior: 'instant' });
    if (k < 1) gl0 = requestAnimationFrame(f);
    else setTimeout(() => root.classList.remove('free'), 60);
  };
  gl0 = requestAnimationFrame(f);
};

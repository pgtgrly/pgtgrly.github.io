/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tap makes a small ripple. The page stays free to scroll across the ball.
import { state } from './state.js';
import { hypot, abs } from './insideout.js';
import { canvas, band, leaves, live, sound, note, W, H, readAt, short, dentTo } from './ball.js';
import { face } from './step.js';

/* pointer */
const ray = (e) => {
    const b = canvas.getBoundingClientRect();
    return [
      (e.clientX - b.left - (W / 2) * (1 + state.seen.side)) / state.seen.r,
      -(e.clientY - b.top - (H / 2) * (1 - state.seen.up)) / state.seen.r,
    ];
  },
  free = (e) => !e.target.closest('a, button, input, .top, .knobs');
if (!band && live) {
  addEventListener('click', (e) => {
    if (!free(e) || !state.seen || e.target.closest('.leaf p, .leaf h2, .leaf h3, .leaf li')) return;
    const p = ray(e);
    if (hypot(...p) > 1.2) return;
    dentTo[0] = p[0];
    dentTo[1] = p[1];
    dentTo[2] = 0.15;
    state.idle = 0;
    state.dwob += 4;
    sound.poke(face().kind);
    clearTimeout(ray.rest);
    ray.rest = setTimeout(() => {
      dentTo[2] = 0;
    }, 110);
  });
}
addEventListener('focusin', (e) => {
  const i = leaves.findIndex((l) => l.contains(e.target));
  if (i >= 0 && (short || abs(state.u - i) > 0.05) && !band)
    scrollTo({ top: readAt(i, e.target), behavior: 'instant' });
});
export const say = (s) => {
  if (note) {
    note.textContent = s;
    clearTimeout(say.t);
    say.t = setTimeout(() => {
      note.textContent = '';
    }, 9000);
  }
};

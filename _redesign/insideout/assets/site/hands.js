/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a finger does: pushing, dragging, reaching inside, sewing, and what is said about it.
import { state } from './state.js';
import { hypot, abs, clamp, mix } from './insideout.js';
import { canvas, band, leaves, live, sound, note, W, H, R, tops, spin, dspin, dentTo, at_ } from './ball.js';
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
  addEventListener('pointerdown', (e) => {
    if (e.button || !free(e)) return;
    const p = ray(e);
    if (hypot(...p) > 1.25 && !state.insideTo) return;
    if (e.pointerType === 'mouse' && e.target.closest('.leaf p, .leaf h2, .leaf h3, .leaf li')) return;
    state.down = { x: e.clientX, y: e.clientY, tap: true, id: e.pointerId };
    dentTo[0] = p[0];
    dentTo[1] = p[1];
    dentTo[2] = 0.2;
    state.idle = 0;
    sound.poke(face().kind);
  });
  addEventListener(
    'pointermove',
    (e) => {
      const p = ray(e);
      if (e.pointerType === 'mouse') {
        at_[0] = clamp((e.clientX / W) * 2 - 1, -1, 1);
        at_[1] = clamp(1 - (e.clientY / H) * 2, -1, 1);
      }
      if (state.down && e.pointerId === state.down.id) {
        const dx = e.clientX - state.down.x,
          dy = e.clientY - state.down.y;
        if (state.down.tap && hypot(dx, dy) < 5) return;
        state.down.tap = false;
        state.down.x = e.clientX;
        state.down.y = e.clientY;
        state.idle = 0;
        if (state.insideTo) {
          state.look[1] -= dx * 0.005;
          state.look[0] = clamp(state.look[0] + dy * 0.004, -1.3, 1.3);
          return;
        }
        spin[1] += dx / R;
        dspin[1] = mix(dspin[1], (dx / R) * 60, 0.4);
        if (e.pointerType === 'mouse') {
          spin[0] = clamp(spin[0] + dy / R, -1.3, 1.3);
          dspin[0] = mix(dspin[0], (dy / R) * 60, 0.4);
        }
        dentTo[2] = 0.06;
      } else if (e.pointerType === 'mouse') {
        const r = hypot(...p);
        dentTo[0] = p[0];
        dentTo[1] = p[1];
        dentTo[2] = r < 1.02 && r > 0.74 ? 0.05 : 0;
      }
    },
    { passive: true },
  );
  const up = () => {
    if (!state.down) return;
    if (state.down.tap) {
      state.dwob += 4;
    }
    state.down = null;
    state.idle = 0;
    dentTo[2] = 0;
  };
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  addEventListener('blur', up);
}
addEventListener('focusin', (e) => {
  const i = leaves.findIndex((l) => l.contains(e.target));
  if (i >= 0 && abs(state.u - i) > 0.05 && !band)
    scrollTo({ top: tops[i] + (i ? 1 : 0), behavior: 'instant' });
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

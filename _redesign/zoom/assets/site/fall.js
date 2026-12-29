/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fall itself: scrolling, the return to the first page, and one step of time.
import { state } from './state.js';
import { clamp, smooth } from './kit/shape.js';
import { band, pinned0, calm, N, $, stops } from './zoom.js';
import { live } from './board.js';
import { tone } from './noises.js';
import { wake } from './scene.js';

/* scrolling is falling. There is a long page under the picture, and its end is its beginning */
let step = 1;
state.pin = pinned0;
const ease = (q) => {
  const g = Math.floor(q),
    f = q - g;
  return g + smooth(0.3, 0.7, f);
};
// Let a long caption run through the frame in the ordinary page scroll.
// Its picture moves by the very same amount so the ink stays on the rungs.
export function place() {
  if (band) return;
  step = innerHeight * 1.22;
  let y = 0;
  const foot = innerHeight - $('.return').getBoundingClientRect().top + 14;
  state.rows = Array.from({ length: N + 1 }, (_, i) => {
    const s = stops.find((s) => +s.dataset.stop === i),
      text = s?.querySelector('.copy');
    const b = text?.getBoundingClientRect();
    const head = 58,
      reserve = i === 6 ? foot : 61;
    let start = 0,
      more = 0;
    if (b && i !== 4) {
      start = Math.max(0, head - b.top);
      const bottom = Math.max(0, b.bottom + reserve + start - innerHeight);
      const shift = i === 0 ? 0 : Math.min(bottom, Math.max(0, b.top - head));
      start -= shift;
      more = Math.max(0, Math.ceil(bottom - shift));
      for (const a of s.querySelectorAll('a,button')) {
        const r = a.getBoundingClientRect();
        a._seat = clamp((r.top + r.bottom) / 2 + start - (head + innerHeight - reserve) / 2, 0, more);
      }
    }
    const row = { y, start, more };
    y += step + more;
    return row;
  });
  $('.tail').style.height = state.rows[N].y + innerHeight + 'px';
}
export const yFor = (f) => {
  const i = clamp(Math.floor(f), 0, N),
    row = state.rows[i];
  return row.y + (f === i ? 0 : row.more + (f - i) * step);
};
export const q = (at = scrollY) => {
  if (state.pin != null) return state.pin;
  const y = Math.max(0, at);
  for (let i = 0; i < N; i++) {
    const row = state.rows[i];
    if (y < state.rows[i + 1].y) return state.off + i + clamp((y - row.y - row.more) / step);
  }
  return state.off + N;
};
export function visit(i, target) {
  if (!state.ready || state.pin != null) return;
  scrollTo({ top: yFor(i) + (target?._seat || 0), behavior: 'instant' });
  state.z = ease(q());
  state.lastY = scrollY;
  wake();
}
export const spin = () => {
  const end = state.rows[N].y;
  if (scrollY >= end - 1) {
    scrollTo({ top: 0, behavior: 'instant' });
    state.off += N;
  }
}; // the same place, one round deeper
export const advance = (dt, elapsed = dt) => {
  live(dt);
  if (band) {
    state.z = (+band.dataset.level || 0) + (calm ? 0 : 0.1 + 0.1 * Math.sin(state.t * 0.07));
    return;
  }
  if (state.pin != null) {
    state.z = state.pin;
    return;
  }
  const goal = ease(q());
  if (calm) {
    state.z = Math.round(goal);
    return;
  }
  const was = state.z;
  // The camera catches up to the reader on the wall clock. Limit the integration step
  // for the small moving props separately, so a slow frame does not add scroll lag.
  state.z += (goal - state.z) * (1 - Math.exp(-elapsed * 17));
  if (Math.abs(goal - state.z) < 0.0015 || Math.abs(goal - state.z) > 1.3) state.z = goal;
  const v = Math.abs(state.z - was) / Math.max(elapsed, 0.001);
  state.rush += (clamp((v - 0.55) * 0.9) - state.rush) * Math.min(1, dt * 8);
  if (Math.abs(state.z) > 700) {
    const k = Math.trunc(state.z / 35) * 35;
    state.z -= k;
    state.off -= k;
  }
  tone(v);
};

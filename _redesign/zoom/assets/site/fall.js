/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fall itself: scrolling, holding still, the spin, and one step of time.
import { state } from './state.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { band, pinned0, still, calm, N, $ } from './zoom.js';
import { bomb, live } from './board.js';
import { tone } from './noises.js';
import { wake } from './scene.js';

/* scrolling is falling. There is a long page under the picture, and its end is its beginning */
export let step = 1,
  goal = 0,
  hold = 0;
state.pin = pinned0;
const ease = (q) => {
  const g = Math.floor(q),
    f = q - g;
  return g + mix(f, smooth(0.06, 0.94, f), 0.82);
};
export const place = () => {
    if (band) return;
    step = innerHeight * 1.5;
    $('.tail').style.height = step * N + innerHeight + 'px';
  },
  q = () => (state.pin != null ? state.pin : scrollY / step + state.off);
export const travel = (i) => {
    const now = q();
    let d = i - (((now % N) + N) % N);
    if (d > N / 2) d -= N;
    if (d < -N / 2) d += N;
    return now + d;
  },
  visit = (i) => {
    state.off += travel(i) - q();
    goal = q();
    if (calm || Math.abs(ease(goal) - state.z) > 1.4) state.z = ease(goal);
    state.idle = 0;
    wake();
  };
export const spin = () => {
  const end = step * N;
  if (scrollY >= end - 1) {
    scrollTo({ top: Math.max(1, scrollY - end), behavior: 'instant' });
    state.off += N;
  }
}; // the same place, one round deeper
export const advance = (dt) => {
  live(dt);
  if (band) {
    state.z = (+band.dataset.level || 0) + (calm ? 0 : 0.1 + 0.1 * Math.sin(state.t * 0.07));
    return;
  }
  if (state.pin != null || still) {
    state.z = state.pin ?? 0;
    return;
  }
  goal = ease(q());
  if (calm) {
    state.z = Math.round(goal);
    return;
  }
  state.idle += dt;
  const was = state.z;
  const busy =
    document.activeElement?.closest?.('.stop') ||
    (matchMedia('(hover: hover)').matches && document.querySelector('.stop.on .copy:hover')) ||
    String(getSelection());
  if (state.held) {
    hold = Math.min(1, hold + dt * 0.7);
    state.off += dt * 0.55 * hold * state.held.way;
    state.idle = 0;
  } else {
    if (hold > 0) {
      state.off += dt * 0.55 * hold * (bomb.way || 1);
      hold = Math.max(0, hold - dt * 1.3);
    }
    if (state.idle > 5 && !busy) {
      const f = Math.abs(q() - Math.round(q()));
      state.off += dt * mix(0.012, 0.085, smooth(0.03, 0.3, f)) * smooth(5, 9, state.idle);
    }
  }
  goal = ease(q());
  state.z += (goal - state.z) * (1 - Math.exp(-dt * 6));
  if (Math.abs(goal - state.z) < 1e-5) state.z = goal;
  const v = Math.abs(state.z - was) / Math.max(dt, 0.001);
  state.rush += (clamp((v - 0.55) * 0.9) - state.rush) * Math.min(1, dt * 8);
  if (Math.abs(state.z) > 700) {
    const k = Math.trunc(state.z / 35) * 35;
    state.z -= k;
    state.off -= k;
  }
  tone(v);
};

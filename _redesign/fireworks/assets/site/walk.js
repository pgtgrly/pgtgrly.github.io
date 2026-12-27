/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How far down the programme you are, and the way to another part of it.
import { state } from './state.js';
import { clamp } from './kit/shape.js';
import { band, fixed, show, words, N, stops } from './page.js';

// A tall programme may take more than a screen. Let it scroll all the way
// to its last link before the camera moves on to the next display.
const cues = [...document.querySelectorAll('.cue')];
export const start = (i) => cues[i]?.offsetTop || 0;
export function where() {
  if (band) return 0;
  if (state.pin != null) return state.pin;
  const y = scrollY;
  for (let i = 1; i < N; i++) {
    const next = start(i);
    if (next > y) {
      const span = Math.min(innerHeight, next - start(i - 1));
      return i - clamp((next - y) / Math.max(1, span));
    }
  }
  return N - 1;
}
export function turn(i) {
  state.cur = i;
  words.forEach((e, k) => e.classList.toggle('here', k === i));
  stops.forEach((e, k) =>
    k === i ? e.setAttribute('aria-current', 'step') : e.removeAttribute('aria-current'),
  );
  if (fixed) show.enter(i);
}

export const go = (i) => scrollTo({ top: start(clamp(i, 0, N - 1)), behavior: fixed ? 'instant' : 'smooth' });

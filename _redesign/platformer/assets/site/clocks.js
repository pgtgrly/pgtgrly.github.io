/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Time: every frame, and as many small steps as it takes. Slow machines get a smaller picture.
import { state } from './state.js';
import { clamp } from './kit/shape.js';
import { band } from './page.js';
import { look } from './stage.js';
import { H, fit } from './view.js';
import { tick } from './moment.js';
const { max, min } = Math;

/* clocks */
let slow = 0;
const adapt = (raw) => {
    if (raw > 1.5 || document.hidden || window.loading?.walking) return;
    raw = min(raw, 0.5);
    slow = raw > 1 / 38 ? slow + raw : max(0, slow - raw * 0.5);
    if (slow > 1.4 && look.scale > 0.5) {
      slow = -1;
      look.scale = max(0.5, look.scale * 0.82);
      if (look.scale < 0.75) look.samples = min(look.samples, 2);
      fit();
    }
  },
  seenBand = () => !(band && scrollY > H + 40);
let pending = 0;
export function play() {
  if (!pending && !document.hidden && seenBand()) pending = requestAnimationFrame(frame);
}
function frame(now) {
  pending = 0;
  if (document.hidden || !seenBand()) return;
  const raw = Math.max(0, now - state.last) / 1000;
  state.last = now;
  if (seenBand()) {
    adapt(raw); // before the picture: a new size empties the canvas
    let dt = clamp(raw, 0.001, 0.1);
    while (dt > 0.034) {
      tick(0.034, false);
      dt -= 0.034;
    }
    tick(max(dt, 0.001));
  }
  play();
}
export const liveClock = () => {
  play();
  function resume() {
    if (document.hidden || !seenBand()) {
      cancelAnimationFrame(pending);
      pending = 0;
      return;
    }
    if (!pending) state.last = performance.now();
    play();
  }
  if (band) addEventListener('scroll', resume, { passive: true });
  document.addEventListener('visibilitychange', resume);
};
export const run = (n) => {
    for (let i = 0; i < n; i++) tick(0.05, i === n - 1);
  },
  settle = () => run(1);
export const later = () => {
  cancelAnimationFrame(state.queued);
  state.queued = requestAnimationFrame(() => run(2));
};

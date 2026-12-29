/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The scope as a whole: it starts, it runs, and every frame it asks the beam for one more trip.
import { bookmark } from './reader.js';
import { whileVisible } from './visible.js';
import { tick } from './moment.js';
import { sheets, tube, phone, S, w, knob } from './box.js';
import { state } from './state.js';
import { band, canvas, still, q, root, live, signal } from './page.js';
import { clamp } from './kit/shape.js';
import { fit } from './plan.js';
import { where } from './tuner.js';
import { set } from './dials.js';
import { light, ring } from './touch.js';
import { loaded } from './faces.js';
import { sound } from './noise.js';

// A lost context leaves a functioning print in the same channel.
const flat = () => {
  if (signal.aborted) return;
  const section = state.ready && sheets[state.current];
  state.ready = false;
  live.abort();
  cancelAnimationFrame(state.queued);
  sound.set(false, { save: false });
  root.classList.remove('js', 'ready', 'lit');
  root.style.removeProperty('--exits-side');
  for (const sheet of sheets) sheet.removeAttribute('style');
  if (section)
    (section.querySelector('.apps') ?? section).scrollIntoView({ behavior: 'instant', block: 'center' });
};
canvas.addEventListener('webglcontextlost', flat, { once: true });
export const run = (n) => {
  if (!state.ready) return;
  for (let i = 0; i < n; i++) tick(0.05, i < n - 1, 0.05, still && state.pin == null && i < n - 2);
};
for (const el of sheets) {
  const W0 = document.createTreeWalker(el, NodeFilter.SHOW_TEXT),
    Q = [];
  while (W0.nextNode()) if (W0.currentNode.data.trim()) Q.push(W0.currentNode);
  for (const n of Q) {
    const s = document.createElement('span');
    s.className = 'pr';
    n.replaceWith(s);
    s.append(n);
  }
}
state.last = 0;
state.slow = 0;
const adapt = (raw) => {
  if (raw > 1.5 || document.hidden) return;
  raw = Math.min(raw, 0.5);
  state.slow = raw > 1 / 38 ? state.slow + raw : Math.max(0, state.slow - raw * 0.5);
  if (state.slow > 1.6 && tube.look.scale > 0.6) {
    state.slow = -1;
    tube.look.scale = Math.max(0.6, tube.look.scale * 0.84);
    if (tube.look.scale < 0.75) tube.look.samples = 2;
    tube.size(state.W, state.H, Math.min(devicePixelRatio, phone ? 2 : 1.6));
  }
};
const frame = (now) => {
  const raw = Math.max(0, now - state.last) / 1000;
  state.last = now;
  if (!(band && scrollY > state.H + 40)) {
    if (state.warmup < 1) state.warmup = Math.min(1, state.warmup + clamp(raw - 0.05, 0, 0.4) / 0.9);
    adapt(raw); // before the picture: a new size empties the canvas
    tick(Math.min(0.08, raw), false, Math.min(0.4, raw));
  }
};

await loaded; // the words are laid out in the beam's own letters
if (signal.aborted) throw signal.reason;
fit(true);
if (state.pin == null) {
  await Promise.all([tube.look.warm(tube.scene, tube.cam), tube.look.warm(tube.beamS, tube.look.qc)]);
}
if (signal.aborted) throw signal.reason;
const restore = band ? null : bookmark('.ch');
root.classList.add('js');
fit();
restore?.((_, section) => scrollTo({ top: section.offsetTop, behavior: 'instant' }));
state.ready = true;
if (still || state.pin != null) S.forEach((s) => (s.hit = 0));
if (state.pin != null) {
  state.shown = state.pin;
  run(+(q.get('warm') || 40));
  root.classList.add('lit');
  window.photograph = (v, n = 20) => {
    state.pin = state.shown = clamp(v, 0, S.length - 1);
    if (!band)
      scrollTo({ top: document.querySelectorAll('.ch')[state.pin]?.offsetTop || 0, behavior: 'instant' });
    run(n);
    return [tube.look.tris, tube.look.calls];
  };
  document.title += ' ready';
} else if (still) {
  state.shown = where();
  // An article has one steady trace and no channel change to animate.
  if (band) tick(1.5);
  else run(30);
  root.classList.add('lit');
  if (!band)
    addEventListener(
      'scroll',
      () => {
        cancelAnimationFrame(state.queued);
        state.queued = requestAnimationFrame(() => run(12));
      },
      { passive: true, signal },
    );
} else {
  state.shown = where();
  tick(0.016);
  root.classList.add('lit');
  state.last = performance.now();
  whileVisible(frame, {
    signal,
    target: band ? canvas : null,
    resume(time) {
      state.last = time;
    },
  });
}
window.world = { run, S, w, knob, set, light, tube, sound };
root.classList.add('ready');
addEventListener(
  'resize',
  () => {
    const keep =
      state.pin == null && !band && state.W !== canvas.clientWidth && sheets[state.current]?.parentElement;
    if (!fit()) return;
    if (keep) scrollTo({ top: keep.offsetTop, behavior: 'instant' });
    // A ring laid out in the previous orientation can end up off
    // the tube. Keyboard focus belongs to the new reading position.
    ring(document.activeElement?.matches(':focus-visible') ? document.activeElement : null);
    if (still || state.pin != null) run(band ? 1 : 12);
    else tick(0.001);
  },
  { signal },
);
document.addEventListener(
  'visibilitychange',
  () => {
    state.last = performance.now();
  },
  { signal },
);

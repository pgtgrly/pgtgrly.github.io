/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The strip at the top of the blog, a post and the page that is not there. It rests when it is out of sight.
import { World, STEP } from './world.js';
const c = document.querySelector('canvas.pour'),
  root = document.documentElement,
  STILL =
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    new URLSearchParams(location.search).has('still');
const LEVELS = [1, 0.8, 0.62, 0.48, 0.36];
let level = 1,
  sum = 0,
  n = 0,
  w,
  st,
  last = 0,
  W,
  H;
const size = () => {
  const a = c.clientWidth,
    b = c.clientHeight;
  if (!a || !b) return false;
  if (a !== W || b !== H) {
    W = a;
    H = b;
    w.size(a, b, STILL ? 1 : LEVELS[level]);
    return 2;
  }
  return 1;
};
function frame(now) {
  requestAnimationFrame(frame);
  const ms = Math.max(0, now - last);
  last = now;
  if (document.hidden || scrollY > c.clientHeight || !size()) return;
  if (!st.ready) {
    st.measure(8);
    if (st.ready) for (let i = 0; i < 100; i++) st.step(STEP);
    return;
  }
  w.acc = Math.min(w.acc + Math.min(ms, 50) / 1000, STEP * 3);
  while (w.acc >= STEP) {
    w.tick(STEP);
    w.acc -= STEP;
  }
  w.eye[0] += (w.look[0] * 0.1 - w.eye[0]) * 0.04;
  w.draw();
  root.classList.add('lit');
  if (ms < 1500) {
    sum += ms;
    if (++n > 12) {
      if (sum / n > 32 && level < 4) w.size(W, H, LEVELS[++level]);
      sum = n = 0;
    }
  }
}
try {
  w = new World(c);
  w.shape = c.dataset.word ? 'word' : 'wide';
  w.size(c.clientWidth || 2, c.clientHeight || 2, 0.8);
  w.programs('band');
  while (!w.compiled) await new Promise((r) => setTimeout(r, 40));
  st = w.go('band');
  if (STILL) {
    st.measure(1e6);
    for (let i = 0; i < 620; i++) st.step(STEP);
    const go = () => {
      if (size()) {
        w.draw();
        root.classList.add('lit');
      }
    };
    go();
    addEventListener('resize', go);
  } else {
    addEventListener(
      'pointermove',
      (e) => {
        const r = c.getBoundingClientRect(),
          y = e.clientY - r.top;
        w.look = [(e.clientX / innerWidth) * 2 - 1, 0];
        w.pointer = y < r.height && !e.target.closest('a') ? [e.clientX - r.left, y] : null;
      },
      { passive: true },
    );
    addEventListener(
      'pointerdown',
      (e) => {
        if (w.pointer && !e.button) w.press(true);
      },
      { passive: true },
    );
    for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, () => w.press(false));
    last = performance.now();
    requestAnimationFrame(frame);
  }
  window.world = { w };
} catch (e) {
  console.info('The strip at the top could not start.', e);
}

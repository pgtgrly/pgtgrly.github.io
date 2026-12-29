/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One line of flour. Scrolling lets it run on: it leaves the last G of the name, goes round everything there is to read, and by
// morning it has gone round all of it. The window is the eye of whoever is looking; words lie still on the stone when it holds still.
import { bookmark } from './reader.js';
import { whileVisible } from './visible.js';
import { phone, look, scene, eye } from './stage.js';
import { layout } from './line/layout.js';
import { live } from './live.js';
import { pace } from './pace.js';
import { tick, draw, poke } from './tick.js';
import { clamp, pin, quiet, root, still } from './page.js';
import { WAY, goTo, yOf, uOf } from './way.js';
import { pourLine, line } from './line/line.js';

function frame(t) {
  if (!live.W) {
    live.last = t;
    return;
  }
  const ms = Math.max(0, t - live.last);
  live.last = t;
  pace(ms);
  tick(clamp(ms / 1000, 0, 0.05), Math.min(ms / 1000, 0.5));
  draw();
}
// a link inside words that are not on show brings the eye to them
document.addEventListener('focusin', (e) => {
  const el = e.target.closest?.('[data-at]');
  if (!el || !e.target.matches(':focus-visible')) return;
  const n = WAY.find((n) => n.id === el.dataset.at);
  if (n && Math.abs(live.u - n.u) > 0.02) {
    goTo(n.u);
    poke();
  }
});
const begin = async () => {
  const restore = bookmark();
  root.classList.add('js');
  layout(true);
  if (!live.W || !live.H) return addEventListener('resize', begin, { once: true });
  if (pin != null) {
    live.held = pin;
    scrollTo(0, yOf(pin) * live.H);
  }
  restore((_, stop, control) => {
    const n = WAY.find((n) => n.id === stop.dataset.at);
    if (n) goTo(n.u);
    if (control) {
      const lines = control.closest('.lines');
      if (lines.clientHeight && lines.scrollHeight > lines.clientHeight)
        lines.scrollTop = Math.max(
          0,
          control.getBoundingClientRect().bottom - lines.getBoundingClientRect().bottom + 8,
        );
    }
  });
  live.us = live.u = uOf(scrollY / live.H);
  if (!quiet) pourLine(line.len * 0.42);
  tick(0.05);
  if (look.r.getContext().getExtension('KHR_parallel_shader_compile')) await look.warm(scene, eye.cam);
  draw();
  root.classList.add('lit');
  let to = 0;
  addEventListener('resize', () => {
    clearTimeout(to);
    to = setTimeout(() => {
      if (root.clientWidth === live.W && Math.abs(innerHeight - live.H) < 130 && phone()) return;
      const at = live.u;
      layout(false);
      if (at) scrollTo(0, yOf(at) * live.H);
      tick(0);
      draw();
    }, 140);
  });
  if (quiet) {
    if (still)
      addEventListener(
        'scroll',
        () =>
          requestAnimationFrame(() => {
            tick(0);
            draw();
          }),
        { passive: true },
      );
    setTimeout(() => {
      document.title += ' ready';
    }, 60);
  } else {
    live.last = performance.now();
    whileVisible(frame, {
      resume(time) {
        live.last = time;
      },
    });
  }
};
await begin();

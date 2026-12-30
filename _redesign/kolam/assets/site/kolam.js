/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One line of flour. Scrolling lets it run on: it leaves the last G of the name, goes round everything there is to read, and by
// morning it has gone round all of it. The window is the eye of whoever is looking; words lie still on the stone when it holds still.
import { early } from './linking.js';
import { bookmark } from './reader.js';
import { apps } from './apps.js';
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
function showApp(control) {
  const lines = control?.closest('.lines');
  if (!lines?.clientHeight || lines.scrollHeight <= lines.clientHeight) return;
  const over = control.getBoundingClientRect().bottom - lines.getBoundingClientRect().bottom + 8;
  if (over > 0) lines.scrollTop += over;
}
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
    showApp(control);
  });
  live.us = live.u = uOf(scrollY / live.H);
  if (!quiet) pourLine(line.len * 0.42);
  tick(0.05);
  if (early(look.r.getContext())) await look.warm(scene, eye.cam);
  draw();
  root.classList.add('lit');
  let timer = 0,
    turn = 0,
    selected;
  const reflow = () =>
    root.clientWidth !== live.W ||
    Math.abs(innerHeight - live.H) >= 130 ||
    root.clientWidth < innerHeight * 0.85 !== phone();
  const refit = () => {
    turn = timer = 0;
    const control = selected;
    selected = null;
    if (phone() && !reflow()) return;
    const at = live.u;
    layout(false);
    if (at) goTo(at);
    tick(0);
    if (control && Math.abs(at - 4) < 0.1) showApp(control);
    draw();
  };
  addEventListener('resize', () => {
    const changed = reflow();
    if (!turn && pin == null && Math.abs(live.u - 4) < 0.1 && changed) selected = apps.visibleArrow;
    clearTimeout(timer);
    // A quarter turn or a split screen can move the words outside the new
    // screen. Refit before painting it, without waiting for the timer
    // that absorbs small changes to the browser bars.
    if (turn || changed) turn ||= requestAnimationFrame(refit);
    else timer = setTimeout(refit, 140);
  });
  if (quiet) {
    if (still)
      addEventListener(
        'scroll',
        () => {
          if (turn) return;
          requestAnimationFrame(() => {
            if (turn) return;
            tick(0);
            draw();
          });
        },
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

/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the words in the page can do: pour, rinse, tell how much is left.
import { state } from './state.js';
import { $, pin, still, sum } from './onelitre.js';
import { led, U, tall, tops } from './stage.js';
import { stop, comb, name, near, ask, view, advance } from './step.js';
import { render } from './draw.js';

/* the counter, and the buttons */
const NUM = $('[data-count]').map((e) => [e, +e.dataset.count]),
  GO = $('[data-go]');
let told = -1;
export const tell = () => {
  if (state.t - told < 0.2 && !still && !pin) return;
  told = state.t;
  const c = led.count();
  for (const [e, k] of NUM) {
    const s = (c.all[k] / 1000).toFixed(3);
    if (e.textContent !== s) e.textContent = s;
  }
  const go = sum(c.moving);
  for (const e of GO) e.textContent = go ? `${go} ml of it on the move.` : 'All of it is standing still.';
};
for (const b of $('[data-on]')) b.dataset.off = b.textContent;
export const label = () => {
  for (const b of $('[data-do]')) {
    const on = {
      back: state.phase === 0,
      bang: name(stop) === 'studio' && state.phase === 2,
      comb: !!comb[2],
    }[b.dataset.do];
    const plate = b.dataset.do === 'bang' && led.things.some((o) => o?.name === 'emblem' && o.seen);
    if (b.dataset.on) b.textContent = plate ? 'Tip the tray' : on ? b.dataset.on : b.dataset.off;
  }
};
export const DO = {
  back() {
    state.opening = false;
    state.phase = state.phase ? 0 : 1;
    ask();
  },
  apples() {
    for (const o of led.things)
      if (o?.name === 'apple' || o?.name === 'lemon') led.total(o) > 20 ? 0 : led.fill(o, near);
  },
  bang() {
    if (name(stop) !== 'studio') return;
    const tray = led.things.find((o) => o?.name === 'emblem' && o.seen);
    if (tray) {
      tray.sv = 2.4;
      if (led.total(tray) > tray.cap * 0.2) led.empty(tray, near);
      else led.fill(tray, near);
      return;
    }
    if (tall && !pin && view()[1] > tops[stop] + 0.06)
      scrollTo({ top: tops[stop] * U, behavior: still ? 'instant' : 'smooth' });
    state.phase = state.phase === 2 ? 1 : 2;
    const hot = led.things.filter(
      (o) => o?.place === stop && (o.name === 'disc' || o.name === 'bomb' || o.name === 'spark'),
    );
    if (!hot.some((o) => o.name === 'bomb' && o.seen)) {
      state.phase = 1;
      return;
    }
    ask();
    if (state.phase === 2 && !still) {
      const b = hot.find((o) => o.name === 'bomb');
      led.burst(hot, b.x0 + b.w / 2, b.y0 + (b.top + b.bottom) / 2 + 0.03, 1.25);
      state.shake = 1;
    }
  },
  comb() {
    comb[2] = comb[2] ? 0 : 1;
    if (still) for (const o of led.things) if (o?.comb) o.stir = comb[2];
    label();
  },
  pour() {
    state.phase = state.phase === 2 ? 1 : 2;
    state.drained = true;
    ask();
  },
};
export const act = (f) => {
  state.quiet = 0;
  f();
  if (still) {
    for (let i = 0; i < 3; i++) advance(0.02);
    for (let i = 0; i < 700 && (led.moving.length || i < 3); i++) led.step(0.03);
    advance(0.02);
    render();
    tell();
  }
};

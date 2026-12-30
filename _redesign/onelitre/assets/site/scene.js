/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A wall painted with one litre of water: what a hand does to it, small things that move, and the clock.
import { whileVisible } from './visible.js';
import { apps } from './apps.js';
import { afterTurn } from './reader.js';
import { state } from './state.js';
import { mix, smooth } from './kit/shape.js';
import { root, canvas, q, pin, still, inner, world, acts } from './onelitre.js';
import { G, P, led, W, U, A, tall, tops, tallness, places, RES, fit, switchTray } from './stage.js';
import { cancelBuild, stop, m, name, near, ask, view, advance } from './step.js';
import { pass, render } from './draw.js';
import { wake, settle } from './pace.js';
import { tell, DO, act } from './doings.js';

const thing = (x, y, wide = 5) => {
  let i = 0;
  while (i < places.length - 1 && y >= tops[i + 1]) i++;
  const p = places[i];
  if (!p) return null;
  const cx = Math.round(x * RES),
    cy = Math.round((y - p.y0) * RES);
  for (let r = 0; r <= wide; r++)
    for (let a = 0; a < (r ? 8 : 1); a++) {
      const X = cx + Math.round(Math.cos(a * 0.785) * r),
        Y = cy + Math.round(Math.sin(a * 0.785) * r),
        id = X >= 0 && Y >= 0 && X < p.mw && Y < p.mh ? p.map[Y * p.mw + X] : 0;
      if (id) return led.things[id];
    }
  return null;
};
// left alone, the colours find something to do
const every = {};
export const beat = (id, s) => {
  if (state.t - (every[id] ?? -1e9) < s * (state.scale < 0.9 ? 2 : 1)) return false;
  every[id] = state.t;
  return true;
};
addEventListener('click', (e) => {
  const b = e.target.closest?.('[data-do]');
  if (b) act(DO[b.dataset.do]);
});
// A click is sent after a tap. A scroll never picks up a drop, even if it starts on a letter.
canvas.addEventListener('click', (e) => {
  if (!W || e.button || String(getSelection())) return;
  const r = canvas.getBoundingClientRect(),
    v = view();
  m.x = (e.clientX - r.left) / r.width;
  m.y = (e.clientY - r.top) / r.height;
  m.on = 1.5;
  const o = thing(m.x * A, v[1] + m.y * v[3]);
  if (!o) return;
  act(() => {
    if (o.name === 'bomb' || o.name === 'spark') return DO.bang();
    if (o.comb) {
      o.spun = 1.2;
      if (still) o.stir = 1;
    }
    if (!still) o.sv = m.x < 0.5 ? -1.8 : 1.8;
    if (!o.comb) led.total(o) > o.cap * 0.18 ? led.empty(o, near) : led.fill(o, near);
  });
});
// A turn can reflow the entire wall before a resize event is delivered.
// Remember the old reading line in paper coordinates; never read the DOM
// while the visitor scrolls.
let wallWidth = innerWidth,
  readingTop = scrollY;
function turn() {
  if (wallWidth === innerWidth || inner || pin || !tops.length) return;
  wallWidth = innerWidth;
  const mid = readingTop / U + 0.45;
  const i = Math.max(
    0,
    tops.findLastIndex((y) => y <= mid),
  );
  const part = acts[i];
  const r = part.getBoundingClientRect();
  let target = scrollY + r.top + (r.height * (mid - tops[i])) / tallness[i] - innerHeight * 0.45;
  if (i === 0 && readingTop < 2) target = 0;
  if (part.classList.contains('studio')) {
    // Keep the heading in view too if there is room for the whole
    // selector. Sideways, the arrow sits beside the navigation chip.
    const side = innerWidth > innerHeight;
    const heading = part.querySelector('h2').getBoundingClientRect();
    target = afterTurn(
      Math.min(target, scrollY + heading.top - 10),
      part,
      null,
      () => ({ top: 56, bottom: innerHeight - (side ? 10 : 56) }),
      part.querySelector('[data-step="1"]'),
    );
  }
  scrollTo({ top: target, behavior: 'instant' });
  readingTop = scrollY;
}
addEventListener(
  'scroll',
  () => {
    if (wallWidth === innerWidth) readingTop = scrollY;
    if (!still || !W) return;
    advance(0.016);
    render();
    tell();
  },
  { passive: true },
);

export const bird = (v) => {
  const c = (state.t + 12.5) % 19,
    k = c / 2.6;
  return still || k > 1 || !Math.floor((state.t + 12.5) / 19)
    ? [0, 0, 0, 0]
    : [
        mix(-0.15, v[2] + 0.15, k),
        v[3] * (0.62 - 0.42 * k + 0.05 * Math.sin(k * 9)),
        Math.sin(state.t * 15) * smooth(0.1, 0.3, Math.sin(k * 11) + 0.8),
        tall ? 0.07 : 0.11,
      ];
};
let last = 0,
  slow = 0,
  drew = 0,
  shown = true;
if (inner) new IntersectionObserver((e) => (shown = e.at(-1).isIntersecting)).observe(canvas);
const frame = (now) => {
  const raw = Math.max(0, now - last) / 1000;
  last = now;
  if (shown && W) {
    const dt = Math.min(0.2, raw),
      n = Math.max(1, Math.ceil(dt / 0.022));
    pass();
    for (let i = 0; i < n; i++) advance(dt / n);
    tell();
    if (window.loading?.busy) return; // behind the loader nobody sees it, and the other places are being made
    const busy =
      led.moving.length ||
      m.on ||
      state.shake > 0.01 ||
      state.t - state.fidget < 0.3 ||
      Math.abs(view()[1] - state.scroll0) > 1e-5;
    state.calm = busy ? 0 : state.calm + Math.min(raw, 0.2);
    if (busy && state.plan) wake();
    if (state.scale < 0.9 && state.calm > 0.45 && !(state.opening && stop === 0)) settle(now);
    else if (busy || ++drew % 2) render();
    if (raw < 1.5) {
      slow = raw > 1 / 38 ? slow + Math.min(raw, 0.2) : Math.max(0, slow - raw * 0.5);
      if (slow > 1.2 && state.scale > 0.4) {
        state.scale = Math.max(0.4, state.scale * 0.8);
        slow = -1.5;
        fit();
      }
    }
  }
};
let sized = 0;
const resized = () => {
  clearTimeout(sized);
  sized = setTimeout(() => {
    turn();
    if (fit() && (still || pin)) {
      if (pin) scrollTo({ top: view()[1] * U, behavior: 'instant' });
      advance(0.016);
      render();
    }
  }, 120);
};
// The pots take the first pour. Every moving drop belongs to the original litre.
function recast({ d }) {
  if (!W) return;
  if (name(stop) === 'studio') state.phase = 1;
  switchTray();
  advance(0.012);
  if (!still && !pin) {
    const target = led.things.find((o) => o?.name === 'emblem' && o.place === stop);
    if (target) {
      const cups = led.things.filter((o) => o?.name === 'well' && o.seen);
      for (let k = 0; k < 3; k++) {
        let left = Math.floor(target.n[k] * 0.62);
        for (const cup of cups) {
          const n = Math.max(0, Math.min(led.room(cup), left));
          for (let i = 0; i < n; i++) led.put(cup, led.take(target, k));
          left -= n;
        }
      }
      target.sv = d * 2;
    }
    state.fidget = state.t;
  }
  if (still || pin) {
    render();
    tell();
  }
}
const start = () => {
  if (!pin && G.busy(P)) return setTimeout(start, 40);
  if (!fit()) return addEventListener('resize', start, { once: true });
  addEventListener('resize', resized);
  if (!inner) {
    new ResizeObserver(resized).observe(document.body);
    apps.onFrame(recast);
  }
  Object.assign(world, { led, advance, render, m, DO, thing, act });
  Object.defineProperty(world, 'places', { get: () => places });
  Object.defineProperty(world, 'state', {
    get: () => ({
      t: state.t,
      stop,
      phase: state.phase,
      scale: state.scale,
      rest: state.rest,
      moving: led.moving.length,
      count: led.count(),
    }),
  });
  if (pin) {
    root.classList.add('pinned');
    cancelBuild();
    world.run = (n) => {
      for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) advance(0.025);
      render();
      tell();
    };
    world.settle = () => {
      for (let i = 0; i < 900 && (led.moving.length || i < 20); i++) advance(0.025);
      render();
      tell();
    };
    window.photograph = (u, warm = 0) => {
      state.pinned = u;
      scrollTo({ top: view()[1] * U, behavior: 'instant' });
      advance(0.016);
      if (warm >= 0) {
        state.phase = name(stop) === 'end' ? 2 : 1;
        ask();
        led.rest();
        for (let i = 0; i < Math.min(40, warm); i++) advance(0.025);
      }
      render();
      tell();
    };
    photograph(state.pinned, +(q.get('warm') ?? 20));
    root.classList.add('lit');
    document.title += ' ready';
    return;
  }
  last = performance.now();
  advance(0.016);
  render();
  tell();
  root.classList.add('lit');
  if (!still)
    whileVisible(frame, {
      resume(time) {
        last = time;
      },
    });
};
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  root.classList.remove('js', 'lit');
});
start();

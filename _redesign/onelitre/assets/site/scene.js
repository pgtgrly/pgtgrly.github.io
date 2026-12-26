/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A wall painted with one litre of water: what a hand does to it, small things that move, and the clock.
import { state } from './state.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { root, canvas, q, pin, still, inner, world } from './onelitre.js';
import { G, P, led, W, U, A, tall, tops, places, RES, fit } from './stage.js';
import { wait, stop, m, name, near, ask, view, advance } from './step.js';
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
const point = (e) => {
    const r = canvas.getBoundingClientRect(),
      x = (e.clientX - r.left) / r.width,
      y = (e.clientY - r.top) / r.height;
    m.vx += (x - m.x) * 6;
    m.x = x;
    m.y = y;
    m.on = 2.5;
  },
  at = () => {
    const v = view();
    return thing(m.x * A, v[1] + m.y * v[3]);
  };
addEventListener(
  'pointermove',
  (e) => {
    point(e);
    if (state.press && Math.hypot(e.clientX - state.press.x, e.clientY - state.press.y) > 9) {
      state.press.moved = true;
      if (e.pointerType === 'touch' && !state.press.took) state.press.at = null;
    }
    if (e.target !== canvas) return;
    const brush = state.press && e.pointerType === 'touch' && state.press.moved && !state.press.took;
    const o = at();
    canvas.style.cursor = led.held.length ? 'grabbing' : o ? 'grab' : '';
    if (o && (!state.press || brush) && Math.abs(m.vx) > 0.04) {
      o.sv = clamp((o.sv || 0) + m.vx * 0.35, -2.4, 2.4);
      if (o.comb) o.spun = Math.min(1.2, (o.spun || 0) + 0.25);
    }
  },
  { passive: true },
);
// when the visitor asked for less motion, the picture moves only while a hand is on it
let led0 = 0,
  warm = 0;
const hand = () => {
  if (!still || pin) return;
  warm = performance.now() + 250;
  if (led0) return;
  led0 = performance.now();
  const go = (now) => {
    if (!state.press && now > warm) {
      led0 = 0;
      return;
    }
    const dt = Math.min(0.05, Math.max(0, now - led0) / 1000);
    led0 = now;
    advance(dt);
    render();
    tell();
    requestAnimationFrame(go);
  };
  requestAnimationFrame(go);
};
canvas.addEventListener('pointermove', () => {
  if (still && name(stop) === 'job') hand();
});
canvas.addEventListener('pointerdown', (e) => {
  if (e.button) return;
  point(e);
  state.quiet = 0;
  state.press = { at: at(), t: 0, x: e.clientX, y: e.clientY, hold: e.pointerType === 'touch' ? 0.22 : 0.13 };
  if (state.press.at) getSelection()?.removeAllRanges();
  hand();
});
const up = (e) => {
  if (!state.press) return;
  const p = state.press;
  state.press = null;
  state.quiet = 0;
  canvas.style.cursor = '';
  if (led.held.length) {
    const o = e.type === 'pointercancel' ? null : at();
    act(() => led.drop(o, near));
    return;
  }
  if (e.type === 'pointerup' && !p.took && !p.moved && p.at)
    act(() => {
      const o = p.at;
      if (stop === 1 && (o.name === 'bomb' || o.name === 'spark')) return DO.bang();
      led.total(o) > o.cap * 0.18 ? led.empty(o, near) : led.fill(o, near);
    });
};
addEventListener('pointerup', up);
addEventListener('pointercancel', up);
addEventListener('blur', () => up({ type: 'pointercancel' }));
canvas.addEventListener(
  'touchmove',
  (e) => {
    if (state.press?.took && e.cancelable) e.preventDefault();
  },
  { passive: false },
);
canvas.addEventListener('contextmenu', (e) => {
  if (state.press) e.preventDefault();
});
addEventListener(
  'scroll',
  () => {
    if (!still) return;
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
  if (!document.hidden && shown && W) {
    const dt = Math.min(0.2, raw),
      n = Math.max(1, Math.ceil(dt / 0.022));
    pass();
    for (let i = 0; i < n; i++) advance(dt / n);
    tell();
    const busy =
      led.moving.length ||
      led.held.length ||
      state.press ||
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
  requestAnimationFrame(frame);
};
let sized = 0;
const resized = () => {
  clearTimeout(sized);
  sized = setTimeout(() => {
    if (fit() && (still || pin)) {
      if (pin) scrollTo({ top: view()[1] * U, behavior: 'instant' });
      advance(0.016);
      render();
    }
  }, 120);
};
const start = () => {
  if (!pin && G.busy(P)) return setTimeout(start, 40);
  if (!fit()) return addEventListener('resize', start, { once: true });
  addEventListener('resize', resized);
  if (!inner) new ResizeObserver(resized).observe(document.body);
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
      held: led.held.length,
      count: led.count(),
    }),
  });
  if (pin) {
    root.classList.add('pinned');
    clearTimeout(wait);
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
  if (!still) requestAnimationFrame(frame);
};
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  root.classList.remove('js', 'lit');
});
start();

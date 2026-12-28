/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The drop of black liquid: the clock, and how the page keeps up with it.
import { bookmark, readingApp } from './reader.js';
import { whileVisible } from './visible.js';
import { apps } from './apps.js';
import { reshape } from './field.js';
import { state } from './state.js';
import { root, canvas, band, q, pin, still, acts, world } from './drop.js';
import { G, P, liquid, spread, economical } from './stage.js';
import { cam, see, fit, measure, readAt } from './places.js';
import { m, pos, bang } from './hands.js';
import { advance } from './step.js';
import { render } from './draw.js';
import { again, settle, smoothFill } from './pace.js';

let last = 0,
  slow = 0;
const frame = (now) => {
  const raw = Math.max(0, now - last) / 1000;
  last = now;
  if (!(band && scrollY > canvas.clientHeight) && !document.hidden) {
    // before the picture: a new size empties the canvas
    if (raw < 1.5) {
      slow = raw > 1 / 38 ? slow + Math.min(raw, 0.2) : Math.max(0, slow - raw * 0.5);
      if (slow > 1.2 && state.scale > 0.36) {
        state.scale = Math.max(0.36, state.scale * 0.8);
        slow = -1.5;
        fit();
      }
    }
    const dt = Math.min(0.2, raw),
      n = Math.max(1, Math.ceil(dt / 0.022));
    for (let i = 0; i < n; i++) advance(dt / n);
    render(dt);
  }
};
const start = () => {
  if (!pin && G.busy(P)) return setTimeout(start, 40);
  const restore = band || pin ? null : bookmark('.act');
  if (!band) root.classList.add('js', 'lit');
  if (!fit()) return addEventListener('resize', start, { once: true });
  restore?.((i, _element, control) => scrollTo({ top: readAt(i, control), behavior: 'instant' }));
  spread();
  if (!band) {
    reshape(G, apps.app, still);
    apps.onFrame(({ app }) => {
      reshape(G, app, still);
      if (pin) world.run?.(1, economical ? 1 : 3);
      else if (still) {
        // The new silhouette is already settled. A short pass gives it
        // its own reflections without queuing another scroll sequence.
        advance(0.016);
        render(0.016, economical ? 1 : 3);
      }
    });
    acts.forEach((act, i) => {
      const group = act.querySelector('.inscription');
      group.addEventListener('focusin', (e) => {
        if (!pin && e.target.matches(':focus-visible') && state.here !== i) {
          scrollTo({ top: readAt(i, e.target), behavior: 'instant' });
          state.u = i;
          if (still) again();
        }
      });
    });
  }
  addEventListener('resize', () => {
    const { tall, columns, here } = state;
    const r = fit();
    if (r === 2) {
      if (!band && !pin && here >= 0 && (tall !== state.tall || columns !== state.columns)) {
        const target = readingApp(false) ?? document.activeElement;
        scrollTo({ top: readAt(here, acts[here]?.contains(target) ? target : null), behavior: 'instant' });
      }
      state.here = -1;
      const f = liquid.fill;
      advance(0.016);
      liquid.settle([pos[0], pos[2]], Math.min(f || 1, smoothFill()));
    }
    if (still && r) again(true);
  });
  canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit', 'js'));
  if (!band) {
    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(measure);
      for (const act of acts) observer.observe(act.querySelector('.inscription'));
    } else document.fonts?.ready.then(measure);
  }
  Object.assign(world, { advance, liquid, cam, pos, m, bang, live: 0, see: (p) => see(cam, p) });
  Object.defineProperty(world, 'state', {
    get() {
      return {
        t: state.t,
        u: state.u,
        here: state.here,
        fill: liquid.fill,
        count: liquid.count,
        inside: liquid.in,
        flow: liquid.flow,
        held: liquid.held.length,
        cat: state.cat,
        scale: state.scale,
        top: liquid.top,
        eaten: liquid.eaten,
      };
    },
  });
  if (pin) {
    root.classList.add('pinned');
    const PASS = +(q.get('n') || (economical ? 2 : 12));
    world.run = (n, passes = PASS) => {
      for (let i = 0; i < n; i++) advance(0.05);
      render(0.05, passes);
    };
    world.settle = settle;
    world.to = (v) => {
      world.live = 1;
      state.pinned = v;
    };
    window.photograph = (v, w = 20) => {
      state.pinned = v;
      scrollTo({
        top: (state.tops[Math.min(acts.length - 1, Math.floor(v))] || 0) + (v ? 40 : 0),
        behavior: 'instant',
      });
      state.here = -1;
      settle(Math.max(1, w));
      state.fresh = 1;
      render(0.05, PASS);
      return [0, 0];
    };
    photograph(state.pinned, +(q.get('warm') || 30));
    root.classList.add('lit');
    document.title += ' ready';
    return;
  }
  if (still) {
    settle();
    render(0.016, economical ? 2 : 8);
    root.classList.add('lit');
    state.more = 2;
    if (!band) addEventListener('scroll', () => again(), { passive: true });
    again();
    return;
  }
  if (scrollY > innerHeight) {
    settle(20);
  }
  last = performance.now();
  advance(0.016);
  render(0.016);
  root.classList.add('lit');
  whileVisible(frame, {
    target: band ? canvas : null,
    resume(time) {
      last = time;
    },
  });
};
start();

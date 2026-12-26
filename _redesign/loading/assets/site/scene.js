/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page is a loading bar and the scroll is its clock: one step of time, and how the page keeps up with it.
import { state } from './state.js';
import { clamp, smooth } from './tube.js';
import { root, $, $$, Q, STOPS, STUCK } from './loading.js';
import { canvas, fixed, still, G, W, stops, bell, pl, folk, show, out, look } from './stage.js';
import { draw } from './draw.js';
import { text, raw, ledges, room, fit } from './text.js';
import { held, point, tap, DO, goTo } from './hands.js';

const TOP = 0.012, // as long as one is this near the top, the bar is stuck
  RUSH = 1.15; // how much of the tube fills or empties in a second when it starts again
let idle = 0;
export function tick(dt) {
  state.now += dt;
  const t = clamp(raw());
  const goal = still ? STOPS.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a)) : t;
  state.at = fixed || still ? goal : state.at + (goal - state.at) * (1 - Math.exp(-dt * 7));
  // stuck, it creeps on a little and slips back
  const top = state.at < TOP;
  idle = top ? idle + dt : 0;
  const full = top ? STUCK + (fixed || still ? 0 : 0.007 * smooth(-0.2, 1, Math.sin(idle * 0.7))) : state.at,
    gap = full - state.p;
  state.p = fixed || still || Math.abs(gap) < RUSH * dt ? full : state.p + Math.sign(gap) * RUSH * dt;
  const e = 1 - Math.exp(-dt * 5);
  look.x += (look.tx || 0) * e - look.x * e;
  look.y += (look.ty || 0) * e - look.y * e;
  const Z = held || state.closer ? 2.5 : 1;
  look.z += (Z - look.z) * (1 - Math.exp(-dt * 4));
  if (look.z < 1.002 && Z === 1) {
    look.z = 1;
    look.at = null;
  }
  W.hand[2] += ((look.over ? 1 : 0) - W.hand[2]) * e;
  if (W.hot) {
    W.hot.k += ((W.hot.off ? 0 : 1) - W.hot.k) * e;
    if (W.hot.off && W.hot.k < 0.02) W.hot = null;
  }
  state.taps = state.taps.filter((a) => state.now - a.at < 5);
  {
    const c0 = out.clock;
    out.step(dt, state.p > 0.9855);
    if (c0 < 0.35 && out.clock >= 0.35) bell.cork();
  }
  const see = pl.L.map(
    (L) =>
      state.p > L.t0 - 0.01 &&
      (!state.cam ||
        (L.x + L.w + 3 > state.cam.x - state.cam.wide && L.x - 3 < state.cam.x + state.cam.wide)),
  );
  folk.step(dt, see);
}
let last = 0,
  asked = 0,
  slow = 0,
  fast = 0;
const loop = (t) => {
  asked = requestAnimationFrame(loop);
  const gap = Math.max(0, t - last);
  last = t;
  if (!state.w) {
    fit();
    return;
  }
  if (gap > 1500) return;
  if (gap > 27) {
    slow++;
    fast = 0;
  } else if (gap < 18) {
    fast++;
    slow = Math.max(0, slow - 1);
  }
  if (slow > 14 && G.scale > 0.5) {
    G.scale = Math.max(0.5, G.scale * 0.84);
    slow = 0;
  } else if (fast > 900 && G.scale < 1) {
    G.scale = Math.min(1, G.scale / 0.9);
    fast = 0;
  }
  point();
  tick(Math.min(gap, 60) / 1000);
  draw(Math.min(gap, 60) / 1000);
  text();
};
$$('[data-talk],[data-post]').forEach((a) => {
  const kind = a.dataset.talk != null ? 'talk' : 'post',
    i = +(a.dataset.talk ?? a.dataset.post),
    on = () => {
      W.hot = { kind, i, k: W.hot?.k || 0.1 };
      if (still) {
        W.hot.k = 1;
        draw(0.05);
      }
    },
    off = () => {
      if (W.hot) W.hot.off = true;
      if (still) {
        W.hot = null;
        draw(0.05);
      }
    };
  a.addEventListener('pointerenter', on);
  a.addEventListener('focus', on);
  a.addEventListener('pointerleave', off);
  a.addEventListener('blur', off);
});
// a link in a part that isn't showing brings its part along when you tab to it
$('main').addEventListener('focusin', (e) => {
  const i = stops.findIndex((s) => s.contains(e.target));
  if (i >= 0 && Math.abs(raw() - STOPS[i]) > 0.02) goTo(i, false);
});
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  cancelAnimationFrame(asked);
  root.classList.remove('lit');
});
canvas.addEventListener('webglcontextrestored', () => location.reload());

/* start */
G.ready();
if (!fit()) await new Promise((r) => addEventListener('resize', () => fit() && r()));
if (location.hash && !fixed) {
  const i = stops.findIndex((s) => '#' + s.id === location.hash);
  if (i > 0) goTo(i, false);
}
state.at = clamp(raw());
state.p = state.at < TOP ? STUCK : state.at;
const run = (n) => {
  for (let i = 0; i < n; i++) tick(0.05);
  draw(0.6);
  text();
  return [Math.round(G.tris), G.calls];
};
addEventListener('resize', () => {
  if (canvas.clientWidth !== state.w || canvas.clientHeight !== state.h) {
    if (fit()) {
      if (fixed || still) run(1);
      else {
        draw(0.001);
        text();
      }
    }
  }
});
document.fonts?.ready.then(() => {
  if (state.w) {
    room();
    ledges();
  }
});
window.world = {
  run,
  tap,
  show,
  folk,
  W,
  DO,
  look,
  G,
  out,
  get cam() {
    return state.cam;
  },
  get p() {
    return state.p;
  },
  set closer(v) {
    state.closer = v;
  },
};
window.photograph = (u, warm = 40) => {
  state.pin = u;
  out.clock = 0;
  return run(warm);
};
if (fixed) {
  run(+(Q.get('warm') || 40));
  root.classList.add('lit');
  document.title += ' ready';
} else if (still) {
  run(60);
  root.classList.add('lit');
  let was = state.p;
  const again = () => {
    state.queued = 0;
    const t = clamp(raw()),
      g = STOPS.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a));
    if (g !== was) {
      was = g;
      if (g === 1) out.clock = 40;
      run(4);
    } else text();
  };
  addEventListener(
    'scroll',
    () => {
      state.queued ||= requestAnimationFrame(again);
    },
    { passive: true },
  );
} else {
  run(20);
  if (state.at < TOP) state.p = 0; // and there it goes
  draw(0.6);
  root.classList.add('lit');
  const wake = () => {
    cancelAnimationFrame(asked);
    if (!document.hidden) {
      last = performance.now();
      asked = requestAnimationFrame(loop);
    }
  };
  document.addEventListener('visibilitychange', wake);
  wake();
}

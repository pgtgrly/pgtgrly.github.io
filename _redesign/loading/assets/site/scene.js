/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page is a loading bar and the scroll is its clock: one step of time, and how the page keeps up with it.
import { dwell } from './dwell.js';
import { bookmark } from './reader.js';
import { apps } from './apps.js';
import { state } from './state.js';
import { mix, smooth } from './tube.js';
import { root, $, $$, Q, STOPS, STUCK } from './loading.js';
import { canvas, fixed, still, G, W, stops, bell, pl, folk, show, out, look } from './stage.js';
import { draw } from './draw.js';
import { text, raw, ledges, room, fit } from './text.js';
import { tap, DO, goTo } from './hands.js';

const TOP = 0.012, // as long as one is this near the top, the bar is stuck
  RUSH = 1.15, // how much of the tube fills or empties in a second when it starts again
  CREEP = 0.0085, // how far it gets while it is stuck: enough to say 98%
  AGAIN = 9; // seconds, and then it tries once more
let idle = 0;
// Stuck, it creeps on for a while, and slips back.
const creep = (t) => CREEP * smooth(1.4, 6, t) * (1 - smooth(7, 7.4, t));
// Equal lengths of page for every scene. The markers on the glass itself
// are unevenly spaced, so ease the camera and the words in stops first.
function position() {
  const step = raw();
  state.step = still ? Math.round(step) : dwell(step);
  const i = Math.min(Math.floor(state.step), STOPS.length - 2);
  state.at = mix(STOPS[i], STOPS[i + 1], state.step - i);
}
export function tick(dt) {
  state.now += dt;
  position();
  const top = state.at < TOP;
  idle = top ? idle + dt : 0;
  const full = top ? STUCK + (fixed || still ? 0 : creep(idle % AGAIN)) : state.at,
    gap = full - state.p;
  state.p = fixed || still || Math.abs(gap) < RUSH * dt ? full : state.p + Math.sign(gap) * RUSH * dt;
  const e = 1 - Math.exp(-dt * 5);
  const Z = state.closer ? 2.5 : 1;
  look.z += (Z - look.z) * (1 - Math.exp(-dt * 4));
  if (look.z < 1.002 && Z === 1) {
    look.z = 1;
    look.at = null;
  }
  W.hand[2] *= Math.exp(-dt * 0.85);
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
  if (gap > 1500 || window.loading?.walking) return;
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
  tick(Math.min(gap, 60) / 1000);
  draw(Math.min(gap, 60) / 1000);
  text();
};
$$('[data-talk],[data-post]').forEach((a) => {
  const kind = a.dataset.talk != null ? 'talk' : 'post',
    i = +(a.dataset.talk ?? a.dataset.post),
    on = () => {
      if (!state.w) return;
      W.hot = { kind, i, k: W.hot?.k || 0.1 };
      if (still) {
        W.hot.k = 1;
        draw(0.05);
      }
    },
    off = () => {
      if (!state.w) return;
      if (W.hot) W.hot.off = true;
      if (still) {
        W.hot = null;
        draw(0.05);
      }
    };
  a.addEventListener('focus', on);
  a.addEventListener('blur', off);
});
// a link in a part that isn't showing brings its part along when you tab to it
$('main').addEventListener('focusin', (e) => {
  if (!state.w || state.side || !e.target.matches(':focus-visible')) return;
  const i = stops.findIndex((s) => s.contains(e.target));
  if (i >= 0 && Math.abs(raw() - i) > 0.35) goTo(i, false);
});
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  cancelAnimationFrame(asked);
  root.classList.remove('js', 'lit', 'side', 'near', 'stack');
  for (const e of $$('.words')) e.style.removeProperty('opacity');
});

/* start */
await G.ready();
// Leave a normal, clickable page while the glass is being made.
const restore = bookmark(),
  fromTop = scrollY < 2;
root.classList.add('js');
if (!fit())
  await new Promise((resolve) => {
    const first = () => {
      if (!fit()) return;
      removeEventListener('resize', first);
      resolve();
    };
    addEventListener('resize', first);
  });
restore((i, stop, control) => {
  goTo(i, false);
  if (control) control.scrollIntoView({ block: 'nearest', behavior: 'instant' });
});
if (fixed && state.side) goTo(Math.round(state.pin), false);
if (location.hash && !fixed && fromTop) {
  const i = stops.findIndex((s) => '#' + s.id === location.hash);
  if (i > 0) goTo(i, false);
}
position();
state.p = state.at < TOP ? STUCK : state.at;
const run = (n) => {
  for (let i = 0; i < n; i++) tick(0.05);
  draw(0.6);
  text();
  return [Math.round(G.tris), G.calls];
};
apps.onFrame(({ d }) => {
  show.change(state.now, d, fixed || still);
  if (fixed || still) run(1);
});
addEventListener('resize', () => {
  if (canvas.clientWidth !== state.w || canvas.clientHeight !== state.h) {
    const side = state.side,
      stack = state.stack,
      step = Math.round(state.step);
    if (fit()) {
      if (state.side !== side || stack !== state.stack) {
        goTo(step, false);
        const control = !fixed && stops[step]?.querySelector('.apps-nav [aria-current]');
        if (control) control.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      }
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
  if (state.side) goTo(Math.round(u), false);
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
  let was = state.step;
  const again = () => {
    state.queued = 0;
    const g = Math.round(raw());
    if (g !== was) {
      was = g;
      if (g === STOPS.length - 1) out.clock = 40;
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
  for (let i = 0; i < 20; i++) tick(0.05);
  if (state.at < TOP) state.p = idle = 0; // and there it goes: from nothing to 97 in a second, and stuck
  draw(0.6);
  text();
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

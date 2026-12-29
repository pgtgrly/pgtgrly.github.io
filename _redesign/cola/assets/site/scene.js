/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A glass of cola: what the visitor can press, how the page keeps up with it, and the clock.
import { bookmark } from './reader.js';
import { pageTurns } from './page-turns.js';
import { whileVisible } from './visible.js';
import { state } from './state.js';
import * as S from './sound.js';
import { band, root, $, q, canvas, still, pinned, clamp, mix, smooth, G, turned } from './cola.js';
import { cam, fizz, cubes } from './stage.js';
import { fit, place } from './places.js';
import { world, bomb, geyser, fuse, changeSweet } from './bomb.js';
import { apps } from './apps.js';
import { under, shake, crack, letterAt, pop, addIce } from './hands.js';
import { crewAt, advance } from './step.js';
import { render } from './draw.js';

canvas.addEventListener('click', (e) => {
  const [x, y] = world(e.clientX, e.clientY);
  state.look = [clamp((e.clientX / state.W) * 2 - 1, -1, 1), clamp(1 - (e.clientY / state.H) * 2, -1, 1)];
  if ([crewAt(0), crewAt(1)].some((f) => f && Math.hypot(x - f[0], y - f[1]) < f[2])) {
    state.hopV = 1.25;
    state.blink = 0;
    S.ping(0.02);
  } else {
    const b = under(x, y);
    if (b >= 0 && !letterAt(x, y)) crack(cubes[b]);
    else pop(x, y);
  }
  if (still) redraw(9);
});
const DO = {
  fuse,
  shake: () => shake(9),
  ice: addIce,
  blow: () => {
    state.blown = 1.5;
  },
  sound: (b) => {
    const on = !S.sound.on;
    on ? S.start() : S.stop();
    b.setAttribute('aria-pressed', on);
    b.textContent = on ? 'Sound off' : 'Sound on';
  },
  again: () => {
    state.flavour = 0;
    if (!still) state.pour = 0;
  },
};
addEventListener('click', (e) => {
  const b = e.target.closest?.('[data-do]');
  if (!b) return;
  DO[b.dataset.do](b);
  if (still && b.dataset.do !== 'sound')
    redraw({ shake: 13, blow: 14, ice: 34, fuse: 125 }[b.dataset.do] || 1);
});
export const seen = { x: 0, y: 2.3, w: 0.86 },
  spray = new Float32Array(300 * 8);
export function onIce(one) {
  for (const c of cubes) {
    const m = turned(...c.a);
    for (const [a, b, d, r] of c.beads) {
      const x = a * c.h,
        y = b * c.h,
        z = d * c.h,
        X = c.p[0] + m[0] * x + m[3] * y + m[6] * z,
        Y = c.p[1] + m[1] * x + m[4] * y + m[7] * z,
        Z = c.p[2] + m[2] * x + m[5] * y + m[8] * z,
        N = d > 0.99 ? m[8] : b > 0.99 ? m[5] : a > 0.99 ? m[2] : -m[2];
      if (N < 0.12 || Y > state.lev - 0.01) continue;
      const D = 1 - Z;
      if (D > -0.05) one(X, Y, Math.max(0.021, D), r, 1, 1);
    }
  }
}
// --- the page
let ins = $('.stop .in');
const pale = (u) => (u > 1.62 && u < 2.42) || u > 3.55;
function dress() {
  ins.forEach((e, i) => {
    // Read the sticky element's position directly. The liquid catches up more slowly.
    const [top, height] = state.stops[i],
      left = Math.max(0, top - scrollY, scrollY + state.H - top - height) / state.H,
      o = 1 - smooth(left, 0.015, 0.145);
    e.style.setProperty('--o', o.toFixed(3));
    e.classList.toggle('off', o < 0.3);
  });
  root.classList.toggle('pale', pale(state.U));
  root.classList.toggle('instudio', state.U > 1.5 && state.U < 2.5);
}
function read(i, el, target) {
  const [top, height] = state.stops[i];
  let y = top + 2;
  const frame = el.querySelector('.in');
  if (target && getComputedStyle(frame).position !== 'sticky') {
    const edge = target.getBoundingClientRect().bottom - frame.getBoundingClientRect().top;
    const clearance = el.classList.contains('studio') ? 12 : 76;
    y = top + Math.max(0, Math.min(height - innerHeight, edge - innerHeight + clearance));
  }
  scrollTo({ top: y, behavior: 'instant' });
}
addEventListener('focusin', ({ target }) => {
  const s = target.closest?.('.stop');
  if (!s || !root.classList.contains('on') || !target.matches(':focus-visible')) return;
  const i = $('.stop').indexOf(s),
    r = target.getBoundingClientRect();
  if (Math.abs(state.U - i) > 0.2 || r.top < 56 || r.bottom > innerHeight - 68) read(i, s, target);
});
function settle(n = 70) {
  for (let i = 0; i < n; i++) advance(0.05, i < 2);
}
const passesFor = () => +q.get('n') || 14;
apps.on(({ d }) => changeSweet(d));
// In a motionless glass, two samples show the new sign promptly.
// Reuse them for the full exposure only once the visitor pauses.
let polish,
  due = 0,
  pending = 0;
function stillLife() {
  clearTimeout(polish);
  const n = passesFor(),
    first = Math.min(n, 2);
  render(first);
  if (n > first)
    polish = setTimeout(() => {
      if (!document.hidden && state.last) render(n - first, first);
    }, 180);
}
function redraw(steps = 0) {
  if (steps) clearTimeout(polish);
  pending = Math.max(pending, steps);
  if (due) return;
  due = requestAnimationFrame(() => {
    due = 0;
    const next = Math.round(place(scrollY));
    const steps = next === state.U ? pending : Math.max(pending, 40);
    pending = 0;
    state.U = next;
    if (steps) settle(steps);
    dress();
    if (steps) stillLife();
  });
}
let turns;
addEventListener('resize', () => {
  if (!root.classList.contains('on') || !fit()) return;
  if (!pinned) {
    turns?.fit();
    state.U = still ? Math.round(place(scrollY)) : place(scrollY);
    dress();
  }
  if (still || pinned) {
    advance(0.01, true);
    if (pinned) render(passesFor());
    else stillLife();
  } else render(1);
});
window.world = {
  run: (n) => {
    for (let i = 0; i < n; i++) advance(0.05);
    render(pinned ? passesFor() : 1);
  },
  cam,
  fizz,
  flow: state.flow,
  cubes,
  bomb,
  do: DO,
  shake,
  crack,
  pop,
  set: (k, v) => {
    if (k === 'longer') {
      state.up = !!v;
      state.longer = v;
    }
    if (k === 'flavour') {
      state.flavour = v;
    }
  },
  get state() {
    return {
      U: state.U,
      lev: state.lev,
      time: state.time,
      pour: state.pour,
      scale: state.scale,
      fine: state.fine,
      frame: state.frame,
      f: fizz.f,
      n: fizz.n,
      longer: state.longer,
      bomb: bomb.s,
      geyser,
    };
  },
};
window.photograph = (u, w = 20) => {
  if (band) {
    settle(30);
    window.world.run(Math.max(1, w));
    return 0;
  }
  const i = Math.floor(u),
    y =
      u >= 5
        ? 1e7
        : mix(
            state.stops[i][0] + (u === i ? 2 : state.stops[i][1] - state.H),
            u === i ? state.stops[i][0] + 2 : state.stops[i + 1][0],
            u - i,
          );
  scrollTo({ top: y, behavior: 'instant' });
  state.U = u;
  settle(30);
  dress();
  window.world.run(Math.max(1, w));
  return 0;
};
// the graphics card may need a while to get ready. Until then the page shows its words and stays quick
(function wait() {
  if (G.busy()) setTimeout(wait, 40);
  else
    try {
      go();
    } catch (e) {
      root.classList.remove('js', 'on', 'lit');
      throw e;
    }
})();
function go() {
  const restore = bookmark();
  root.classList.add('js');
  fit();
  restore(read);
  if (!band) turns = pageTurns('.stop', { reveal: read });
  if (pinned) {
    root.classList.add('pinned');
    state.U = +q.get('u');
    photograph(state.U, +(q.get('warm') || 20));
    document.title += ' ready';
    return;
  }
  if (still) {
    apps.onFrame(() => {
      advance(0.001, true);
      dress();
      stillLife();
    });
    state.U = Math.round(place(scrollY));
    settle(90);
    dress();
    stillLife();
    addEventListener('scroll', () => redraw(), { passive: true });
    if (q.has('still')) document.title += ' ready';
    return;
  }
  let before = performance.now(),
    slow = 0;
  state.U = place(scrollY);
  advance(0.001, true);
  if (state.U > 0.6) state.pour = 9;
  if (band) fizz.full();
  whileVisible(
    (t) => {
      const raw = Math.max(0, t - before) / 1000;
      before = t;

      const target = place(scrollY);
      state.U += (target - state.U) * Math.min(1, raw * 9);
      if (Math.abs(target - state.U) < 0.0005) state.U = target;
      const dt = Math.min(0.1, raw);
      for (let left = dt; left > 1e-4; left -= 0.034) advance(Math.min(0.034, left));
      dress();
      state.blur = clamp(1 - Math.exp(-dt / 0.11), 0.12, 0.5);
      render(1);
      if (raw < 1.5) {
        if (raw > 1 / 38) {
          slow += Math.min(raw, 0.5);
        } else {
          slow = Math.max(0, slow - raw * 0.5);
        }
        if (slow > 1.6) {
          slow = -1.5;
          if (state.fine > 1.4e5) {
            state.fine *= 0.6;
            fit();
            render(1); // a new size empties the canvas
          } else if (state.dpr > (state.phone ? 0.95 : 0.66)) {
            state.scale *= 0.82;
            fit();
            render(1);
          }
        }
      }
    },
    {
      target: band ? canvas : null,
      resume(time) {
        before = time;
      },
    },
  );
}

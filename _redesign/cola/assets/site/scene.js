/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A glass of cola: what the visitor can press, how the page keeps up with it, and the clock.
import { state } from './state.js';
import * as S from './sound.js';
import { band, root, $, q, canvas, still, pinned, clamp, mix, smooth, G, turned } from './cola.js';
import { cam, fizz, cubes } from './stage.js';
import { fit, place } from './places.js';
import { world, bomb, geyser, fuse } from './bomb.js';
import { hand, under, shake, crack, letterAt, pop, addIce } from './hands.js';
import { crewAt, advance } from './step.js';
import { render } from './draw.js';

export let drag = null;
addEventListener(
  'pointermove',
  (e) => {
    const [x, y] = world(e.clientX, e.clientY),
      t = e.timeStamp,
      dt = Math.max(0.004, Math.min(0.1, (t - (hand.t || t - 16)) / 1000));
    if (hand.on) {
      hand.u = (x - hand.x) / dt;
      hand.v = (y - hand.y) / dt;
    }
    hand.x = x;
    hand.y = y;
    hand.t = t;
    hand.on = 1;
    hand.fresh = true;
    state.look = [clamp((e.clientX / state.W) * 2 - 1, -1, 1), clamp(1 - (e.clientY / state.H) * 2, -1, 1)];
    hand.moved += Math.hypot(hand.u, hand.v) * dt;
    const s = Math.sign(hand.u);
    if (Math.abs(hand.u) > 2.2 && s !== hand.sign) {
      hand.sign = s;
      hand.turns++;
      if (hand.turns > 5) {
        hand.turns = 0;
        shake();
      }
    }
    if (!drag) root.classList.toggle('over', e.target === canvas && under(x, y) >= 0);
  },
  { passive: true },
);
canvas.addEventListener('pointerdown', (e) => {
  const [x, y] = world(e.clientX, e.clientY);
  hand.x = x;
  hand.y = y;
  hand.t = e.timeStamp;
  hand.moved = 0;
  if ([crewAt(0), crewAt(1)].some((f) => f && Math.hypot(x - f[0], y - f[1]) < f[2])) {
    state.hopV = 1.25;
    state.blink = 0;
    S.ping(0.02);
    return;
  }
  const b = under(x, y);
  if (b >= 0) {
    drag = { c: cubes[b], dx: x - cubes[b].p[0], dy: y - cubes[b].p[1], id: e.pointerId, x, y };
    root.classList.add('hold-ice');
    if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId);
  } else drag = null;
  hand.down = [x, y];
});
const lift = (e) => {
  if (hand.down && hand.moved < 0.03 && e.type === 'pointerup') {
    if (drag && !letterAt(...hand.down)) crack(drag.c);
    else pop(...hand.down);
  }
  drag = null;
  if (still && hand.down) {
    settle(9);
    render(passesFor());
  }
  hand.down = false;
  root.classList.remove('hold-ice');
};
addEventListener('pointerup', lift);
addEventListener('pointercancel', lift);
document.addEventListener('pointerleave', () => {
  hand.on = 0;
});
let tiltOn = false;
const tilt = () => {
  if (tiltOn) return;
  tiltOn = true;
  let n = 0,
    s = 0;
  addEventListener('devicemotion', (e) => {
    const a = e.acceleration;
    if (!a) return;
    const m = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
    n = Math.max(0, n - 0.04);
    if (m > 14 && Math.sign(a.x) !== s) {
      s = Math.sign(a.x);
      if (++n > 3) {
        n = 0;
        shake();
      }
    }
  });
};
if (window.DeviceMotionEvent && !DeviceMotionEvent.requestPermission) tilt();
const DO = {
  fuse,
  shake: () => {
    shake(9);
    if (window.DeviceMotionEvent && DeviceMotionEvent.requestPermission)
      DeviceMotionEvent.requestPermission()
        .then((r) => r === 'granted' && tilt())
        .catch(() => {});
  },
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
  document.querySelector('.hint')?.classList.add('gone');
  if (still) {
    settle({ shake: 13, blow: 14, ice: 34, fuse: 125 }[b.dataset.do] || 1);
    dress();
    render(passesFor());
  }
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
    const d = Math.abs(state.U - i),
      o = i === 0 ? 1 - smooth(state.U, 0.15, 0.55) : 1 - smooth(d, 0.22, 0.5);
    e.style.setProperty('--o', o.toFixed(3));
    e.classList.toggle('off', o < 0.3);
  });
  root.classList.toggle('pale', pale(state.U));
  root.classList.toggle('instudio', state.U > 1.5 && state.U < 2.5);
  if (state.U > 0.4) document.querySelector('.hint')?.classList.add('gone');
}
addEventListener('focusin', (e) => {
  const s = e.target.closest?.('.stop');
  if (!s || !e.target.matches(':focus-visible')) return;
  const i = $('.stop').indexOf(s);
  if (Math.abs(state.U - i) > 0.2) scrollTo({ top: state.stops[i][0] + 2, behavior: 'instant' });
});
function settle(n = 70) {
  for (let i = 0; i < n; i++) advance(0.05, i < 2);
}
const passesFor = () => +q.get('n') || 14;
let due = 0;
const redraw = () => {
  if (due) return;
  due = requestAnimationFrame(() => {
    due = 0;
    state.U = Math.round(place(scrollY));
    settle(40);
    dress();
    render(passesFor());
  });
};
fit();
addEventListener('resize', () => {
  if (!fit()) return;
  if (still || pinned) {
    advance(0.01, true);
    render(passesFor());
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
  if (pinned) {
    root.classList.add('pinned');
    state.U = +q.get('u');
    photograph(state.U, +(q.get('warm') || 20));
    document.title += ' ready';
    return;
  }
  if (still) {
    state.U = Math.round(place(scrollY));
    settle(90);
    dress();
    render(passesFor());
    addEventListener('scroll', redraw, { passive: true });
    if (q.has('still')) document.title += ' ready';
    return;
  }
  let before = performance.now(),
    slow = 0;
  state.U = place(scrollY);
  advance(0.001, true);
  if (state.U > 0.6) state.pour = 9;
  if (band) fizz.full();
  requestAnimationFrame(function loop(t) {
    requestAnimationFrame(loop);
    const raw = Math.max(0, t - before) / 1000;
    before = t;
    if (document.hidden || (band && scrollY > state.H + 40)) return;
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
  });
}

/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Your hands on the firing board: the pointer, the keys, the buttons, the lists.
import { state, L } from './state.js';
import { clamp } from './kit/shape.js';
import { letter } from './letters.js';
import { canvas, band, still, phone, sky, show, words } from './page.js';
import { mouse } from './places.js';
import { plane, FRAME, onGlass, river } from './glass.js';
import { go } from './walk.js';
import { soon, hush } from './stills.js';
import { draw } from './sparkler.js';

/* your hands on the board */
let drag = null;
export const tap = (x, y) => {
  const who = show.cue === 1 && show.raft.hit(x, y, onGlass);
  if (who) {
    show.raft.touch(who);
    return soon(who === 'dog' ? 0.6 : 1);
  }
  show.busy = show.now + 3;
  show.gaze = [(x / state.W) * 2 - 1, 1 - (y / state.H) * 2, show.now + 2.4];
  hush();
  const w = river(x, y),
    over = w && y > state.H * 0.5;
  if (over) {
    sky.touch = [...w, state.clock];
    show.splash(...w);
  } else {
    const p = plane(x, y),
      n = (tap.n = (tap.n || 0) + 1),
      kind = show.kind || ['peony', 'crossette', 'willow', 'ring', 'chrysanthemum', 'palm'][n % 6];
    show.fire(
      kind === 'crackle' ? 'peony' : kind,
      clamp(p[0], -show.half * 1.2, show.half * 1.2),
      clamp(p[1], show.cue ? show.top * 0.12 : show.roof + (show.top - show.roof) * 0.42, show.top),
      {
        rise: 0.55,
        crackle: kind === 'crackle' || n % 4 === 0,
        size: L.tall ? (show.cue ? 0.7 : 0.5) : 0.95,
      },
    );
  }
  soon(1.9);
};
canvas.addEventListener('pointerdown', (e) => {
  drag = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false };
});
addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType === 'mouse') {
      mouse.x = (e.clientX / state.W) * 2 - 1;
      mouse.y = (e.clientY / state.H) * 2 - 1;
    }
    const p = plane(e.clientX, e.clientY, FRAME);
    mouse.wx = p[0];
    mouse.wy = p[1];
    mouse.on = show.lit && show.name && p[1] > show.name.y0 - 6 && p[1] < show.name.top + 6;
    if (!drag || e.pointerId !== drag.id || still) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (
      !drag.on &&
      Math.hypot(dx, dy) > 9 &&
      !river(drag.x, drag.y) &&
      (e.pointerType === 'mouse' || Math.abs(dx) > Math.abs(dy))
    ) {
      drag.on = true;
      show.busy = show.now + 4;
      canvas.setPointerCapture?.(e.pointerId);
      draw(drag.x, drag.y, true);
    }
    if (drag.on) {
      const l = e.getCoalescedEvents?.() || [];
      for (const c of l.length ? l : [e]) draw(c.clientX, c.clientY);
    }
  },
  { passive: true },
);
addEventListener('pointerup', (e) => {
  if (
    drag &&
    e.pointerId === drag.id &&
    !drag.on &&
    Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9 &&
    !band
  )
    tap(e.clientX, e.clientY);
  drag = null;
});
addEventListener('pointercancel', () => {
  drag = null;
});
document.addEventListener('pointerleave', () => {
  mouse.on = false;
});
addEventListener(
  'touchstart',
  () => {
    state.touching = true;
  },
  { passive: true },
);
for (const k of ['touchend', 'touchcancel'])
  addEventListener(
    k,
    (e) => {
      state.touching = e.touches.length > 0;
      state.idle = 0;
    },
    { passive: true },
  );
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || band) return;
  if (e.target.closest?.('input')) return;
  const link = e.target.closest?.('a,button');
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    return go(state.cur + (e.key === 'ArrowRight' ? 1 : -1));
  }
  if (e.key === ' ' && (link || !show.word.s)) return;
  if (e.key.length === 1 && (letter(e.key.toUpperCase()) || e.key === ' ')) {
    e.preventDefault();
    if (still) {
      typed = (typed + e.key).slice(-12);
      hush();
      show.whole(typed);
      return soon(2.4);
    }
    show.busy = show.now + 4.5;
    show.key(e.key);
  }
});
let typed = '';
document.addEventListener('submit', (e) => {
  if (!e.target.matches('.write')) return;
  e.preventDefault();
  const i = e.target.querySelector('input');
  if (!i.value.trim()) return i.focus();
  hush();
  show.busy = show.now + 5;
  show.whole(i.value);
  if (phone) i.blur();
  i.select?.();
  soon(2.4);
});
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('[data-do]'),
    a = e.target.closest?.('a[href^="#"]');
  if (a && !band) {
    const i = words.findIndex((w) => w.closest('.cue').id === a.hash.slice(1));
    if (i >= 0) {
      e.preventDefault();
      go(i);
    }
  }
  if (!b) return;
  const d = b.dataset.do;
  hush();
  if (d === 'light') {
    show.light();
    soon(3.4);
  }
  if (d === 'take') {
    show.take();
    soon(0.6);
  }
  if (d === 'wait' && show.waiting) {
    show.waiting[0] = show.now;
    soon(2);
  }
  if (d === 'shell') {
    show.kind = b.dataset.kind;
    b.parentElement.querySelectorAll('[data-kind]').forEach((o) => o.setAttribute('aria-pressed', o === b));
    show.busy = show.now + 3;
    for (let i = 0; i < 3; i++)
      show.later(
        i * 0.35,
        () =>
          show.fire(
            show.kind === 'crackle' ? 'peony' : show.kind,
            (i - 1) * show.half * 0.5,
            show.top * [0.66, 0.8, 0.62][i],
            { rise: 0.6, size: L.tall ? 0.8 : 1.05, crackle: show.kind === 'crackle' },
          ),
        true,
      );
    soon(2.6);
  }
});
export const point = (e) => {
  const a = e.target.closest?.('[data-talk],[data-title]');
  if (!a || point.a === a) {
    if (!a) point.a = null;
    return;
  }
  point.a = a;
  const list = [...document.querySelectorAll(a.dataset.talk != null ? '[data-talk]' : '[data-title]')],
    i = list.indexOf(a);
  hush();
  show.live = show.live.filter((s) => s.u[11] !== 5);
  show.todo = show.todo.filter((j) => j.t > show.now + 1e3);
  const id = state.cur;
  show.cue = -9;
  show.enter(id);
  show.todo = [];
  a.dataset.talk != null ? show.talk(i) : show.title(i);
  show.later(5.5, () => {
    point.a = null;
    show.cue = -9;
    show.enter(id);
  });
  soon(2.6);
};

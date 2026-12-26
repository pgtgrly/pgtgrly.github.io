/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Your hands: what lies under the pointer, the knobs, the keyboard.
import { state } from './state.js';
import { w, sheets, S, knob, N, rest } from './box.js';
import { soon, onGlass, inputs, set } from './dials.js';
import { where, step, go } from './tuner.js';
import { still, MAJOR, canvas, band, KEYS } from './page.js';
import { run } from './scene.js';
import * as F from './figures.js';
import { clamp } from './kit/shape.js';
import { mouse, magnet } from './beam.js';
import { stale } from './writing.js';
import { apps } from './apps.js';
import { sound } from './noise.js';
import { FALL, heights } from './studio.js';

const HZ = 10.9; // so that the first letter is a C
export const ring = (el) => {
  const sh = el?.closest?.('.here');
  if (!sh || !el.closest('a,button')) {
    state.hover = null;
    return;
  }
  el = el.closest('a,button');
  const tf = sh.style.transform;
  sh.style.transform = 'none';
  const b = sh.getBoundingClientRect(),
    r = el.getBoundingClientRect();
  sh.style.transform = tf;
  state.hover = {
    el,
    r: [
      (r.left - b.left) / 100 - state.L.TW,
      state.L.TH - (r.bottom - b.top) / 100,
      r.width / 100,
      r.height / 100,
    ],
  };
  const i = el.dataset.pick;
  w.pick = i != null ? +i : w.pick;
  soon();
};
document.addEventListener('pointerover', (e) => {
  if (e.target.closest?.('.glass a,.glass button')) ring(e.target);
  else if (state.hover && !document.activeElement?.matches?.('.glass :focus-visible')) {
    state.hover = null;
    w.pick = null;
    soon();
  }
});
document.addEventListener('focusin', (e) => {
  const i = sheets.findIndex((s) => s.contains(e.target));
  if (i < 0) {
    state.hover = null;
    return;
  }
  if (i !== Math.round(where())) {
    scrollTo({ top: i * step(), behavior: 'instant' });
    if (still) {
      cancelAnimationFrame(state.queued);
      state.queued = requestAnimationFrame(() => {
        run(20);
        ring(e.target);
      });
      return;
    }
  }
  if (e.target.matches(':focus-visible')) ring(e.target);
});
// the button for the noise says what it will do next, also when the noise has settled by itself
const wait = document.querySelector('[data-do=wait]');
let settled = false;
export const told = () => {
  if (!wait || !!S[1].waited === settled) return;
  settled = !settled;
  const word = wait.querySelector('.pr') ?? wait;
  wait.dataset.off ??= word.textContent;
  word.textContent = settled ? wait.dataset.on : wait.dataset.off;
  stale(1);
};
apps.on(() => soon()); // without motion another app is simply there
/* playing it */
export const light = () => {
  const s = S[1];
  if (state.current !== 1 || !s.pieces) return go(1); // the fuse is on another channel: go there first
  if (!s.state) {
    s.state = 'lit';
    s.when = 0;
    sound.play('fuse', { path: heights(s, FALL), len: s.burn });
  }
  if (still) run(150);
};
const strike = (p) => {
  const s = S[5];
  s.auto = false;
  F.hit(s, w, p ? clamp((p.y - state.L.at[5].y) / 3 + 0.4) : 0.5);
};
const note = (i) => {
  const last = S[4].last ?? MAJOR[0];
  sound.play('pair', { a: last * HZ, b: MAJOR[i] * HZ });
  w.notes = [last, MAJOR[i]];
  S[4].last = MAJOR[i];
  S[4].mine = w.t;
  w.div = 1;
  S[4].ink = [];
  S[4].ring = 1;
  state.buzz = 0.6;
  soon();
};
const tap = (p) => {
  state.buzz = 0.7;
  if (state.current === 0) {
    const a = state.L.at[0],
      letter = F.letterAt(S[0], (p.x - a.x) / a.k, (p.y - a.y) / a.k);
    S[0].hit = 0.35;
    if (letter != null) {
      S[0].said = { letter, at: w.t };
      sound.play('letter', { lines: S[0].heard(letter).lines, pitch: MAJOR[letter % 8] / 24 });
    }
  }
  if (state.current === 1) {
    const a = state.L.at[1];
    if (F.touch(S[1], w, (p.x - a.x) / a.k, (p.y - a.y) / a.k) === 'light') light();
    if (still) soon();
  }
  if (state.current === 5) strike(p);
  sound.play('touch');
};
state.drag = null;
canvas.addEventListener('pointerdown', (e) => {
  const p = onGlass(e.clientX, e.clientY);
  if (!p) return;
  if (state.current === 4 && p.y > state.L.at[4].y - 3.4 * state.L.at[4].k) {
    const s = S[4];
    if (s.age > 0) s.ink = [];
    s.age = 0;
    s.down = true;
    (s.ink ||= []).push([[p.x, p.y]]);
    state.drag = { ink: true, id: e.pointerId };
    canvas.setPointerCapture(e.pointerId);
  } else state.drag = { x: e.clientX, y: e.clientY, id: e.pointerId, p };
});
addEventListener(
  'pointermove',
  (e) => {
    mouse.x = (e.clientX / state.W) * 2 - 1;
    mouse.y = (e.clientY / state.H) * 2 - 1;
    const p = onGlass(e.clientX, e.clientY);
    magnet.on =
      p && e.pointerType === 'mouse' && !band && !state.drag?.ink && state.current !== 4
        ? 1
        : band && p
          ? 1
          : 0;
    if (p) {
      magnet.x = p.x;
      magnet.y = p.y;
    }
    if (state.drag?.ink && p && e.pointerId === state.drag.id) {
      const q1 = S[4].ink.at(-1),
        l = q1.at(-1);
      if (Math.hypot(p.x - l[0], p.y - l[1]) > 0.05) q1.push([p.x, p.y]);
      let n = 0;
      for (const s of S[4].ink) n += s.length;
      if (n > 1500) S[4].ink.shift();
    }
  },
  { passive: true },
);
const up = (e) => {
  if (!state.drag || e.pointerId !== state.drag.id) return;
  if (state.drag.ink) S[4].down = false;
  else if (e.type === 'pointerup' && Math.hypot(e.clientX - state.drag.x, e.clientY - state.drag.y) < 9)
    tap(state.drag.p);
  state.drag = null;
  soon();
};
addEventListener('pointerup', up);
addEventListener('pointercancel', up);
document.addEventListener('pointerleave', () => {
  magnet.on = 0;
});
for (const e of inputs) {
  const id = e.dataset.knob;
  if (id === 'sound') continue; // noise.js has that one
  const lo = +e.min,
    hi = +e.max;
  let d = null;
  e.addEventListener('input', () => {
    if (!d) set(id, +e.value);
  });
  e.addEventListener('pointerdown', (v) => {
    v.preventDefault();
    e.focus({ preventScroll: true });
    d = { x: v.clientX, y: v.clientY, v: id === 'channel' ? state.current : knob[id] };
    e.setPointerCapture(v.pointerId);
  });
  e.addEventListener('pointermove', (v) => {
    if (!d) return;
    const t = d.v + ((v.clientX - d.x + d.y - v.clientY) / 190) * (hi - lo);
    d.moved = d.moved || Math.hypot(v.clientX - d.x, v.clientY - d.y) > 5;
    if (id !== 'channel') set(id, clamp(t, lo, hi));
    else if (Math.round(clamp(t, lo, hi)) !== state.current && !d.busy) {
      d.busy = 1;
      go(clamp(Math.round(t), lo, hi));
      setTimeout(() => {
        if (d) d.busy = 0;
      }, 420);
    }
  });
  const done = (v) => {
    if (!d) return;
    if (!d.moved && v.type === 'pointerup') {
      if (id === 'channel') go(state.current === N - 1 ? 0 : state.current + 1);
    }
    d = null;
  };
  e.addEventListener('pointerup', done);
  e.addEventListener('pointercancel', done);
  e.addEventListener('dblclick', () => {
    if (id !== 'channel') set(id, rest[id]);
  });
}
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('[data-do]'),
    a = e.target.closest?.('a[href="#top"]');
  if (a) {
    e.preventDefault();
    go(0);
  }
  if (!b) return;
  const d = b.dataset.do;
  state.buzz = 0.5;
  if (d === 'light') light();
  if (d === 'wait') {
    S[1].waited = !S[1].waited;
    if (still) run(40);
  }
  if (d === 'clear') {
    S[4].ink = [];
    soon();
  }
  if (d === 'note') note(+b.dataset.note);
  if (d === 'hit') strike();
  if (d === 'reset') {
    for (const k in rest) if (k !== 'channel') set(k, rest[k]);
  }
});
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || band) return;
  const typing = e.target.closest?.('input'),
    onLink = e.target.closest?.('a,button');
  if (!typing && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
    e.preventDefault();
    go(state.current + (e.key === 'ArrowRight' ? 1 : -1));
    return;
  }
  if (/^[1-6]$/.test(e.key)) go(e.key - 1);
  const n = KEYS.indexOf(e.key.toLowerCase());
  if (n >= 0 && !e.repeat) {
    if (state.current === 4) note(n);
    else sound.play('letter', { pitch: MAJOR[n] / 24, lines: S[state.current]?.heard?.(n)?.lines });
    state.buzz = 0.8;
    S[0].hit = Math.max(S[0].hit, 0.6);
  }
  if (e.key === ' ' && !onLink) {
    if (state.current === 5) {
      e.preventDefault();
      if (!e.repeat) strike();
    }
    if (state.current === 1) {
      e.preventDefault();
      light();
    }
  }
});

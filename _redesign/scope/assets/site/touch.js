/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Each instrument control takes a single tap. The browser handles the full scroll surface.
import { state } from './state.js';
import { w, sheets, S, N } from './box.js';
import { soon, onGlass } from './dials.js';
import { where, step, go } from './tuner.js';
import { still, MAJOR, canvas, signal } from './page.js';
import { run } from './scene.js';
import * as F from './figures.js';
import { stale } from './writing.js';
import { apps } from './apps.js';
import { speller } from './words.js';
import { sound } from './noise.js';
import { FALL, heights, pulse } from './studio.js';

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
document.addEventListener(
  'focusin',
  (e) => {
    if (!state.ready) return;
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
  },
  { signal },
);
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
signal.addEventListener(
  'abort',
  apps.on(() => {
    const s = S[1];
    s.state = null;
    s.fold = 0;
    s.drawn = s.hit = 1;
    s.jolt = 0.05;
    s.when = state.boom = state.off = 0;
    soon();
  }),
  { once: true },
);
/* playing it */
export const light = () => {
  if (!speller || apps.app !== speller) return;
  const s = S[1];
  if (state.current !== 1 || !s.pieces) return go(1); // the fuse is on another channel: go there first
  if (still) {
    F.shuffle(s);
    s.jolt = 0.08;
    sound.play('bang');
    return soon();
  }
  if (!s.state) {
    s.state = 'lit';
    s.when = 0;
    sound.play('fuse', { path: heights(s, FALL), len: s.burn });
  }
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

  sound.play('touch');
};
canvas.addEventListener(
  'click',
  (e) => {
    if (!state.ready) return;
    const p = onGlass(e.clientX, e.clientY);
    if (p) {
      tap(p);
      soon();
    }
  },
  { signal },
);
document
  .querySelector('[data-knob="channel"]')
  ?.addEventListener('click', () => go((state.current + 1) % N), { signal });
document.addEventListener(
  'click',
  (e) => {
    if (!state.ready) return;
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
    if (d === 'pulse') {
      pulse(S[1], w);
      soon();
    }
    if (d === 'wait') {
      S[1].waited = !S[1].waited;
      soon();
    }
  },
  { signal },
);
